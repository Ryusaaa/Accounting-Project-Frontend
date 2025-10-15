import apiClient from '@/axios';
import axios from 'axios';

const PREFIX = import.meta.env.VITE_API_SYSTEM_BASE_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001/admin/public/api/v1';

const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY || 'api_finance_key';
const ASSETS_URL = import.meta.env.VITE_API_SYSTEM_ASSETS_URL || 'http://localhost:8001';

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
        const approvalResponse = await makeRequest(buildUrl(`/penggantian/${penggantianId}/detail/approve`), 'post', payload);

        if (approvalResponse.status === 200 || approvalResponse.data?.status === 200) {
            try {
                const penggantianData = await this.get(penggantianId);
                console.log('Penggantian data:', penggantianData);

                if (!penggantianData?.data?.details) {
                    throw new Error('No details found in penggantian data');
                }

                // Find the specific detail being approved
                const approvedDetail = penggantianData.data.details.find((detail) => detail.id === payload.detail_id);

                if (!approvedDetail || !approvedDetail.raw) {
                    throw new Error('Approved detail not found or invalid');
                }

                const accountingUrl = import.meta.env.VITE_API_ACCOUNTING_URL || 'http://localhost:8000/api';

                // Prepare journal data with validated values
                const journalPayload = {
                    penggantian_id: penggantianId,
                    no_penggantian: penggantianData.data.nomor_penggantian || penggantianData.data.no_penggantian || '',
                    tanggal: penggantianData.data.tanggal,
                    total_amount: parseFloat(approvedDetail.raw.total || 0),
                    details: [
                        {
                            raw: {
                                kategori_biaya_id: approvedDetail.raw?.kategori_biaya_id,
                                total: parseFloat(approvedDetail.raw?.total || 0),
                                kategori_biaya_name: approvedDetail.raw?.kategori_biaya_name || '',
                                jenis_deskripsi: approvedDetail.raw?.jenis_deskripsi || ''
                            }
                        }
                    ]
                };

                console.log('Sending journal payload:', journalPayload);

                const journalResponse = await axios.post(`${accountingUrl}/penggantian/${penggantianId}/detail/generate-journal`, journalPayload, {
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json'
                    }
                });

                console.log('Journal generation response:', journalResponse);
                return approvalResponse;
            } catch (error) {
                console.error('Failed to generate journal after approval:', error);
                return approvalResponse;
            }
        }

        return approvalResponse;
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
