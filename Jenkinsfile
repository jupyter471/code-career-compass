pipeline {
  agent {
    kubernetes {
      yaml """
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: kaniko
    image: gcr.io/kaniko-project/executor:debug
    command: ["/busybox/sh", "-c"]
    args: ["sleep 3600000"]
    tty: true
    resources:
      requests:
        cpu: "500m"
        memory: "1Gi"
      limits:
        cpu: "2"
        memory: "2Gi"
    volumeMounts:
    - name: docker-config
      mountPath: /kaniko/.docker
  volumes:
  - name: docker-config
    emptyDir: {}
"""
    }
  }

  options { timestamps(); ansiColor('xterm') }

  environment {
    REGISTRY       = 'j13b101.p.ssafy.io:30443'
    PROJECT        = 'staging-myapp'
    HARBOR_CRED_ID = 'harbor-cred-id'
    SCM_GIT_CRED_ID = 'your-source-repo-git-cred-id' // GitLab Push 권한이 있는 토큰 Credential ID
    BACKEND_MANIFEST_PATH = 'manifests/backend-deployment.yaml'
    FRONTEND_MANIFEST_PATH = 'manifests/frontend-deployment.yaml'
    TAG            = "${env.BUILD_NUMBER}"
  }

  stages {
    stage('Checkout') { steps { checkout scm } }

    stage('Set TAG') {
      steps {
        script {
          def sha7 = sh(script:"git rev-parse --short=7 HEAD", returnStdout:true).trim()
          env.TAG = sha7 ? "v${sha7}" : "build-${env.BUILD_NUMBER}"
          echo "✅ Set Image TAG = ${env.TAG}"
        }
      }
    }

    stage('Resolve FRONTEND path') {
      steps {
        script {
          def candidates = ['frontend', 'Jenkins/frontend', 'front/frontend', 'web', 'ui']
          def found = candidates.find { fileExists("${it}/Dockerfile") }
          if (!found) { error "❌ Frontend Dockerfile not found." }
          env.FRONT_CTX = found
        }
      }
    }

    stage('Detect changes and Create Flags') {
      steps {
        script {
          def range = "HEAD~1..HEAD"
          def backChangeCount = sh(script: "git diff --name-only ${range} | grep -q '^backend/' && echo 1 || echo 0", returnStdout: true).trim()
          def frontChangeCount = sh(script: "git diff --name-only ${range} | grep -q \"^${env.FRONT_CTX}/\" && echo 1 || echo 0", returnStdout: true).trim()
          
          if (backChangeCount.toInteger() > 0) {
            writeFile file: 'BACK_CHANGED.flag', text: ''
          }
          if (frontChangeCount.toInteger() > 0) {
            writeFile file: 'FRONT_CHANGED.flag', text: ''
          }
        }
      }
    }

    stage('Harbor Auth') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('kaniko') {
          withCredentials([usernamePassword(credentialsId: env.HARBOR_CRED_ID, usernameVariable: 'U', passwordVariable: 'P')]) {
            sh """
              set -e
              mkdir -p /kaniko/.docker
              AUTH=\$(echo -n "${U}:${P}" | base64)
              cat > /kaniko/.docker/config.json << EOF
              { "auths": { "${REGISTRY}": { "auth": "\$AUTH" } } }
              EOF
            """
          }
        }
      }
    }

    stage('Build & Push BACKEND') {
      when { expression { fileExists('BACK_CHANGED.flag') } }
      steps {
        container('kaniko') {
          sh ' /kaniko/executor --verbosity=info --context "${WORKSPACE}/backend" --dockerfile "${WORKSPACE}/backend/Dockerfile" --destination ${REGISTRY}/${PROJECT}/backend:${TAG} --skip-tls-verify '
        }
      }
    }

    stage('Build & Push FRONTEND') {
      when { expression { fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('kaniko') {
          sh ' /kaniko/executor --verbosity=info --context "${WORKSPACE}/${FRONT_CTX}" --dockerfile "${WORKSPACE}/${FRONT_CTX}/Dockerfile" --destination ${REGISTRY}/${PROJECT}/frontend:${TAG} --skip-tls-verify '
        }
      }
    }

    // ===================================================================
    // ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ 여기가 수정된 부분입니다 ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼
    // ===================================================================
    stage('Update Manifests and Push to Git') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      agent {
        kubernetes {
          yaml """
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: git-tools
    image: alpine/git:latest
    command: ["sleep"]
    args: ["3600000"]
    tty: true
"""
        }
      }
      steps {
        container('git-tools') {
          // 1. 소스 코드를 다시 체크아웃합니다.
          checkout scm
          
          // 2. Git Push를 위한 인증 정보를 설정합니다.
          withCredentials([string(credentialsId: env.SCM_GIT_CRED_ID, variable: 'GIT_TOKEN')]) {
            script {
              sh "git config --global user.email 'jenkins-ci@your-domain.com'"
              sh "git config --global user.name 'Jenkins CI'"
              
              // 3. Git 원격 URL에 인증 토큰을 삽입합니다.
              def remoteUrl = sh(returnStdout: true, script: 'git config --get remote.origin.url').trim()
              def authUrl = remoteUrl.replace("https://", "https://oauth2:${GIT_TOKEN}@")
              sh "git remote set-url origin ${authUrl}"
              
              // 4. YAML 파일 수정
              if (fileExists('BACK_CHANGED.flag')) {
                  echo "Updating backend manifest..."
                  sh "sed -i 's|image: ${REGISTRY}/${PROJECT}/backend:.*|image: ${REGISTRY}/${PROJECT}/backend:${TAG}|g' ${BACKEND_MANIFEST_PATH}"
              }
              if (fileExists('FRONT_CHANGED.flag')) {
                  echo "Updating frontend manifest..."
                  sh "sed -i 's|image: ${REGISTRY}/${PROJECT}/frontend:.*|image: ${REGISTRY}/${PROJECT}/frontend:${TAG}|g' ${FRONTEND_MANIFEST_PATH}"
              }
              
              // 5. 변경 사항을 확인하고, 있을 경우에만 커밋 및 푸시합니다.
              sh """
                set -e
                echo "--- Checking for git changes ---"
                git status
                
                # 'git add'는 변경된 파일이 없으면 오류를 내지 않으므로 안전합니다.
                git add ${BACKEND_MANIFEST_PATH} ${FRONTEND_MANIFEST_PATH}
                
                # Staging 영역에 변경 사항이 있는지 확인
                if ! git diff --staged --quiet; then
                  echo "Changes detected, committing and pushing..."
                  git commit -m "Update image tag to ${TAG} [skip ci]"
                  git push origin HEAD
                  echo "🚀 Successfully pushed manifest changes."
                else
                  echo "No manifest changes to commit, skipping push."
                fi
              """
            }
          }
        }
      }
    }
    // ===================================================================
    // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ 여기가 수정된 부분입니다 ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
    // ===================================================================
  }

  post {
    always {
      deleteDir()
    }
    success {
      echo "✅ CI/CD Pipeline finished with SUCCESS status."
    }
    failure {
      echo "❌ CI/CD Pipeline finished with FAILURE status."
    }
  }
}