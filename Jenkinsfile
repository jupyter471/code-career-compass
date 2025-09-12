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
    REGISTRY       = 'j13b101.p.ssafy.io:30443'
    PROJECT        = 'staging-myapp'
    HARBOR_CRED_ID = 'harbor-cred-id'
    TAG            = "${env.BUILD_NUMBER}"   // fallback
    BACK_CHANGED   = 'false'
    FRONT_CHANGED  = 'false'
  }

  stages {
    stage('Checkout') { steps { checkout scm } }

    stage('Set TAG') {
      steps {
        script {
          def sha7 = sh(script:"git rev-parse --short=7 HEAD || true", returnStdout:true).trim()
          env.TAG = sha7 ? "dev-${sha7}" : "dev-${env.BUILD_NUMBER}"
          echo "TAG=${env.TAG}"
        }
      }
    }

    stage('Resolve FRONTEND path') {
      steps {
        script {
          def candidates = ['frontend', 'Jenkins/frontend', 'front/frontend', 'web', 'ui']
          def found = candidates.find { fileExists("${it}/Dockerfile") }
          if (!found) {
            error "❌ Frontend Dockerfile not found. Checked: " + candidates.collect { it + '/Dockerfile' }
          }
          env.FRONT_CTX = found
          env.FRONT_DOCKERFILE = "${found}/Dockerfile"
          echo "✅ FRONT_CTX=${env.FRONT_CTX}, FRONT_DOCKERFILE=${env.FRONT_DOCKERFILE}"
        }
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 변경 감지: 백엔드/프론트 각각 바뀌었는지 계산
    // ─────────────────────────────────────────────────────────────
    stage('Detect changes') {
      steps {
        script {
          // 비교 범위 계산(일반: PREV..HEAD, PR: origin/TARGET...HEAD)
          def rangeScript = '''
            set -eo pipefail
            if [ -n "${CHANGE_TARGET:-}" ]; then
              git fetch --no-tags --prune --depth=1 origin "${CHANGE_TARGET}" >/dev/null 2>&1 || true
              echo "origin/${CHANGE_TARGET}...HEAD"
            else
              if [ -n "${GIT_PREVIOUS_SUCCESSFUL_COMMIT:-}" ]; then
                echo "${GIT_PREVIOUS_SUCCESSFUL_COMMIT}..HEAD"
              else
                echo "$(git rev-parse HEAD~1)..HEAD"
              fi
            fi
          '''

          def range = sh(script: rangeScript, returnStdout: true).trim()
          echo "[diff range] ${range}"

          // 백엔드 변경 여부
          env.BACK_CHANGED = sh(
            script: """
              set -eo pipefail
              git diff --name-only ${range} | grep -E '^(backend/|backend/.*|backend/Dockerfile)\$' -q && echo true || echo false
            """,
            returnStdout: true
          ).trim()

          // 프론트 변경 여부 (동적으로 해석된 FRONT_CTX/FRONT_DOCKERFILE 기반)
          env.FRONT_CHANGED = sh(
            script: """
              set -eo pipefail
              git diff --name-only ${range} | grep -E "^(\\Q${FRONT_CTX}\\E/|\\Q${FRONT_DOCKERFILE}\\E)" -q && echo true || echo false
            """,
            returnStdout: true
          ).trim()

          echo "🧭 CHANGES → BACK_CHANGED=${env.BACK_CHANGED}, FRONT_CHANGED=${env.FRONT_CHANGED}"
        }
      }
    }

    // Harbor 인증: 실제로 빌드가 있을 때만 수행
    stage('Harbor Auth (Kaniko config.json)') {
      when { expression { env.BACK_CHANGED == 'true' || env.FRONT_CHANGED == 'true' } }
      steps {
        container('kaniko') {
          withCredentials([usernamePassword(credentialsId: env.HARBOR_CRED_ID, usernameVariable: 'U', passwordVariable: 'P')]) {
            sh '''
              set -e
              mkdir -p /kaniko/.docker
              cat > /kaniko/.docker/config.json <<EOF
              {
                "auths": {
                  "${REGISTRY}": {
                    "auth": "$(echo -n "$U:$P" | base64)",
                    "username": "$U",
                    "password": "$P"
                  }
                }
              }
              EOF
              echo "==== /kaniko/.docker/config.json ===="
              cat /kaniko/.docker/config.json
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
            ls -al "${WORKSPACE}/backend"
            test -f "${WORKSPACE}/backend/Dockerfile"

            /kaniko/executor \
              --verbosity=info \
              --context "${WORKSPACE}/backend" \
              --dockerfile "${WORKSPACE}/backend/Dockerfile" \
              --destination ${REGISTRY}/${PROJECT}/backend:${TAG} \
              --skip-tls-verify
          '''
        }
      }
    }

    // 프론트는 별도 파드에서, 변경 시에만 실행
    stage('Build & Push FRONTEND (isolated pod)') {
      when { expression { env.FRONT_CHANGED == 'true' } }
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
      steps {
        // 새 파드라 워크스페이스 없음 → 다시 체크아웃
        checkout scm

        // 새 파드에 Harbor 인증 파일 다시 생성
        container('kaniko') {
          withCredentials([usernamePassword(credentialsId: env.HARBOR_CRED_ID, usernameVariable: 'U', passwordVariable: 'P')]) {
            sh '''
              set -e
              mkdir -p /kaniko/.docker
              cat > /kaniko/.docker/config.json <<EOF
              {
                "auths": {
                  "${REGISTRY}": {
                    "auth": "$(echo -n "$U:$P" | base64)",
                    "username": "$U",
                    "password": "$P"
                  }
                }
              }
              EOF
              echo "[auth] frontend pod: config.json ready"
            '''
          }
        }

        // 프론트 빌드 & 푸시
        container('kaniko') {
          sh '''
            set -euo pipefail
            echo "[precheck] WORKSPACE=${WORKSPACE}"
            ls -al "${WORKSPACE}/${FRONT_CTX}"
            test -f "${WORKSPACE}/${FRONT_DOCKERFILE}"

            /kaniko/executor \
              --verbosity=debug \
              --context "${WORKSPACE}/${FRONT_CTX}" \
              --dockerfile "${WORKSPACE}/${FRONT_DOCKERFILE}" \
              --destination ${REGISTRY}/${PROJECT}/frontend:${TAG} \
              --skip-tls-verify
          '''
        }
      }
    }
  }

  post {
    success {
      script {
        if (env.BACK_CHANGED == 'true' || env.FRONT_CHANGED == 'true') {
          echo "✅ Pushed: " +
               (env.BACK_CHANGED == 'true' ? "backend:${env.TAG} " : "") +
               (env.FRONT_CHANGED == 'true' ? "frontend:${env.TAG}" : "")
        } else {
          echo "ℹ️ 변경 없음 → 빌드/푸시 모두 스킵"
        }
      }
    }
    failure { echo "❌ build failed" }
  }
}
