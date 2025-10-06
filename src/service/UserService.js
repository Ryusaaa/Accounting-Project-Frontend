import axios from '@/axios';

const UserService = {
    getUsers(params) {
        return axios.get('/users', { params });
    },

    getUser(id) {
        return axios.get(`/users/${id}`);
    },

    createUser(data) {
        return axios.post('/users', data);
    },

    updateUser(id, data) {
        return axios.put(`/users/${id}`, data);
    },

    deleteUser(id) {
        return axios.delete(`/users/${id}`);
    }
};

export default UserService;
