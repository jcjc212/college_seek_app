import axios from "axios";
import { getToken } from "../utils/api";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_DJANGO_BASE_URL}/api/`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the admin token to requests.
api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

export default api;
