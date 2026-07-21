import axios from 'axios';
import { ENV } from '../constants/env';

// Forzamos a que apunte directamente al backend en desarrollo
const baseURL = ENV.IS_DEVELOPMENT ? 'http://localhost:8000/api' : ENV.API_URL;

const api = axios.create({
    baseURL,
    timeout: ENV.API_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    }
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;