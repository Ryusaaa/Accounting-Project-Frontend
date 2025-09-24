import apiClient from '@/axios';

export default class JenisKontrakService {
    async getJenisKontraks(params) {
        try {
            const response = await apiClient.get('/jenis-kontrak', {
                params: {
                    search: params.search,
                    page: params.page,
                    rows: params.rows,
                    sortBy: params.sortBy,
                    sortDesc: params.sortDesc
                }
            });
            // Handle response that comes as an array directly
            if (Array.isArray(response.data)) {
                return {
                    data: response.data,
                    total: response.data.length
                };
            }
            // Handle paginated response
            return {
                data: response.data.data || [],
                total: response.data.total || 0
            };
        } catch (error) {
            console.error('Error fetching jenis kontrak:', error);
            throw error;
        }
    }

    async getJenisKontrakById(id) {
        const response = await apiClient.get(`/jenis-kontrak/${id}`);
        return response.data;
    }
}
