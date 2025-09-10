# ---------- 빌드 단계 ----------
FROM node:20-alpine AS builder
WORKDIR /app

# 의존성 설치
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN npm install

# 소스 복사 & 빌드
COPY . .
RUN npm run build

# ---------- 실행 단계 (vite preview) ----------
FROM node:20-alpine
WORKDIR /app

# preview는 vite(개발 의존성)가 필요하므로 node_modules도 함께 가져온다
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/dist /app/dist

# 필요 시 vite 설정을 읽어 base/path 맞추고 싶으면 아래도 복사 가능
# COPY --from=builder /app/vite.config.* /app/

ENV HOST=0.0.0.0
EXPOSE 3000
# vite preview는 기본 4173인데, 3000으로 고정해서 쓰도록 포트 지정
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3000"]