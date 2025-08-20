import store from '.';

export const hasPermission = (permission) => {
    return store.getters.hasPermission(permission);
};