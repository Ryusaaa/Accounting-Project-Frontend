import apiClient from '@/axios';

export default class PajakKeluaranService {
    async getPajakKeluaranList(params = {}) {
        const response = await apiClient.get('/pajak-keluaran', { params });
        return response.data;
    }

    async getPajakKeluaranById(id) {
        const response = await apiClient.get(`/pajak-keluaran/${id}`);
        return response.data;
    }

    async createPajakKeluaran(data) {
        const response = await apiClient.post('/pajak-keluaran', data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    }

    async updatePajakKeluaran(id, data) {
        const response = await apiClient.post(`/pajak-keluaran/${id}`, data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    }

    async deletePajakKeluaran(id) {
        const response = await apiClient.delete(`/pajak-keluaran/${id}`);
        return response.data;
    }

    async downloadDokumen(id) {
        const response = await apiClient.get(`/pajak-keluaran/${id}/download-dokumen`, {
            responseType: 'blob'
        });
        return response.data;
    }

    async previewDokumen(id) {
        const response = await apiClient.get(`/pajak-keluaran/${id}/preview-dokumen`);
        return response.data;
    }

    async getPaidInvoices(params = {}) {
        const response = await apiClient.get('/pajak-keluaran/paid-invoices', { params });
        return response.data;
    }

    async exportExcel(month, year) {
        const response = await apiClient.get('/pajak-keluaran/export-excel', {
            params: { month, year },
            responseType: 'blob'
        });
        return response.data;
    }
}