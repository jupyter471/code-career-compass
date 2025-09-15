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
    TAG            = "${env.BUILD_NUMBER}"
  }

  stages {
    stage('Checkout') { steps { checkout scm } }

    stage('Set TAG') {
      steps {
        script {
          def sha7 = sh(script:"git rev-parse --short=7 HEAD", returnStdout:true).trim()
          // Image Updater가 숫자나 버전으로 된 태그를 더 잘 인식하므로, v 대신 빌드 번호를 사용합니다.
          // 또는 Git 태그를 사용하는 것이 더 좋습니다. 여기서는 간단히 빌드 번호를 사용합니다.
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

    // 'Update Manifests and Push to Git' 스테이지는 완전히 삭제되었습니다.
  }

  post {
    always {
      deleteDir()
    }
    success {
      echo "✅ CI/CD Pipeline finished successfully."
    }
    failure {
      echo "❌ CI/CD Pipeline failed."
    }
  }
}