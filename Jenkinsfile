pipeline {
  agent any

  environment {
    REGISTRY       = 'j13b101.p.ssafy.io:30443'
    PROJECT        = 'staging-myapp'
    HARBOR_CRED_ID = 'harbor-cred-id'
    TAG            = "${env.BUILD_NUMBER}"
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Set TAG') {
      steps {
        script {
          def sha7 = sh(script:"git rev-parse --short=7 HEAD || true", returnStdout:true).trim()
          env.TAG = sha7 ? "dev-${sha7}" : "dev-${env.BUILD_NUMBER}"
          echo "TAG=${env.TAG}"
        }
      }
    }

    stage('Build & Push BACKEND') {
      when {
        anyOf {
          changeset pattern: "backend/**", comparator: "ANT"
          changeset pattern: "backend/Dockerfile", comparator: "ANT"
        }
      }
      steps {
        script {
          docker.withRegistry("https://${env.REGISTRY}", env.HARBOR_CRED_ID) {
            def img = docker.build("${env.REGISTRY}/${env.PROJECT}/backend:${env.TAG}", "./backend")
            img.push()
            img.push('dev')
          }
        }
      }
    }

    stage('Build & Push FRONTEND') {
      when {
        anyOf {
          changeset pattern: "frontend/**", comparator: "ANT"
          changeset pattern: "frontend/Dockerfile", comparator: "ANT"
        }
      }
      steps {
        script {
          docker.withRegistry("https://${env.REGISTRY}", env.HARBOR_CRED_ID) {
            def img = docker.build("${env.REGISTRY}/${env.PROJECT}/frontend:${env.TAG}", "./frontend")
            img.push()
            img.push('dev')
          }
        }
      }
    }
  }

  post {
    success { echo "✅ pushed: backend:${env.TAG}, frontend:${env.TAG}" }
    failure { echo "❌ build failed" }
  }
}
