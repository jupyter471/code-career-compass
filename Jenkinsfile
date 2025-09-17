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

  - name: git
    image: alpine/git:latest
    command: ["/bin/sh", "-c"]
    args: ["sleep 3600000"]
    tty: true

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
    GITLAB_CRED_ID = 'gitlab-pat'       // GitLab PAT (Username/Password 타입)
    MANIFESTS_DIR  = 'manifests'
    FE_IMAGE       = "${REGISTRY}/${PROJECT}/frontend"
    BE_IMAGE       = "${REGISTRY}/${PROJECT}/backend"
    TAG            = "${env.BUILD_NUMBER}"
    GIT_BRANCH     = "develop"          // Argo가 바라보는 브랜치와 동일
  }

  stages {
    stage('Checkout') { steps { checkout scm } }

    stage('Set TAG') {
      steps {
        script {
          def sha7 = sh(script:"git rev-parse --short=7 HEAD", returnStdout:true).trim()
          env.TAG = "build-${env.BUILD_NUMBER}-${sha7}"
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
          def backChangeCount  = sh(script: "git diff --name-only ${range} | grep -q '^backend/' || true; echo \$?", returnStdout: true).trim()
          def frontChangeCount = sh(script: "git diff --name-only ${range} | grep -q \"^${env.FRONT_CTX}/\" || true; echo \$?", returnStdout: true).trim()

          if (frontChangeCount == "0") { writeFile file: 'FRONT_CHANGED.flag', text: '' }
          if (backChangeCount  == "0") { writeFile file: 'BACK_CHANGED.flag',  text: '' }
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

    // === 여기부터 추가: kustomize 다운로드 + 태그 치환 + GitLab 커밋/푸시 ===

    stage('Prepare kustomize') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('git') {
          sh '''
            set -e
            apk add --no-cache curl >/dev/null
            K_VER=5.4.2
            echo "[INFO] Downloading kustomize v${K_VER}"
            curl -sSL -o kustomize.tar.gz \
              https://github.com/kubernetes-sigs/kustomize/releases/download/kustomize%2Fv${K_VER}/kustomize_v${K_VER}_linux_amd64.tar.gz
            tar -xzf kustomize.tar.gz
            chmod +x kustomize
            ./kustomize version || true
          '''
        }
      }
    }

    stage('Update manifests & Push') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('git') {
          withCredentials([usernamePassword(credentialsId: env.GITLAB_CRED_ID, usernameVariable: 'GL_USER', passwordVariable: 'GL_PAT')]) {
            sh """
              set -e
              cd ${MANIFESTS_DIR}

              # kustomize로 이미지 태그 치환
              [ -f ../FRONT_CHANGED.flag ] && ../kustomize edit set image ${FE_IMAGE}=${FE_IMAGE}:${TAG} || true
              [ -f ../BACK_CHANGED.flag  ] && ../kustomize edit set image ${BE_IMAGE}=${BE_IMAGE}:${TAG} || true

              echo "[INFO] Diff:"
              git status --porcelain || true
              git diff kustomization.yaml || true

              # 커밋/푸시
              git config user.name  "Jenkins"
              git config user.email "jenkins@local"
              git add kustomization.yaml

              if git diff --cached --quiet; then
                echo "[INFO] No manifest changes. Skip push."
                exit 0
              fi

              git commit -m "ci: bump images to ${TAG}"

              GIT_URL=\$(git remote get-url origin)
              case "\$GIT_URL" in
                https://*)
                  AUTH_URL=\$(echo "\$GIT_URL" | sed -E "s#https://#https://${GL_USER}:${GL_PAT}@#")
                  ;;
                http://*)
                  AUTH_URL=\$(echo "\$GIT_URL" | sed -E "s#http://#http://${GL_USER}:${GL_PAT}@#")
                  ;;
                *)
                  echo "[WARN] Remote is not HTTP(S). Please switch checkout to HTTPS or set AUTH_URL manually."
                  exit 1
                  ;;
              esac

              git push "\$AUTH_URL" HEAD:${GIT_BRANCH}
            """
          }
        }
      }
    }
  }

  post {
    always { deleteDir() }
    success { echo "✅ CI/CD Pipeline finished successfully." }
    failure { echo "❌ CI/CD Pipeline failed." }
  }
}
