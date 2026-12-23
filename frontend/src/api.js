import axios from "axios";

const apiBase = (
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:3000"
).replace(/\/+$/, "");

// 1. Create a custom Axios instance with backend URL
const api = axios.create({
  baseURL: apiBase.endsWith("/api") ? apiBase : `${apiBase}/api`,
});

// 2. Add the Interceptor
api.interceptors.request.use(
  (config) => {
    // Grab the token from local storage
    const token = localStorage.getItem("token");

    // If a token exists, attach it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      console.warn("Token expired. Logging out automaticly");
      localStorage.removeItem("token");
      localStorage.removeItem("role");

      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;

// Images and live updates use the same reachable server as API requests.
export const serverURL = new URL(api.defaults.baseURL, window.location.origin)
  .origin;
export const menuImageURL = (path) => new URL(path, `${serverURL}/`).href;
