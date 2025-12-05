import apiClient from '@/axios';

export default class JenisArsipService {
    async getJenisArsips(params = {}) {
        try {
            const response = await apiClient.get('/jenis-arsip', { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching jenis arsip:', error);
            throw error;
        }
    }

    async getJenisArsipById(id) {
        try {
            const response = await apiClient.get(`/jenis-arsip/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching jenis arsip by id:', error);
            throw error;
        }
    }

    async createJenisArsip(data) {
        try {
            const response = await apiClient.post('/jenis-arsip', data);
            return response.data;
        } catch (error) {
            console.error('Error creating jenis arsip:', error);
            throw error;
        }
    }

    async updateJenisArsip(id, data) {
        try {
            const response = await apiClient.put(`/jenis-arsip/${id}`, data);
            return response.data;
        } catch (error) {
            console.error('Error updating jenis arsip:', error);
            throw error;
        }
    }

    async deleteJenisArsip(id) {
        try {
            const response = await apiClient.delete(`/jenis-arsip/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting jenis arsip:', error);
            throw error;
        }
    }

    async activateJenisArsip(id) {
        try {
            const response = await apiClient.patch(`/jenis-arsip/${id}/activate`);
            return response.data;
        } catch (error) {
            console.error('Error activating jenis arsip:', error);
            throw error;
        }
    }

    async deactivateJenisArsip(id) {
        try {
            const response = await apiClient.patch(`/jenis-arsip/${id}/deactivate`);
            return response.data;
        } catch (error) {
            console.error('Error deactivating jenis arsip:', error);
            throw error;
        }
    }
}