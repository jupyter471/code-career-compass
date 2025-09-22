import axios from 'axios';

// 기본 axios 인스턴스 생성
const instance = axios.create({
  baseURL: 'https://j13b101.p.ssafy.io/api', // 필요에 따라 baseURL 수정
  timeout: 10000, // 10초 타임아웃
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 예시
instance.interceptors.request.use(
  (config) => {
    // 토큰 등 공통 헤더 추가 가능
    // const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 예시
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    // 에러 처리 공통화 가능
    return Promise.reject(error);
  }
);

export default instance;
