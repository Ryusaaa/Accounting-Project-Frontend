import apiClient from '@/axios';
import axios from 'axios';

const PREFIX = import.meta.env.VITE_API_SYSTEM_BASE_URL || '/public/api/v1';
const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY || 'api_finance_key';

const buildUrl = (path) => `${PREFIX}${path.startsWith('/') ? '' : '/'}${path}`;

export const PengadaanService = {
    list(params = {}) {
        // Use a plain axios instance without the apiClient interceptor so GETs can be public
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl('/pengadaan-barang'), { params, headers, withCredentials: false });
    },

    get(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl(`/pengadaan-barang/${id}`), { headers, withCredentials: false });
    },

    approve(id, payload = {}) {
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const headers = { Accept: 'application/json' };
        if (token) headers['X-CSRF-TOKEN'] = token;
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        return apiClient.post(buildUrl(`/pengadaan-barang/${id}/approve`), payload, {
            headers,
            withCredentials: true
        });
    },

    reject(id, payload = {}) {
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const headers = { Accept: 'application/json' };
        if (token) headers['X-CSRF-TOKEN'] = token;
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        return apiClient.post(buildUrl(`/pengadaan-barang/${id}/reject`), payload, {
            headers,
            withCredentials: true
        });
    }
};
