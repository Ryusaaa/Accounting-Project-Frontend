import apiClient from '@/axios';

export default class ManajemenDokumenService {
    async getDokumenList() {
        try {
            console.log('Fetching dokumen list...');
            const response = await apiClient.get('/dokumen');
            console.log('Dokumen list response:', response);
            console.log('Dokumen list data:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching dokumen list:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }

    async getDokumenById(id) {
        try {
            console.log('Fetching dokumen by id:', id);
            const response = await apiClient.get(`/dokumen/${id}`);
            console.log('Dokumen detail response:', response);
            console.log('Dokumen detail data:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching dokumen by id:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }

    async createDokumen(formData) {
        try {
            console.log('Creating dokumen with data:', formData);
            const response = await apiClient.post('/dokumen', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            console.log('Create dokumen response:', response);
            return response.data;
        } catch (error) {
            console.error('Error creating dokumen:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }

    async updateDokumen(id, formData) {
        try {
            console.log('Updating dokumen id:', id);
            console.log('Update data:', formData);
            const response = await apiClient.post(`/dokumen/${id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            console.log('Update dokumen response:', response);
            return response.data;
        } catch (error) {
            console.error('Error updating dokumen:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }

    async deleteDokumen(id) {
        try {
            console.log('Deleting dokumen id:', id);
            const response = await apiClient.delete(`/dokumen/${id}`);
            console.log('Delete dokumen response:', response);
            return response.data;
        } catch (error) {
            console.error('Error deleting dokumen:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }

    async downloadDokumen(id) {
        try {
            console.log('Downloading dokumen id:', id);
            const response = await apiClient.get(`/dokumen/${id}/download`, {
                responseType: 'blob'
            });
            console.log('Download response:', response);
            return response.data;
        } catch (error) {
            console.error('Error downloading dokumen:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }

    async previewDokumen(id) {
        try {
            console.log('Previewing dokumen id:', id);
            const response = await apiClient.get(`/dokumen/${id}/view`);
            console.log('Preview response:', response);
            return response.data;
        } catch (error) {
            console.error('Error previewing dokumen:', error);
            console.error('Error response:', error.response);
            throw error;
        }
    }
}