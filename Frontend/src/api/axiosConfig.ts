import axios from 'axios';

// Environment-based API URL configuration.
// Defaults to '/api' which leverages the Vite dev-server proxy during development
// and works seamlessly when served together in production.
const apiBaseURL = (import.meta as any).env?.VITE_API_URL || '/api';

export const axiosInstance = axios.create({
  baseURL: apiBaseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
