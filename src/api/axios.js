import axios from 'axios';

// Authentication relies on HttpOnly cookies; never read or attach a JS-accessible JWT.
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For cookies
});


// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Do not redirect the login page after its initial unauthenticated check.
      if (
        window.location.pathname.startsWith('/secret/admin') &&
        window.location.pathname !== '/secret/admin/login'
      ) {
        window.location.href = '/secret/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
