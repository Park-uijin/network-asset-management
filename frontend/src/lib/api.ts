import axios from "axios";

const TOKEN_KEY = "nams_access_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const api = axios.create({ baseURL: "/api/v1" });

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
    .post("/api/v1/auth/login", form, { headers: { "Content-Type": "application/x-www-form-urlencoded" } })
    .then((r) => {
      setToken(r.data.access_token);
      return r.data;
    });
};

export const fetchMe = () => api.get("/auth/me").then((r) => r.data);
