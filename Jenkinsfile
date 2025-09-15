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

    // ===================================================================
    // ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ 여기가 수정된 부분입니다 ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼
    // ===================================================================
    stage('Detect changes') {
      steps {
        script {
          // 불안정한 환경 변수 대신, 항상 현재 커밋과 그 부모를 비교하도록 고정합니다.
          def range = "HEAD~1..HEAD"
          echo "[diff range] Using fixed range: ${range}"

          // 1. git diff로 변경된 전체 파일 목록을 가져오고, 로그에 명확히 출력합니다.
          def changedFiles = sh(script: "git diff --name-only ${range}", returnStdout: true).trim()
          echo "--- Detected Changed Files ---"
          if (changedFiles.isEmpty()) {
            echo "(No files changed in this commit range)"
          } else {
            echo "${changedFiles}"
          }
          echo "----------------------------"
          
          // 2. 파일 목록이 비어있지 않은 경우에만 리스트로 변환합니다.
          def fileList = changedFiles ? changedFiles.split('\n') : []

          // 3. Groovy의 .any{} 기능을 사용하여 리스트에 특정 경로로 시작하는 파일이 있는지 확인합니다.
          env.BACK_CHANGED = fileList.any { it.startsWith("backend/") }
          env.FRONT_CHANGED = fileList.any { it.startsWith("${env.FRONT_CTX}/") }

          echo "🧭 CHANGES → BACK_CHANGED=${env.BACK_CHANGED}, FRONT_CHANGED=${env.FRONT_CHANGED}"
        }
      }
    }
    // ===================================================================
    // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ 여기가 수정된 부분입니다 ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
    // ===================================================================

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
    command: ["sleep"]
    args: ["3600000"]
    tty: true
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
          }
        }
      }
    }
  }

  post {
    success {
      script {
        if (env.BACK_CHANGED == 'true' || env.FRONT_CHANGED == 'true') {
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
