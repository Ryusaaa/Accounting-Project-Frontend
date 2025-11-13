import apiClient from '@/axios';
import axios from 'axios';

const PREFIX = import.meta.env.VITE_API_SYSTEM_BASE_URL;
const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY;
const ASSETS_URL = import.meta.env.VITE_API_SYSTEM_ASSETS_URL;

const buildUrl = (path) => `${PREFIX}${path.startsWith('/') ? '' : '/'}${path}`;

const getCsrfToken = () => {
    let token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (!token) token = document.querySelector('input[name="_token"]')?.value;
    if (!token) {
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
    const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };

    const token = getCsrfToken();
    if (token) headers['X-CSRF-TOKEN'] = token;
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

    const userId = localStorage.getItem('user_id') || payload.user_id || 28;
    if (userId) payload.user_id = userId;

    try {
        return await apiClient[method](url, payload, { headers, withCredentials: true });
    } catch (error) {
        if (error.response?.status === 419) {
            const plainAxios = axios.create();
            return await plainAxios[method](url, payload, { headers, withCredentials: true });
        }
        throw error;
    }
};

export const PenggantianService = {
    list(params = {}) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        const queryParams = {
            search: params.search || '',
            page: params.page || 1,
            perPage: params.perPage || 10,
            sortField: params.sortField || 'id',
            sortOrder: params.sortOrder || -1
        };

        console.log('PenggantianService.list params:', queryParams);

        return plain.get(buildUrl('/penggantian'), {
            params: queryParams,
            headers,
            withCredentials: false
        });
    },

    get(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl(`/penggantian/${id}`), { headers, withCredentials: false });
    },

    async approveDetail(penggantianId, payload = {}) {
        console.log('Approving penggantian detail item:', { penggantianId, payload });
        return makeRequest(buildUrl(`/penggantian/${penggantianId}/detail/approve`), 'post', payload);
    },

    async rejectDetail(penggantianId, payload = {}) {
        console.log('Rejecting penggantian detail item:', { penggantianId, payload });
        return makeRequest(buildUrl(`/penggantian/${penggantianId}/detail/reject`), 'post', payload);
    },

    async postponeDetail(penggantianId, payload = {}) {
        console.log('Postponing penggantian detail item:', { penggantianId, payload });
        return makeRequest(buildUrl(`/penggantian/${penggantianId}/detail/postpone`), 'post', payload);
    },

    async transferDetail(penggantianId, payload = {}) {
        console.log('Transferring penggantian detail item:', { penggantianId, payload });
        return makeRequest(buildUrl(`/penggantian/${penggantianId}/detail/transfer`), 'post', payload);
    },

    async transferDetailWithFile(penggantianId, formData) {
        console.log('Transferring penggantian detail item with file:', { penggantianId });
        const headers = { Accept: 'application/json' };
        const token = getCsrfToken();
        if (token) headers['X-CSRF-TOKEN'] = token;
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        const userId = localStorage.getItem('user_id') || 28;
        if (userId) formData.append('user_id', userId);

        try {
            const plain = axios.create();
            const url = `http://localhost:8001/admin/public/api/v1/penggantian/${penggantianId}/detail/transfer-with-file`;
            return await plain.post(url, formData, {
                headers,
                withCredentials: true
            });
        } catch (error) {
            if (error.response?.status === 419) {
                const plain = axios.create();
                const url = `http://localhost:8001/admin/public/api/v1/penggantian/${penggantianId}/detail/transfer-with-file`;
                return await plain.post(url, formData, {
                    headers: { Accept: 'application/json' },
                    withCredentials: true
                });
            }
            throw error;
        }
    },

    async generateTransferJournal(penggantianId, payload = {}) {
        console.log('Generating transfer journal:', { penggantianId, payload });

        // ✅ UPDATED: Include transfer_coa_id
        const journalPayload = {
            penggantian_id: penggantianId,
            detail_id: payload.detail_id,
            transfer_nominal: payload.transfer_nominal,
            transfer_coa_id: payload.transfer_coa_id 
        };

        return await axios.post(`http://localhost:8000/api/penggantian-journal/transfer`, journalPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        });
    }
};

export const getPenggantianImageUrl = (filename) => {
    if (!filename) return null;
    const cleanFilename = String(filename).trim();
    if (!cleanFilename) return null;
    if (cleanFilename.startsWith('http://') || cleanFilename.startsWith('https://')) return cleanFilename;
    const normalizedFilename = cleanFilename.startsWith('/') ? cleanFilename.substring(1) : cleanFilename;
    const baseUrl = ASSETS_URL.endsWith('/') ? ASSETS_URL.slice(0, -1) : ASSETS_URL;
    const encodedFilename = encodeURIComponent(normalizedFilename);
    return `${baseUrl}/v1/penggantian/images/${encodedFilename}`;
};
