import apiClient from '@/axios';
import axios from 'axios';

const PREFIX = import.meta.env.VITE_API_SYSTEM_BASE_URL;
const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY;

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

export const PengadaanService = {
    // =====================================================
    // LIST METHOD
    // =====================================================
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

        console.log('PengadaanService.list params:', queryParams);

        return plain.get(buildUrl('/pengadaan-barang'), {
            params: queryParams,
            headers,
            withCredentials: false
        });
    },

    // =====================================================
    // GET SINGLE PENGADAAN
    // =====================================================
    get(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/json' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl(`/pengadaan-barang/${id}`), { headers, withCredentials: false });
    },

    // =====================================================
    // VALIDASI KESELURUHAN (untuk approve semua item sekaligus)
    // =====================================================
    async approve(id, payload = {}) {
        const approvalResponse = await makeRequest(buildUrl(`/pengadaan-barang/${id}/approve`), 'post', payload);

        if (approvalResponse.status === 200 || approvalResponse.data?.status === 200) {
            try {
                const pengadaanData = await this.get(id);
                console.log('Pengadaan data:', pengadaanData);

                const firstDetail = pengadaanData?.data?.details?.[0];
                console.log('First detail:', firstDetail);

                let kategoriBiayaId = firstDetail?.raw?.kategori_biaya_id;
                console.log('Found kategori_biaya_id:', kategoriBiayaId);

                if (!kategoriBiayaId) {
                    throw new Error('No kategori biaya found in pengadaan details');
                }

                const accountingUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
                console.log('Accounting URL:', accountingUrl);

                const plain = axios.create();

                const journalData = {
                    pengadaan_id: id,
                    no_pengadaan: pengadaanData?.data?.nomor_pengadaan || pengadaanData?.data?.no_pengadaan,
                    tanggal: pengadaanData?.data?.tanggal,
                    total_amount: pengadaanData?.data?.total_keseluruhan || pengadaanData?.data?.total,
                    kategori_biaya_id: kategoriBiayaId,
                    details: pengadaanData.data.details,
                    lines: pengadaanData.data.details.map((detail) => ({
                        kategori_biaya_id: detail.raw.kategori_biaya_id,
                        amount: parseFloat(detail.raw.total),
                        description: `${detail.nama_biaya || detail.deskripsi} - ${detail.raw.jenis_deskripsi || ''}`,
                        raw: detail.raw
                    }))
                };

                console.log('Sending journal data:', journalData);

                const requiredFields = ['pengadaan_id', 'no_pengadaan', 'tanggal', 'total_amount', 'kategori_biaya_id', 'lines'];
                const missingFields = requiredFields.filter((field) => !journalData[field]);

                if (missingFields.length > 0) {
                    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
                }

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
                    const response = await plain.post(`${accountingUrl}/pengadaan-barang/generate-journal`, journalData);
                    console.log('Accounting system response:', response);
                } catch (error) {
                    console.error('Error calling accounting system:', {
                        message: error.message,
                        response: error.response?.data,
                        status: error.response?.status,
                        url: `${accountingUrl}/pengadaan-barang/generate-journal`,
                        data: journalData
                    });
                    throw error;
                }
            } catch (error) {
                console.error('Failed to generate journal:', error);
            }
        }

        return approvalResponse;
    },

    async reject(id, payload = {}) {
        return makeRequest(buildUrl(`/pengadaan-barang/${id}/reject`), 'post', payload);
    },

    async postpone(id, payload = {}) {
        try {
            return await makeRequest(buildUrl(`/pengadaan-barang/${id}/postpone`), 'post', payload);
        } catch (error) {
            if (error.response?.status === 404) {
                return makeRequest(buildUrl(`/pengadaan-barang/${id}/update-status`), 'post', {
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
            return await makeRequest(buildUrl(`/pengadaan-barang/${id}/transfer`), 'post', payload);
        } catch (error) {
            if (error.response?.status === 404) {
                return makeRequest(buildUrl(`/pengadaan-barang/${id}/update-status`), 'post', {
                    ...payload,
                    status: 'transferred',
                    action: 'transfer'
                });
            }
            throw error;
        }
    },

    // =====================================================
    // VALIDASI PER ITEM (INDIVIDUAL)
    // =====================================================
    async approveDetail(pengadaanId, payload = {}) {
        console.log('Approving detail item:', { pengadaanId, payload });
        const approvalResponse = await makeRequest(buildUrl(`/pengadaan-barang/${pengadaanId}/detail/approve`), 'post', payload);

        // After approval, generate journal
        if (approvalResponse.status === 200 || approvalResponse.data?.status === 200) {
            try {
                const pengadaanData = await this.get(pengadaanId);
                const approvedDetail = pengadaanData?.data?.details?.find((d) => d.id === payload.detail_id);

                if (!approvedDetail || !approvedDetail.raw) {
                    throw new Error('Approved detail not found');
                }

                const accountingUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

                const journalPayload = {
                    pengadaan_id: pengadaanId,
                    no_pengadaan: pengadaanData.data.no_pengadaan,
                    tanggal: pengadaanData.data.tanggal,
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

                const journalResponse = await axios.post(`${accountingUrl}/pengadaan-barang/${pengadaanId}/detail/generate-journal`, journalPayload, {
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

    async rejectDetail(pengadaanId, payload = {}) {
        console.log('Rejecting detail item:', { pengadaanId, payload });
        return makeRequest(buildUrl(`/pengadaan-barang/${pengadaanId}/detail/reject`), 'post', payload);
    },

    async postponeDetail(pengadaanId, payload = {}) {
        console.log('Postponing detail item:', { pengadaanId, payload });
        return makeRequest(buildUrl(`/pengadaan-barang/${pengadaanId}/detail/postpone`), 'post', payload);
    },

    async transferDetail(pengadaanId, payload = {}) {
        console.log('Transferring detail item:', { pengadaanId, payload });
        return makeRequest(buildUrl(`/pengadaan-barang/${pengadaanId}/detail/transfer`), 'post', payload);
    },

    async transferDetailWithFile(pengadaanId, formData) {
        console.log('Transferring detail item with file:', { pengadaanId });
        const headers = { Accept: 'application/json' };
        const token = getCsrfToken();
        if (token) headers['X-CSRF-TOKEN'] = token;
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

        const userId = localStorage.getItem('user_id') || 28;
        if (userId) formData.append('user_id', userId);

        try {
            const plain = axios.create();
            // ✅ FIX: Gunakan environment variable
            const url = `${PREFIX}/pengadaan-barang/${pengadaanId}/detail/transfer-with-file`;
            return await plain.post(url, formData, {
                headers,
                withCredentials: true
            });
        } catch (error) {
            if (error.response?.status === 419) {
                const plain = axios.create();
                // ✅ FIX: Gunakan environment variable
                const url = `${PREFIX}/pengadaan-barang/${pengadaanId}/detail/transfer-with-file`;
                return await plain.post(url, formData, {
                    headers,
                    withCredentials: true
                });
            }
            throw error;
        }
    },

    async generateTransferJournal(pengadaanId, payload = {}) {
        console.log('Generating transfer journal:', { pengadaanId, payload });

        const journalPayload = {
            pengadaan_id: pengadaanId,
            detail_id: payload.detail_id,
            transfer_nominal: payload.transfer_nominal,
            transfer_coa_id: payload.transfer_coa_id
        };

        console.log('Transfer journal payload:', journalPayload);

        // ✅ FIX: Gunakan environment variable untuk accounting API
        const accountingUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
        return await axios.post(`${accountingUrl}/pengadaan-barang/${pengadaanId}/detail/generate-transfer-journal`, journalPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        });
    },

    // =====================================================
    // EXPORT METHODS
    // =====================================================
    exportDetailPdf(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/pdf' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl(`/pengadaan-barang/detail/pdf/${id}`), {
            headers,
            withCredentials: false,
            responseType: 'blob'
        });
    },

    exportDetailExcel(id) {
        const plain = axios.create();
        const headers = { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
        if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
        return plain.get(buildUrl(`/pengadaan-barang/detail/excel/${id}`), {
            headers,
            withCredentials: false,
            responseType: 'blob'
        });
    },

    exportPdf(id) {
        return this.exportDetailPdf(id);
    },
    exportExcel(id) {
        return this.exportDetailExcel(id);
    }
};
