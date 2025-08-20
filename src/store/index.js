import { createStore } from 'vuex';
import createPersistedState from 'vuex-persistedstate';
import apiClient from '@/axios';

export default createStore({
    plugins: [createPersistedState()],
    state: {
        token: null,
        user: null,
        permissions: []
    },
    mutations: {
        setToken(state, token) {
            state.token = token;
        },
        setUser(state, user) {
            state.user = user;
            state.permissions = user.permissions || [];
        },
        clearAuth(state) {
            state.token = null;
            state.user = null;
            state.permissions = [];
        }
    },
    actions: {
        login({ commit }, { token, user }) {
            commit('setToken', token);
            commit('setUser', user);
        },
        logout({ commit }) {
            commit('clearAuth');
        },
        async validateToken({ commit }) {
            try {
                const response = await apiClient.get('/validateToken');
                // Jika backend mengembalikan data user valid
                if (response.data && response.data.data) {
                    commit('setUser', response.data.data);
                    return true;
                } else {
                    commit('clearAuth');
                    return false;
                }
            } catch (error) {
                commit('clearAuth');
                return false;
            }
        }
    },
    getters: {
        isAuthenticated: (state) => !!state.token,
        getUser: (state) => state.user,
        hasPermission: (state) => (permission) => state.permissions.includes(permission)
    }
});