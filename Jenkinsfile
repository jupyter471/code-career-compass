pipeline {
  agent {
    kubernetes {
      yaml """
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: kaniko
    image: gcr.io/kaniko-project/executor:debug   # ← debug 이미지로 교체
    command: ["/busybox/sh","-c"]
    args: ["sleep 3600000"]
    tty: true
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
              mkdir -p /kaniko/.docker
              cat > /kaniko/.docker/config.json <<EOF
              {
                "auths": {
                  "https://${REGISTRY}": {
                    "auth": "$(echo -n "$U:$P" | base64)"
                  }
                }
              }
              EOF
            '''
          }
        }
      }
    }

    stage('Build & Push BACKEND') {
      steps {
        container('kaniko') {
          sh '''
            /kaniko/executor \
              --context "${WORKSPACE}/backend" \
              --dockerfile "${WORKSPACE}/backend/Dockerfile" \
              --destination ${REGISTRY}/${PROJECT}/backend:${TAG} \
              --destination ${REGISTRY}/${PROJECT}/backend:dev \
              --skip-tls-verify
          '''
        }
      }
    }

    stage('Build & Push FRONTEND') {
      steps {
        container('kaniko') {
          sh '''
            /kaniko/executor \
              --context "${WORKSPACE}/frontend" \
              --dockerfile "${WORKSPACE}/frontend/Dockerfile" \
              --destination ${REGISTRY}/${PROJECT}/frontend:${TAG} \
              --destination ${REGISTRY}/${PROJECT}/frontend:dev \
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
