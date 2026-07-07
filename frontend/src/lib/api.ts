import axios from "axios";

const TOKEN_KEY = "nams_access_token";

// 로컬 개발: Vite dev 서버가 /api를 localhost:8000으로 프록시하므로 상대경로로 충분하다.
// 배포 환경: 프론트(정적 사이트)와 백엔드가 서로 다른 도메인에 떠 있으므로,
// 빌드 시 VITE_API_BASE_URL(백엔드 전체 URL)을 주입해서 절대경로로 호출한다.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/api/v1`
  : "/api/v1";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
    }
    return Promise.reject(error);
  }
);

export const login = (username: string, password: string) => {
  const form = new URLSearchParams();
  form.set("username", username);
  form.set("password", password);
  return axios
    .post(`${API_BASE_URL}/auth/login`, form, { headers: { "Content-Type": "application/x-www-form-urlencoded" } })
    .then((r) => {
      setToken(r.data.access_token);
      return r.data;
    });
};

export const fetchMe = () => api.get("/auth/me").then((r) => r.data);
