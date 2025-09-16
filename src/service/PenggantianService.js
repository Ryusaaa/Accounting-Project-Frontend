import apiClient from '@/axios';

export const PenggantianService = {
    list(params = {}) {
        return apiClient.get('/penggantian', { params });
    },

    get(id) {
        return apiClient.get(`/penggantian/${id}`);
    },

    approve(id, payload = {}) {
        return apiClient.post(`/penggantian/${id}/approve`, payload);
    },

    reject(id, payload = {}) {
        return apiClient.post(`/penggantian/${id}/reject`, payload);
    }
};
