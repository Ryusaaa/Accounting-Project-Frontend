import apiClient from '@/axios';
import axios from 'axios';

const PREFIX = import.meta.env.VITE_API_SYSTEM_BASE_URL || '/public/api/v1';
const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY || 'api_finance_key';

const buildUrl = (path) => `${PREFIX}${path.startsWith('/') ? '' : '/'}${path}`;

// Helper function to get CSRF token
const getCsrfToken = () => {
    // Try multiple ways to get CSRF token
    let token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    
    if (!token) {
        token = document.querySelector('input[name="_token"]')?.value;
    }
    
    if (!token) {
        // Try to get from cookie if Laravel uses cookie-based CSRF
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'XSRF-TOKEN') {
                token = decodeURIComponent(value);
                break;
            }
        }
    }
    
    return token;
};

export const PenggantianService = {
    list(params = {}) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl('/penggantian'), { params, headers, withCredentials: false });
    },

    get(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl(`/penggantian/${id}`), { headers, withCredentials: false });
    },

    async approve(id, payload = {}) {
        const headers = { 
            Accept: 'application/json',
            'Content-Type': 'application/json'
        };
        
        // Get CSRF token
        const token = getCsrfToken();
        if (token) {
            headers['X-CSRF-TOKEN'] = token;
        }
        
        if (SYSTEM_API_KEY) {
            headers['X-API-KEY'] = SYSTEM_API_KEY;
        }

        // Add user_id
        const userId = localStorage.getItem('user_id') || payload.user_id;
        if (userId) {
            payload.user_id = userId;
        }

        try {
            // Try with apiClient first (has interceptors)
            return await apiClient.post(buildUrl(`/penggantian/${id}/approve`), payload, {
                headers,
                withCredentials: true
            });
        } catch (error) {
            // If CSRF fails, try with plain axios and different approach
            if (error.response?.status === 419) {
                const plainAxios = axios.create();
                return await plainAxios.post(buildUrl(`/penggantian/${id}/approve`), payload, {
                    headers,
                    withCredentials: true
                });
            }
            throw error;
        }
    },

    async reject(id, payload = {}) {
        const headers = { 
            Accept: 'application/json',
            'Content-Type': 'application/json'
        };
        
        const token = getCsrfToken();
        if (token) {
            headers['X-CSRF-TOKEN'] = token;
        }
        
        if (SYSTEM_API_KEY) {
            headers['X-API-KEY'] = SYSTEM_API_KEY;
        }

        const userId = localStorage.getItem('user_id') || payload.user_id || 1;
        if (userId) {
            payload.user_id = userId;
        }

        try {
            return await apiClient.post(buildUrl(`/penggantian/${id}/reject`), payload, {
                headers,
                withCredentials: true
            });
        } catch (error) {
            if (error.response?.status === 419) {
                const plainAxios = axios.create();
                return await plainAxios.post(buildUrl(`/penggantian/${id}/reject`), payload, {
                    headers,
                    withCredentials: true
                });
            }
            throw error;
        }
    }
};