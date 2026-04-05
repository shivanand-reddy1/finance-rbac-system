import axios from "axios";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "../utils/httpError";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem("finance-auth");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const token = parsed?.state?.accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore malformed storage data.
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedMessage = getApiErrorMessage(error);

    if (!error?.config?.silent && normalizedMessage) {
      toast.error(normalizedMessage);
    }

    const normalizedError = {
      ...error,
      normalizedMessage,
    };

    if (error?.response?.status === 401) {
      const pathname = window.location.pathname;
      if (pathname !== "/login" && pathname !== "/register") {
        localStorage.removeItem("finance-auth");
      }
    }

    return Promise.reject(normalizedError);
  },
);

export default api;
