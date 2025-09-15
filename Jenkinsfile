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

  // ===================================================================
  // ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ 사용자 환경에 맞게 이 부분을 수정하세요 ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼
  // ===================================================================
  environment {
    // --- Harbor 레지스트리 정보 ---
    REGISTRY       = 'j13b101.p.ssafy.io:30443'
    PROJECT        = 'staging-myapp'
    HARBOR_CRED_ID = 'harbor-cred-id'

    // --- Git 소스/매니페스트 리포지토리 정보 ---
    // 현재 리포지토리에 Push 권한이 있는 Git Credential ID (Jenkins에 등록)
    SCM_GIT_CRED_ID = 'your-source-repo-git-cred-id'

    // --- 매니페스트 파일 경로 정보 ---
    BACKEND_MANIFEST_PATH = 'manifests/backend-deployment.yaml'
    FRONTEND_MANIFEST_PATH = 'manifests/frontend-deployment.yaml'

    // --- 내부 사용 변수 (수정 불필요) ---
    TAG            = "${env.BUILD_NUMBER}"
    BACK_CHANGED   = 'false'
    FRONT_CHANGED  = 'false'
  }
  // ===================================================================
  // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ 사용자 환경에 맞게 이 부분을 수정하세요 ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
  // ===================================================================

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

    // ===================================================================
    // ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ 이 스테이지가 추가/수정되었습니다 ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼
    // ===================================================================
    stage('Update Manifests and Push to Git') {
      // 백엔드 또는 프론트엔드에 변경이 있어 빌드가 수행되었을 때만 이 스테이지를 실행합니다.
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
          // 1. Git Push를 위해 소스 코드를 다시 체크아웃합니다.
          checkout scm

          // 2. Git Credential을 사용하여 인증을 준비합니다.
          withCredentials([string(credentialsId: env.SCM_GIT_CRED_ID, variable: 'GIT_TOKEN')]) {
            sh "git config --global user.email 'jenkins-ci@your-domain.com'"
            sh "git config --global user.name 'Jenkins CI'"
            def repoUrl = sh(script: "git config --get remote.origin.url", returnStdout: true).trim()
            repoUrl = repoUrl.replace("https://", "https://oauth2:${GIT_TOKEN}@")
            sh "git remote set-url origin ${repoUrl}"
            
            sh """
              set -ex
              echo "Updating manifests with image tag: ${TAG}"
              
              # 3. 변경된 부분에 해당하는 YAML 파일만 수정하고 git add 합니다.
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

              # 4. Staging된 파일이 있을 경우에만 커밋하고 푸시합니다.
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