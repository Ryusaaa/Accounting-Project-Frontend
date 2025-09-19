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

const makeRequest = async (url, method, payload = {}) => {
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

    const userId = localStorage.getItem('user_id') || payload.user_id || 28;
    if (userId) {
        payload.user_id = userId;
    }

    try {
        return await apiClient[method](url, payload, {
            headers,
            withCredentials: true
        });
    } catch (error) {
        if (error.response?.status === 419) {
            const plainAxios = axios.create();
            return await plainAxios[method](url, payload, {
                headers,
                withCredentials: true
            });
        }
        throw error;
    }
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
        return makeRequest(buildUrl(`/penggantian/${id}/approve`), 'post', payload);
    },

    async reject(id, payload = {}) {
        return makeRequest(buildUrl(`/penggantian/${id}/reject`), 'post', payload);
    },

    async postpone(id, payload = {}) {
        // Try dedicated postpone endpoint first
        try {
            return await makeRequest(buildUrl(`/penggantian/${id}/postpone`), 'post', payload);
        } catch (error) {
            // If postpone endpoint doesn't exist, use update with status
            if (error.response?.status === 404) {
                return makeRequest(buildUrl(`/penggantian/${id}/update-status`), 'post', {
                    ...payload,
                    status: 'postponed',
                    action: 'postpone'
                });
            }
            throw error;
        }
    },

    async transfer(id, payload = {}) {
        // Try dedicated transfer endpoint first
        try {
            return await makeRequest(buildUrl(`/penggantian/${id}/transfer`), 'post', payload);
        } catch (error) {
            // If transfer endpoint doesn't exist, use update with status
            if (error.response?.status === 404) {
                return makeRequest(buildUrl(`/penggantian/${id}/update-status`), 'post', {
                    ...payload,
                    status: 'transferred',
                    action: 'transfer'
                });
            }
            throw error;
        }
    }
};