pipeline {
  agent {
    kubernetes {
      yaml """
apiVersion: v1
kind: Pod
spec:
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
    SCM_GIT_CRED_ID = 'your-source-repo-git-cred-id'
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
          echo "[diff range] Using fixed range: ${range}"

          def backChangeCount = sh(script: "git diff --name-only ${range} | grep -q '^backend/' && echo 1 || echo 0", returnStdout: true).trim()
          def frontChangeCount = sh(script: "git diff --name-only ${range} | grep -q \"^${env.FRONT_CTX}/\" && echo 1 || echo 0", returnStdout: true).trim()
          
          echo "Detected change counts -> backend: ${backChangeCount}, frontend: ${frontChangeCount}"

          if (backChangeCount.toInteger() > 0) {
            echo "Backend changes detected. Creating BACK_CHANGED.flag"
            sh "touch BACK_CHANGED.flag"
          }
          if (frontChangeCount.toInteger() > 0) {
            echo "Frontend changes detected. Creating FRONT_CHANGED.flag"
            sh "touch FRONT_CHANGED.flag"
          }
        }
      }
    }

    // ===================================================================
    // ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ 여기가 수정된 부분입니다 ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼
    // ===================================================================
    stage('Harbor Auth') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('kaniko') {
          withCredentials([usernamePassword(credentialsId: env.HARBOR_CRED_ID, usernameVariable: 'U', passwordVariable: 'P')]) {
            // 가장 확실한 셸 스크립트 방식으로 변경합니다.
            sh """
              set -e
              mkdir -p /kaniko/.docker
              
              # 1. Base64 인코딩된 인증 문자열을 변수에 저장
              AUTH=\$(echo -n "${U}:${P}" | base64)
              
              # 2. cat과 హి어 도큐먼트(Here Document)를 사용하여 JSON 파일을 생성
              cat > /kaniko/.docker/config.json << EOF
              {
                "auths": {
                  "${REGISTRY}": {
                    "auth": "\$AUTH"
                  }
                }
              }
              EOF

              echo "--- /kaniko/.docker/config.json created ---"
              cat /kaniko/.docker/config.json
              echo "----------------------------------------"
            """
          }
        }
      }
    }
    // ===================================================================
    // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ 여기가 수정된 부분입니다 ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
    // ===================================================================

    stage('Build & Push BACKEND') {
      when { expression { fileExists('BACK_CHANGED.flag') } }
      steps {
        container('kaniko') {
          sh '''
            /kaniko/executor --verbosity=info \
              --context "${WORKSPACE}/backend" --dockerfile "${WORKSPACE}/backend/Dockerfile" \
              --destination ${REGISTRY}/${PROJECT}/backend:${TAG} --skip-tls-verify
          '''
        }
      }
    }

    stage('Build & Push FRONTEND') {
      when { expression { fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('kaniko') {
          sh '''
            /kaniko/executor --verbosity=info \
              --context "${WORKSPACE}/${FRONT_CTX}" --dockerfile "${WORKSPACE}/${FRONT_CTX}/Dockerfile" \
              --destination ${REGISTRY}/${PROJECT}/frontend:${TAG} --skip-tls-verify
          '''
        }
      }
    }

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
    command: ["sleep"], args: ["3600000"], tty: true
"""
        }
      }
      steps {
        container('git-tools') {
          checkout scm
          withCredentials([string(credentialsId: env.SCM_GIT_CRED_ID, variable: 'GIT_TOKEN')]) {
            script {
              sh "git config --global user.email 'jenkins-ci@your-domain.com'"
              sh "git config --global user.name 'Jenkins CI'"
              def repoUrl = sh(script: "git config --get remote.origin.url", returnStdout: true).trim()
              repoUrl = repoUrl.replace("https://", "https://oauth2:${GIT_TOKEN}@")
              sh "git remote set-url origin ${repoUrl}"
              
              if (fileExists('BACK_CHANGED.flag')) {
                sh "sed -i 's|image: ${REGISTRY}/${PROJECT}/backend:.*|image: ${REGISTRY}/${PROJECT}/backend:${TAG}|g' ${BACKEND_MANIFEST_PATH}"
                sh "git add ${BACKEND_MANIFEST_PATH}"
              }
              if (fileExists('FRONT_CHANGED.flag')) {
                sh "sed -i 's|image: ${REGISTRY}/${PROJECT}/frontend:.*|image: ${REGISTRY}/${PROJECT}/frontend:${TAG}|g' ${FRONTEND_MANIFEST_PATH}"
                sh "git add ${FRONTEND_MANIFEST_PATH}"
              }

              sh """
                if ! git diff --staged --quiet; then
                  git commit -m "Deploy tag ${TAG} [skip ci]"
                  git push origin HEAD
                fi
              """
            }
          }
        }
      }
    }
  }

  post {
    always {
      sh "rm -f *.flag"
    }
    success {
      script {
        if (fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag')) {
          echo "✅ CI/CD successful. Deployed tag: ${env.TAG}"
        } else {
          echo "ℹ️ No changes detected. Build and deploy skipped."
        }
      }
    }
    failure {
      echo "❌ CI/CD Pipeline failed."
    }
  }
}