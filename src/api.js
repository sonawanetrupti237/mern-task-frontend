import axios from "axios";

const rawBaseUrl =
  import.meta.env.VITE_API_URL || "https://mern-task-backend-1-3ieq.onrender.com";

const api = axios.create({
  baseURL: rawBaseUrl.replace(/\/+$/, ""),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    } else if (status === 403) {
      error.forbiddenMessage =
        error.response?.data?.message || "Access denied: Admin permission required.";
    }

    return Promise.reject(error);
  }
);

export default api;