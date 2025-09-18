pipeline {
  agent {
    kubernetes {
      yaml """
  apiVersion: v1
  kind: Pod
  spec:
    securityContext:
      fsGroup: 1000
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

    - name: git
      image: alpine/git:latest
      command: ["/bin/sh","-c"]
      args: ["sleep 3600000"]
      tty: true
      securityContext:
        runAsUser: 1000
        runAsGroup: 1000
        allowPrivilegeEscalation: false
      env:
      - name: HOME
        value: /home/jenkins
      resources:
        requests:
          cpu: "100m"
          memory: "256Mi"
        limits:
          cpu: "500m"
          memory: "512Mi"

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
    GITLAB_CRED_ID = 'gitlab-pat'
    MANIFESTS_DIR  = 'manifests'
    FE_IMAGE       = "${REGISTRY}/${PROJECT}/frontend"
    BE_IMAGE       = "${REGISTRY}/${PROJECT}/backend"
    TAG            = "${env.BUILD_NUMBER}"
    GIT_BRANCH     = "develop"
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
          echo "✅ FRONT_CTX=${env.FRONT_CTX}"
        }
      }
    }

    stage('Detect changes and Create Flags') {
      steps {
        script {
          // 깃 이력이 얕게 내려왔을 수도 있으니 최소 히스토리는 확보
          sh '''
            set -e
            rm -f BACK_CHANGED.flag FRONT_CHANGED.flag || true

            # 안전용: origin/<branch> 최신/직전 참조 확보
            git fetch --no-tags --prune origin ${GIT_BRANCH} || true

            # ➊ 가장 선호: 이전 "성공" 빌드의 SHA
            BASE="${GIT_PREVIOUS_SUCCESSFUL_COMMIT}"

            # ➋ 없으면 이전 빌드 SHA
            if [ -z "$BASE" ] && [ -n "${GIT_PREVIOUS_COMMIT}" ]; then
              BASE="${GIT_PREVIOUS_COMMIT}"
            fi

            # ➌ 그것도 없으면 원격 브랜치의 직전 상태(reflog) 시도
            if [ -z "$BASE" ]; then
              PREV=$(git rev-parse origin/${GIT_BRANCH}@{1} 2>/dev/null || true)
              if [ -n "$PREV" ]; then
                BASE="$PREV"
              fi
            fi

            # ➍ 최후 수단: 로컬 HEAD의 바로 이전 커밋
            if [ -z "$BASE" ]; then
              BASE=$(git rev-parse HEAD~1)
            fi

            echo "[DIFF BASE] $BASE"
            echo "[DIFF HEAD] $(git rev-parse HEAD)"

            RANGE="$BASE..HEAD"
            CHANGED=$(git diff --name-only $RANGE || true)

            echo "==== CHANGED FILES ($RANGE) ===="
            echo "${CHANGED}"

            # 백엔드/프론트 변화 플래그 생성
            echo "${CHANGED}" | grep -q '^backend/'       && touch BACK_CHANGED.flag  || true
            echo "${CHANGED}" | grep -q "^${FRONT_CTX}/"   && touch FRONT_CHANGED.flag || true

            echo "[FLAGS] BACK_CHANGED=$([ -f BACK_CHANGED.flag ] && echo YES || echo NO), FRONT_CHANGED=$([ -f FRONT_CHANGED.flag ] && echo YES || echo NO)"
          '''
        }
      }
    }


    stage('Harbor Auth') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('kaniko') {
          retry(2) {
            sh 'echo "[KANIKO OK] attaching to kaniko container..."'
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
    }

    stage('Build & Push IMAGES (kaniko one-shot)') {
      steps {
        container('kaniko') {
          retry(2) {
            sh '''
              set -eux

              echo "[KANIKO] flags:"
              [ -f BACK_CHANGED.flag ]  && echo "BACK_CHANGED=YES"  || echo "BACK_CHANGED=NO"
              [ -f FRONT_CHANGED.flag ] && echo "FRONT_CHANGED=YES" || echo "FRONT_CHANGED=NO"
              echo "[KANIKO] FRONT_CTX=${FRONT_CTX}"
              echo "[KANIKO] WORKSPACE=${WORKSPACE}"

              if [ -f BACK_CHANGED.flag ]; then
                echo "[KANIKO] build BACKEND..."
                /kaniko/executor --verbosity=info \
                  --context "${WORKSPACE}/backend" \
                  --dockerfile "${WORKSPACE}/backend/Dockerfile" \
                  --destination ${REGISTRY}/${PROJECT}/backend:${TAG} \
                  --skip-tls-verify
              else
                echo "[KANIKO] skip BACKEND (no changes)"
              fi

              if [ -f FRONT_CHANGED.flag ]; then
                echo "[KANIKO] build FRONTEND..."
                /kaniko/executor --verbosity=info \
                  --context "${WORKSPACE}/${FRONT_CTX}" \
                  --dockerfile "${WORKSPACE}/${FRONT_CTX}/Dockerfile" \
                  --destination ${REGISTRY}/${PROJECT}/frontend:${TAG} \
                  --skip-tls-verify
              else
                echo "[KANIKO] skip FRONTEND (no changes)"
              fi
            '''
          }
        }
      }
    }


    // (이하 kustomize 준비/커밋 푸시 스테이지는 기존 그대로)
    stage('Prepare kustomize') {
      when { expression { fileExists('BACK_CHANGED.flag') || fileExists('FRONT_CHANGED.flag') } }
      steps {
        container('git') {
          sh '''
            set -e
            K_VER=5.4.2
            URL="https://github.com/kubernetes-sigs/kustomize/releases/download/kustomize%2Fv${K_VER}/kustomize_v${K_VER}_linux_amd64.tar.gz"

            echo "[INFO] Downloading kustomize v${K_VER}"
            if command -v curl >/dev/null 2>&1; then
              curl -fsSL -o kustomize.tar.gz "$URL"
            else
              wget -q -O kustomize.tar.gz "$URL"
            fi

            tar -xzf kustomize.tar.gz
            chmod +x kustomize
            ./kustomize version || true
          '''
        }
      }
    }

    stage('Update manifests & Push') {
      when {
        expression {
          fileExists("${MANIFESTS_DIR}/kustomization.yaml") &&
          (fileExists('FRONT_CHANGED.flag') || fileExists('BACK_CHANGED.flag'))
        }
      }
      steps {
        container('git') {
          withCredentials([string(credentialsId: env.GITLAB_CRED_ID, variable: 'GL_PAT')]) {
            sh '''
              set -eux
              export HOME="$WORKSPACE"
              export XDG_CONFIG_HOME="$WORKSPACE/.config"
              mkdir -p "$XDG_CONFIG_HOME"

              echo "[INFO] verify git worktree"
              git -C "$WORKSPACE" rev-parse --is-inside-work-tree

              # Kustomize image bump
              cd "$WORKSPACE/${MANIFESTS_DIR}"
              if [ -f ../FRONT_CHANGED.flag ]; then
                ../kustomize edit set image ${FE_IMAGE}=${FE_IMAGE}:${TAG}
              fi
              if [ -f ../BACK_CHANGED.flag ]; then
                ../kustomize edit set image ${BE_IMAGE}=${BE_IMAGE}:${TAG}
              fi

              # Commit
              git -C "$WORKSPACE" config user.name "Jenkins"
              git -C "$WORKSPACE" config user.email "ci@example.local"
              git -C "$WORKSPACE" add "${MANIFESTS_DIR}/kustomization.yaml"

              if ! git -C "$WORKSPACE" diff --staged --quiet; then
                git -C "$WORKSPACE" commit -m "ci: bump images to ${TAG} [skip ci]"

                # 🔐 push 시점에만 토큰 포함 URL 사용 (마스킹됨)
                git -C "$WORKSPACE" push \
                  "https://oauth2:${GL_PAT}@lab.ssafy.com/s13-bigdata-dist-sub1/S13P21B101.git" \
                  HEAD:refs/heads/${GIT_BRANCH}
              else
                echo "[INFO] No manifest changes to commit."
              fi
            '''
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
