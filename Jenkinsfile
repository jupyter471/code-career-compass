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
    command: ["/busybox/sh","-c"]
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
    // --- Harbor 레지스트리 정보 ---
    REGISTRY       = 'j13b101.p.ssafy.io:30443'
    PROJECT        = 'staging-myapp'
    HARBOR_CRED_ID = 'harbor-cred-id'

    // --- Git 소스/매니페스트 리포지토리 정보 ---
    SCM_GIT_CRED_ID = 'your-source-repo-git-cred-id'

    // --- 매니페스트 파일 경로 정보 ---
    BACKEND_MANIFEST_PATH = 'manifests/backend-deployment.yaml'
    FRONTEND_MANIFEST_PATH = 'manifests/frontend-deployment.yaml'

    // --- 내부 사용 변수 (수정 불필요) ---
    TAG            = "${env.BUILD_NUMBER}"
    BACK_CHANGED   = 'false'
    FRONT_CHANGED  = 'false'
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
          env.FRONT_DOCKERFILE = "${found}/Dockerfile"
        }
      }
    }

    stage('Detect changes') {
      steps {
        script {
          def range = sh(script: 'if [ -n "${GIT_PREVIOUS_SUCCESSFUL_COMMIT}" ]; then echo "${GIT_PREVIOUS_SUCCESSFUL_COMMIT}..HEAD"; else echo "$(git rev-parse HEAD~1)..HEAD"; fi', returnStdout: true).trim()
          echo "[diff range] ${range}"
          env.BACK_CHANGED = sh(script: "git diff --name-only ${range} | grep -q '^backend/' && echo true || echo false", returnStdout: true).trim()
          env.FRONT_CHANGED = sh(script: "git diff --name-only ${range} | grep -q \"^${env.FRONT_CTX}/\" && echo true || echo false", returnStdout: true).trim()
          echo "🧭 CHANGES → BACK_CHANGED=${env.BACK_CHANGED}, FRONT_CHANGED=${env.FRONT_CHANGED}"
        }
      }
    }

    stage('Harbor Auth') {
      when { expression { env.BACK_CHANGED == 'true' || env.FRONT_CHANGED == 'true' } }
      steps {
        container('kaniko') {
          withCredentials([usernamePassword(credentialsId: env.HARBOR_CRED_ID, usernameVariable: 'U', passwordVariable: 'P')]) {
            sh '''
              set -e; mkdir -p /kaniko/.docker
              echo '{"auths":{"${REGISTRY}":{"auth":"$(echo -n "$U:$P" | base64)"}}}' > /kaniko/.docker/config.json
            '''
          }
        }
      }
    }

    stage('Build & Push BACKEND') {
      when { expression { env.BACK_CHANGED == 'true' } }
      steps {
        container('kaniko') {
          sh '''
            set -euo pipefail
            /kaniko/executor --verbosity=info \
              --context "${WORKSPACE}/backend" --dockerfile "${WORKSPACE}/backend/Dockerfile" \
              --destination ${REGISTRY}/${PROJECT}/backend:${TAG} \
              --skip-tls-verify
          '''
        }
      }
    }

    stage('Build & Push FRONTEND') {
      when { expression { env.FRONT_CHANGED == 'true' } }
      steps {
        container('kaniko') {
          sh '''
            set -euo pipefail
            /kaniko/executor --verbosity=info \
              --context "${WORKSPACE}/${FRONT_CTX}" --dockerfile "${WORKSPACE}/${FRONT_DOCKERFILE}" \
              --destination ${REGISTRY}/${PROJECT}/frontend:${TAG} \
              --skip-tls-verify
          '''
        }
      }
    }

    stage('Update Manifests and Push to Git') {
      when { expression { env.BACK_CHANGED == 'true' || env.FRONT_CHANGED == 'true' } }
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
            // ===================================================================
            // ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ 여기가 수정된 부분입니다 ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼
            // ===================================================================
            script {
              // Git 커밋을 위한 사용자 정보를 설정합니다.
              sh "git config --global user.email 'jenkins-ci@your-domain.com'"
              sh "git config --global user.name 'Jenkins CI'"

              // Git 원격 URL에 토큰을 포함시켜 Push 권한을 얻습니다.
              def repoUrl = sh(script: "git config --get remote.origin.url", returnStdout: true).trim()
              repoUrl = repoUrl.replace("https://", "https://oauth2:${GIT_TOKEN}@")
              sh "git remote set-url origin ${repoUrl}"
              
              // YAML 파일을 수정하고 Push하는 셸 스크립트를 실행합니다.
              sh """
                set -ex
                echo "Updating manifests with image tag: ${TAG}"
                
                if [ "${BACK_CHANGED}" = "true" ]; then
                  echo "Updating backend manifest..."
                  sed -i 's|image: ${REGISTRY}/${PROJECT}/backend:.*|image: ${REGISTRY}/${PROJECT}/backend:${TAG}|g' ${BACKEND_MANIFEST_PATH}
                  git add ${BACKEND_MANIFEST_PATH}
                fi

                if [ "${FRONT_CHANGED}" = "true" ]; then
                  echo "Updating frontend manifest..."
                  sed -i 's|image: ${REGISTRY}/${PROJECT}/frontend:.*|image: ${REGISTRY}/${PROJECT}/frontend:${TAG}|g' ${FRONTEND_MANIFEST_PATH}
                  git add ${FRONTEND_MANIFEST_PATH}
                fi

                if ! git diff --staged --quiet; then
                  git commit -m "Deploy tag ${TAG} [skip ci]"
                  git push origin HEAD
                  echo "🚀 Successfully pushed manifest changes."
                else
                  echo "No manifest changes to commit."
                fi
              """
            }
            // ===================================================================
            // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ 여기가 수정된 부분입니다 ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
            // ===================================================================
          }
        }
      }
    }
  }

  post {
    always { cleanWs() }
    success {
      script {
        if (env.BACK_CHANGED == 'true' || env.FRONT_CHANGED == 'true') {
          echo "✅ CI/CD successful. Deployed tag: ${env.TAG}"
        } else {
          echo "ℹ️ No changes detected. Build and deploy skipped."
        }
      }
    }
    failure { echo "❌ CI/CD Pipeline failed." }
  }
}