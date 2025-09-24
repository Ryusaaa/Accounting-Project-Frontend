import axios from '@/axios';

export default class ManajemenKontrakService {
    async getKontrakList() {
        const response = await axios.get('/kontrak');
        return response.data;
    }

    async getKontrakById(id) {
        const response = await axios.get(`/kontrak/${id}`);
        return response.data;
    }

    async createKontrak(formData) {
        const response = await axios.post('/kontrak', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    }

    async updateKontrak(id, formData) {
        formData.append('_method', 'PUT');
        const response = await axios.post(`/kontrak/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    }

    async deleteKontrak(id) {
        const response = await axios.delete(`/kontrak/${id}`);
        return response.data;
    }

    async downloadKontrak(id) {
        const response = await axios.get(`/kontrak/${id}/download-file`, {
            responseType: 'blob'
        });
        return response.data;
    }

    async previewKontrak(id) {
        const response = await axios.get(`/kontrak/${id}/view-file`);
        return response.data;
    }
}
