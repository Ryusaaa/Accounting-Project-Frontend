import apiClient from '@/axios';

export const PengadaanService = {
    list(params = {}) {
        return apiClient.get('/pengadaan', { params });
    },

    get(id) {
        return apiClient.get(`/pengadaan/${id}`);
    },

    approve(id, payload = {}) {
        return apiClient.post(`/pengadaan/${id}/approve`, payload);
    },

    reject(id, payload = {}) {
        return apiClient.post(`/pengadaan/${id}/reject`, payload);
    }
};
