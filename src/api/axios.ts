import axios from "axios";

const API = axios.create({
  baseURL: "", // Uses Vite proxy
  withCredentials: true,
});

// Request interceptor to add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Adding token to request:", config.url);
    } else {
      console.warn("No token found in localStorage for request:", config.url);
    }
    return config;
  },
  (error) => {
    console.error("Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
API.interceptors.response.use(
  (response) => {
    console.log("Response received:", response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error("API Error:", error.config?.url, error.response?.status, error.response?.data);
    
    if (error.response?.status === 401) {
      console.error("Authentication failed! Clearing token and redirecting...");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default API;
