# 빌드 단계
FROM gradle:7.6.4-jdk17 AS builder
WORKDIR /app
## 프로젝트를 /app으로 모두 카피
COPY . .
## 그레들 빌드 명령 실행
RUN gradle clean bootJar -x test --no-daemon

# 실행 단계
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
# curl 설치
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]