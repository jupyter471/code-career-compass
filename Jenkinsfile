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

    stage('Harbor Auth (Kaniko config.json)') {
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

    // ▶ 프론트 경로 자동 탐지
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

    // ▶ 프론트: 새 파드에서 격리 실행 (체크아웃/인증 재수행)
    stage('Build & Push FRONTEND (isolated pod)') {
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
    success { echo "✅ pushed: backend:${env.TAG}, frontend:${env.TAG}" }
    failure { echo "❌ build failed" }
  }
}
