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
    // =====================================================
    // UPDATE METHOD LIST - TAMBAHKAN PARAMETER SORTING
    // =====================================================
    list(params = {}) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        // Pastikan parameter sortField dan sortOrder dikirim
        const queryParams = {
            search: params.search || '',
            page: params.page || 1,
            perPage: params.perPage || 10,
            sortField: params.sortField || 'id',
            sortOrder: params.sortOrder || -1
        };

        console.log('PenggantianService.list params:', queryParams); // Untuk debugging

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

    async approve(id, payload = {}) {
        return makeRequest(buildUrl(`/penggantian/${id}/approve`), 'post', payload);
    },

    async reject(id, payload = {}) {
        return makeRequest(buildUrl(`/penggantian/${id}/reject`), 'post', payload);
    },

    async postpone(id, payload = {}) {
        try {
            return await makeRequest(buildUrl(`/penggantian/${id}/postpone`), 'post', payload);
        } catch (error) {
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
        try {
            return await makeRequest(buildUrl(`/penggantian/${id}/transfer`), 'post', payload);
        } catch (error) {
            if (error.response?.status === 404) {
                return makeRequest(buildUrl(`/penggantian/${id}/update-status`), 'post', {
                    ...payload,
                    status: 'transferred',
                    action: 'transfer'
                });
            }
            throw error;
        }
    },

    exportDetailPdf(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/pdf' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        return plain.get(buildUrl(`/penggantian/detail/pdf/${id}`), {
            headers,
            withCredentials: false,
            responseType: 'blob'
        });
    },

    exportDetailExcel(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        console.log('DEBUG exportDetailExcel URL:', buildUrl(`/penggantian/detail/excel/${id}`));
        console.log('DEBUG exportDetailExcel Headers:', headers);

        return plain.get(buildUrl(`/penggantian/detail/excel/${id}`), {
            headers,
            withCredentials: false,
            responseType: 'blob'
        });
    },

    async approve(id, payload = {}) {
        // First, approve the penggantian
        const approvalResponse = await makeRequest(buildUrl(`/penggantian/${id}/approve`), 'post', payload);

        // If approval successful, generate journal entries
        if (approvalResponse.status === 200 || approvalResponse.data?.status === 200) {
            try {
                // Get penggantian data
                const penggantianData = await this.get(id);

                // Log penggantian data for debugging
                console.log('Penggantian data:', penggantianData);

                // Get kategori biaya from the first detail
                const firstDetail = penggantianData?.data?.details?.[0];
                console.log('First detail:', firstDetail);

                let kategoriBiayaId = firstDetail?.raw?.kategori_biaya_id;
                console.log('Found kategori_biaya_id:', kategoriBiayaId);

                if (!kategoriBiayaId) {
                    throw new Error('No kategori biaya found in penggantian details');
                }

                // Call accounting system to generate journal
                const accountingUrl = import.meta.env.VITE_API_ACCOUNTING_BASE_URL || 'http://localhost:8000/api';
                console.log('Accounting URL:', accountingUrl);

                const plain = axios.create();

                const journalData = {
                    penggantian_id: id,
                    no_penggantian: penggantianData?.data?.nomor_penggantian || penggantianData?.data?.no_penggantian,
                    tanggal: penggantianData?.data?.tanggal,
                    total_amount: penggantianData?.data?.total_keseluruhan || penggantianData?.data?.total,
                    kategori_biaya_id: kategoriBiayaId,
                    details: penggantianData.data.details,
                    lines: penggantianData.data.details.map((detail) => ({
                        kategori_biaya_id: detail.raw.kategori_biaya_id,
                        amount: parseFloat(detail.raw.total),
                        description: `${detail.nama_biaya || detail.deskripsi} - ${detail.raw.jenis_deskripsi || ''}`,
                        raw: detail.raw
                    }))
                };

                // Log data being sent
                console.log('Sending journal data:', journalData);

                // Validate required fields before sending
                const requiredFields = ['penggantian_id', 'no_penggantian', 'tanggal', 'total_amount', 'kategori_biaya_id', 'lines'];
                const missingFields = requiredFields.filter((field) => !journalData[field]);

                if (missingFields.length > 0) {
                    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
                }

                // Validate each line has required fields
                if (journalData.lines.length === 0) {
                    throw new Error('Journal must have at least one line');
                }

                // Only validate required fields for the conditional system
                journalData.lines.forEach((line, index) => {
                    const requiredLineFields = ['kategori_biaya_id', 'amount', 'description'];
                    const missingLineFields = requiredLineFields.filter((field) => !line[field]);
                    if (missingLineFields.length > 0) {
                        throw new Error(`Line ${index + 1} missing fields: ${missingLineFields.join(', ')}`);
                    }
                });

                try {
                    console.log('Attempting to call accounting system...');
                    const response = await plain.post(`${accountingUrl}/penggantian/generate-journal`, journalData);
                    console.log('Accounting system response:', response);
                } catch (error) {
                    console.error('Error calling accounting system:', {
                        message: error.message,
                        response: error.response?.data,
                        status: error.response?.status,
                        url: `${accountingUrl}/penggantian/generate-journal`,
                        data: journalData
                    });
                    throw error;
                }
            } catch (error) {
                console.error('Failed to generate journal:', error);
                // Don't throw error here, just log it since the approval was successful
            }
        }

        return approvalResponse;
    },

    exportPdf(id) {
        return this.exportDetailPdf(id);
    },
    exportExcel(id) {
        return this.exportDetailExcel(id);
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
