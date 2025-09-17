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
    command: ["/bin/sh", "-c"]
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
          sh 'rm -f BACK_CHANGED.flag FRONT_CHANGED.flag || true'  // 깨끗이
          def range = "HEAD~1..HEAD"
          def backChangeCount  = sh(script: "git diff --name-only ${range} | grep -q '^backend/'  && echo 1 || echo 0", returnStdout: true).trim()
          def frontChangeCount = sh(script: "git diff --name-only ${range} | grep -q \"^${env.FRONT_CTX}/\" && echo 1 || echo 0", returnStdout: true).trim()

          if (backChangeCount.toInteger()  > 0) writeFile file: 'BACK_CHANGED.flag',  text: ''
          if (frontChangeCount.toInteger() > 0) writeFile file: 'FRONT_CHANGED.flag', text: ''

          echo "BACK_CHANGED=${backChangeCount}, FRONT_CHANGED=${frontChangeCount}"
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

              [ -f ../FRONT_CHANGED.flag ] && ../kustomize edit set image ${FE_IMAGE}=${FE_IMAGE}:${TAG} || true
              [ -f ../BACK_CHANGED.flag  ] && ../kustomize edit set image ${BE_IMAGE}=${BE_IMAGE}:${TAG} || true

              git config user.name  "Jenkins"
              git config user.email "jenkins@local"
              git add kustomization.yaml
              if git diff --cached --quiet; then
                echo "[INFO] No manifest changes. Skip push."; exit 0
              fi
              git commit -m "ci: bump images to ${TAG}"

              GIT_URL=\$(git remote get-url origin)
              case "\$GIT_URL" in
                https://*) AUTH_URL=\$(echo "\$GIT_URL" | sed -E "s#https://#https://${GL_USER}:${GL_PAT}@#");;
                http://*)  AUTH_URL=\$(echo "\$GIT_URL" | sed -E "s#http://#http://${GL_USER}:${GL_PAT}@#");;
                *) echo "[WARN] Remote is not HTTP(S)."; exit 1;;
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
