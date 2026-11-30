import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://horadopet-backend.onrender.com/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("@HoraDoPet:token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("@HoraDoPet:token");
      localStorage.removeItem("@HoraDoPet:user");
    }
    return Promise.reject(error);
  }
);

export default api;