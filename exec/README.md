# **포팅 매뉴얼: Code Career Compass**

## 1. GitLab 소스 클론 이후 빌드 및 배포 문서
이 문서는 새로운 담당자가 Code Career Compass 프로젝트 소스 코드를 내려받아 로컬 또는 서버 환경에 빌드하고 배포하는 전체 과정을 안내합니다.

### 1) 시스템 및 소프트웨어 구성
프로젝트를 구동하는 데 필요한 주요 소프트웨어와 개발 환경 정보입니다.

| 구분 | 제품명 | 버전 | 설정 값 / 참고사항 |
| --- | --- | --- | --- |
| **개발 IDE** | IntelliJ IDEA | 2024.01 이상 | 백엔드 개발용 |
| | Visual Studio Code | 최신 버전 | 프론트엔드 개발용 |
| **언어 (Language)** | Java (JVM) | 17 (Amazon Corretto) | Spring Boot 실행에 사용 |
| | Node.js | 22.17.0 | React 프로젝트 빌드 시 필요 |
| **백엔드 (Backend)** | Spring Boot | 3.5.5 | 메인 백엔드 프레임워크 |
| | Apache Spark | 3.5.6 | 스택오버플로우 데이터 전처리 및 분석 |
| **프론트엔드 (Frontend)** | React | 18 | 메인 프레임워크 |
| | Vite | 최신 버전 | 개발 및 빌드 도구 |
| | Chakra UI | v3 | UI 라이브러리 |
| | TanStack Query | v5 | 서버 상태 관리 |
| | Zustand | v4 | 클라이언트 상태 관리 |
| **데이터베이스 (DB)** | PostgreSQL | 16.10 | 서비스 메인 데이터베이스 (포트: 5432) |
| **웹 서버 (Web Server)** | Nginx Ingress Controller | - | 쿠버네티스 환경의 Reverse Proxy로 사용 |
| **WAS** | 내장 Tomcat | - | Spring Boot에 내장되어 별도 설치 불필요 |
| **인프라 (Infra)** | GitLab | - | 소스 코드 관리 및 배포 설정 저장소 |
| | Jenkins | 최신 버전 | CI/CD 파이프라인 실행 |
| | Docker | 최신 버전 | 애플리케이션 컨테이너화 |
| | Harbor | - | Docker 이미지 레지스트리 |
| | Kubernetes (K3s) | - | 컨테이너 오케스트레이션 |
| | Argo CD | - | GitOps 기반 지속적 배포 |
| | Hadoop (HDFS) | 3.1.3 | 대용량 데이터(Stack Overflow 덤프) 저장 |
| | AWS EC2 | - | 애플리케이션 및 데이터 서비스 호스팅 |

### 2) 빌드 시 환경 변수
Jenkins 또는 로컬에서 프로젝트 빌드 시 필요한 환경 변수 목록입니다.

#### **Spring Boot (Backend)**
`src/main/resources/application.properties` 또는 환경 변수로 설정합니다.

*   **DB 연결 정보**
    *   `SPRING_DATASOURCE_URL`: jdbc:postgresql://{DB_HOST}:5432/{DB_NAME}
    *   `SPRING_DATASOURCE_USERNAME`: {DB_USERNAME}
    *   `SPRING_DATASOURCE_PASSWORD`: {DB_PASSWORD}

*   **외부 API**
    *   `SARAMIN_API_KEY`: {사람인_API_ACCESS_KEY}

#### **React (Frontend)**
프로젝트 루트의 `.env.production` 파일에 정의된 환경 변수들입니다.

*   `VITE_API_BASE_URL`: /api

#### **CI/CD (Jenkins, Argo CD)**
Jenkins 및 Argo CD 파이프라인에서 사용하는 Credential 정보입니다.

*   **GitLab Repository Access Credentials**: GitLab 소스 저장소 접근용
*   **Harbor Registry Credentials**: 빌드된 Docker 이미지를 Harbor에 Push하기 위한 로그인 정보
*   **Kubernetes Cluster Credentials**: Argo CD가 K8s 클러스터에 배포하기 위한 접근 정보

### 3) 배포 시 특이사항

#### **CI/CD 파이프라인**
*   **전체 흐름**: GitLab Push → GitLab Webhook → Jenkins Pipeline Trigger → Spring Boot/React 빌드 및 Docker Image 생성 → Harbor 레지스트리에 이미지 Push → GitLab 배포 설정 저장소의 YAML 파일 업데이트 → Argo CD가 변경 감지 → Kubernetes 클러스터에 최신 버전 자동 동기화 및 배포
*   **파이프라인 스크립트**: Jenkins 파이프라인 스크립트는 프로젝트 내 `Jenkinsfile`에 정의되어 있습니다.
*   **배포 매니페스트**: Kubernetes 배포를 위한 설정은 별도의 GitLab 저장소에 YAML 파일 형태로 관리됩니다.

#### **Nginx Ingress Controller**
*   AWS EKS(또는 EC2 기반 K8s) 클러스터 내에서 Ingress Controller가 Reverse Proxy 역할을 수행합니다.
*   사용자 트래픽은 Ingress를 통해 각 서비스(Frontend, Backend Pod)로 라우팅됩니다.

#### **Kubernetes 실행 및 오토스케일링**
*   애플리케이션은 `deployment.yaml` 파일에 정의된 대로 Kubernetes 클러스터 위에서 Pod 형태로 실행됩니다.
*   Argo CD가 Git 저장소의 매니페스트 파일을 기준으로 클러스터 상태를 동기화합니다.
*   트래픽 부하에 따라 HPA(Horizontal Pod Autoscaler)가 설정된 메트릭(CPU, Memory 사용량 등)을 기준으로 Pod 수를 자동으로 조절하여 안정적인 서비스를 보장합니다.

### 4) 주요 프로퍼티 및 설정 파일 목록

| 파일 경로 | 주요 내용 |
| --- | --- |
| `backend/src/main/resources/application.properties` | DB, Redis 접속 정보, Spark 설정, 사람인 API 키 등 백엔드 설정 |
| `frontend/.env` | 프론트엔드에서 사용하는 백엔드 API 서버 주소 등 환경별 설정 |
| `Jenkinsfile` | Jenkins CI/CD 파이프라인 스크립트 (빌드, 이미지 푸시) |
| `(GitLab 배포 저장소)/deployment.yaml` | Kubernetes Deployment, Service, Ingress 등 배포 관련 모든 리소스 정의 |

## 2. 외부 서비스 정보
프로젝트가 의존하는 외부 클라우드 서비스 및 API 정보입니다.

| 서비스명 | 용도 | 가입/설정 URL | 계정 정보 | API Key / Secret | 주요 설정값 |
| --- | --- | --- | --- | --- | --- |
직무 코드 기반 필터링 |
| **Stack Overflow Dump** | 기술 트렌드 및 연관 스택 분석을 위한 원본 데이터 | https://archive.org/details/stackexchange | - | - | Posts, Comments, Votes, Tags 등의 XML 파일 사용 |

## 3. DB 덤프 파일 최신본
*   **DB 덤프 파일**: (이곳에 최신 DB 덤프 파일의 위치나 다운로드 링크를 기재합니다.)

## 4. 시연 시나리오
애플리케이션 기능 및 관련 컴포넌트 정리

| 기능/메뉴 | 주요 동작 및 설명 | 관련 React 컴포넌트 (예시) |
| --- | --- | --- |
| **메인 페이지 (`/`)** | 서비스의 핵심 기능을 소개하고 다른 페이지로 이동할 수 있는 랜딩 페이지 | `MainPage.jsx`, `Layout.jsx` |
| **회원가입/로그인 (`/signup`, `/signin`)** | 사용자가 서비스에 가입하고 로그인하여 개인화된 기능을 이용 | `SignupForm.jsx`, `SigninForm.jsx` |
| **기술 트렌드 확인 (`/trend`)** | 기간별 필터링을 통해 기술 태그의 성장 추이(질문 수 등)를 시각화된 차트로 확인 | `TrendPage.jsx`, `TrendChart.jsx` |
| **기술 스택 검색 (`/stacks/search`)** | 사용자가 원하는 기술 스택을 검색하고 관련 정보를 탐색 | `StackSearchPage.jsx`, `SearchResultList.jsx` |
| **내 기술 대시보드 (`/board`)** | 관심 태그를 설정하여 개인화된 기술맵을 생성하고 관리. 여러 기술 탭으로 구성. | `TechDashboard.jsx`, `TechTab.jsx` |
| **스택 상세 및 시각화 (`/stacks/:id`)** | 특정 기술 스택의 상세 정보, 날짜별 관심도(질문 수) 변화 그래프를 확인. | `StackDetailPage.jsx`, `InterestGraph.jsx` |
| **개발 선배들의 발자취** | 특정 스택과 함께 자주 언급되거나, 고평판 유저들이 사용하는 연관 기술 스택 추천. | `RelatedStacks.jsx` (대시보드 또는 상세 페이지 내 컴포넌트) |
| **스택오버플로우 인기 콘텐츠** | 특정 스택 관련 조회수, 추천수가 높은 인기 질문과 우수 답변을 큐레이션하여 제공. | `PopularContent.jsx` (대시보드 또는 상세 페이지 내 컴포넌트) |
| **공고 기반 추천** | 사용자의 관심 기술과 매칭되는 최신 채용 공고(사람인 API 기반)를 추천. | `JobRecommendation.jsx` (대시보드 내 컴포넌트) |