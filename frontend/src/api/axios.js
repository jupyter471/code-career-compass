import axios from 'axios';

// 기본 axios 인스턴스 생성
const instance = axios.create({
  baseURL: 'https://j13b101.p.ssafy.io/api', // 필요에 따라 baseURL 수정
  timeout: 10000, // 10초 타임아웃
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터
instance.interceptors.request.use(
  (config) => {
    // 토큰 등 공통 헤더 추가
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 응답 인터셉터
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 Unauthorized 에러 시 토큰 제거
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      // 필요시 로그인 페이지로 리다이렉트
      if (window.location.pathname !== '/signin') {
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  },
);

export default instance;
