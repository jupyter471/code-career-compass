# =========================================
# 1단계: React 앱을 빌드하는 'builder' 단계
# =========================================
FROM node:20-alpine AS builder

WORKDIR /app

# 의존성을 먼저 설치하여 Docker의 레이어 캐시를 활용합니다.
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN npm install

# 전체 소스 코드를 복사합니다.
COPY . .

# 프로덕션용으로 빌드하여 'dist' 폴더를 생성합니다.
RUN npm run build

# ==========================================================
# 2단계: 빌드된 결과물을 Nginx로 서빙하는 '프로덕션' 단계
# ==========================================================
FROM nginx:stable-alpine

# 위에서 생성한 Nginx 설정 파일을 복사합니다.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 'builder' 단계에서 생성된 'dist' 폴더의 모든 내용물을
# Nginx의 기본 HTML 서빙 경로로 복사합니다.
COPY --from=builder /app/dist /usr/share/nginx/html

# 컨테이너가 80번 포트를 사용함을 명시합니다.
EXPOSE 80

# Nginx 웹 서버를 실행합니다.
CMD ["nginx", "-g", "daemon off;"]