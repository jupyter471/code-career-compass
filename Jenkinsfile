pipeline {
  agent any
  options { timestamps(); ansiColor('xterm') }

  environment {
    // 🔁 환경에 맞게 값 교체
    REGISTRY ='j13b101.p.ssafy.io:30443'      // Harbor 도메인
    PROJECT  = 'staging-myapp'                   // Harbor 프로젝트
    HARBOR_CRED_ID = 'harbor-cred-id'     // Jenkins Credentials ID (Harbor 계정)
  }

  stages {
    stage('Checkout') {
      when { branch 'develop' }           // develop 브랜치만
      steps { checkout scm }
    }

    stage('Set TAG') {
      when { branch 'develop' }
      steps {
        script {
          env.SHA7 = sh(script:"git rev-parse --short=7 HEAD", returnStdout:true).trim()
          env.TAG  = "dev-${env.SHA7}"
          echo "TAG=${env.TAG}"
        }
      }
    }

    stage('Build & Push BACKEND') {
      when {
        allOf {
          branch 'develop'
          anyOf {
            changeset pattern: "backend/**", comparator: "ANT"
            changeset pattern: "backend/Dockerfile", comparator: "ANT"
          }
        }
      }
      steps {
        script {
          docker.withRegistry("https://${env.REGISTRY}", env.HARBOR_CRED_ID) {
            def img = docker.build("${env.REGISTRY}/${env.PROJECT}/backend:${env.TAG}", "./backend")
            img.push()
            img.push('dev') // 선택: 항상 최신 dev 태그도 남기기
          }
        }
      }
    }

    stage('Build & Push FRONTEND') {
      when {
        allOf {
          branch 'develop'
          anyOf {
            changeset pattern: "frontend/**", comparator: "ANT"
            changeset pattern: "frontend/Dockerfile", comparator: "ANT"
          }
        }
      }
      steps {
        script {
          docker.withRegistry("https://${env.REGISTRY}", env.HARBOR_CRED_ID) {
            def img = docker.build("${env.REGISTRY}/${env.PROJECT}/frontend:${env.TAG}", "./frontend")
            img.push()
            img.push('dev') // 선택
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
