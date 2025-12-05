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
        const approvalResponse = await makeRequest(buildUrl(`/penggantian/${penggantianId}/detail/approve`), 'post', payload);

        // After approval, generate journal
        if (approvalResponse.status === 200 || approvalResponse.data?.status === 200) {
            try {
                const penggantianData = await this.get(penggantianId);
                const approvedDetail = penggantianData?.data?.details?.find((d) => d.id === payload.detail_id);

                if (!approvedDetail || !approvedDetail.raw) {
                    throw new Error('Approved detail not found');
                }

                const accountingUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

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

                console.log('Generating approval journal:', journalPayload);

                const journalResponse = await axios.post(`${accountingUrl}/penggantian/${penggantianId}/detail/generate-journal`, journalPayload, {
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json'
                    }
                });

                console.log('Approval journal generated:', journalResponse);
            } catch (error) {
                console.error('Failed to generate approval journal:', error);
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
            // ✅ FIX: Gunakan environment variable
            const url = `${PREFIX}/penggantian/${penggantianId}/detail/transfer-with-file`;
            return await plain.post(url, formData, {
                headers,
                withCredentials: true
            });
        } catch (error) {
            if (error.response?.status === 419) {
                const plain = axios.create();
                // ✅ FIX: Gunakan environment variable
                const url = `${PREFIX}/penggantian/${penggantianId}/detail/transfer-with-file`;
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

        const journalPayload = {
            penggantian_id: penggantianId,
            detail_id: payload.detail_id,
            transfer_nominal: payload.transfer_nominal,
            transfer_coa_id: payload.transfer_coa_id
        };

        // ✅ FIX: Gunakan environment variable untuk accounting API
        const accountingUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
        return await axios.post(`${accountingUrl}/penggantian-journal/transfer`, journalPayload, {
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
