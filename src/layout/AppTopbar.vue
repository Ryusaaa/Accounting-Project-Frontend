<script setup>
import { useLayout } from '@/layout/composables/layout';
// import AppConfigurator from './AppConfigurator.vue';
// import AppUserMenu from './AppUserMenu.vue';
import { ref } from 'vue';
import { Popover } from 'primevue';
import { useStore } from 'vuex';
import apiClient from '@/axios';
import { useRouter } from 'vue-router';

const { toggleMenu, toggleDarkMode, isDarkTheme } = useLayout();

const router = useRouter();

const store = useStore();

const user = store.getters.getUser;

const userMenu = ref();

const toggleUserMenu = (event) => {
    userMenu.value.toggle(event);
};

const logout = async () => {
    try {
        await apiClient.get('/logout');
        store.dispatch('logout');
        router.push({ name: 'login' });
    } catch (error) {
        store.dispatch('logout');
        router.push({ name: 'login' });
        console.error(error);
    }
};
</script>

<template>
    <div class="layout-topbar">
        <div class="layout-topbar-logo-container">
            <button class="layout-menu-button layout-topbar-action" @click="toggleMenu">
                <i class="pi pi-bars"></i>
            </button>
            <router-link to="/" class="layout-topbar-logo">
                <img src="./../assets/images/logo-central.png" alt="Logo" />

                <span>Central Texindo</span>
            </router-link>
        </div>

        <div class="layout-topbar-actions">
            <div class="layout-config-menu">
                <button type="button" class="layout-topbar-action" @click="toggleDarkMode">
                    <i :class="['pi', { 'pi-moon': isDarkTheme, 'pi-sun': !isDarkTheme }]"></i>
                </button>
                <!-- <div class="relative">
                    <button
                        v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden', leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }"
                        type="button"
                        class="layout-topbar-action layout-topbar-action-highlight"
                    >
                        <i class="pi pi-palette"></i>
                    </button>
                    <AppConfigurator />
                </div> -->
            </div>

            <!-- <button
                class="layout-topbar-menu-button layout-topbar-action"
                v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden', leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }"
            >
                <i class="pi pi-ellipsis-v"></i>
            </button> -->

            <div class="layout-topbar-menu hidden lg:block">
                <div class="layout-topbar-menu-content">
                    <!-- <button type="button" class="layout-topbar-action">
                        <i class="pi pi-calendar"></i>
                        <span>Calendar</span>
                    </button>
                    <button type="button" class="layout-topbar-action">
                        <i class="pi pi-inbox"></i>
                        <span>Messages</span>
                    </button> -->
                    <!-- <button
                        v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden', leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }"
                        type="button"
                        class="layout-topbar-action"
                    >
                        <i class="pi pi-user"></i>
                        <span>Profile</span>
                        <AppUserMenu />
                    </button> -->
                    <div class="relative">
                        <button @click="toggleUserMenu" type="button" class="layout-topbar-action">
                            <i class="pi pi-user"></i>
                            <span>Profile</span>
                        </button>
                        <Popover ref="userMenu">
                            <div class="flex flex-col gap-4">
                                <div>
                                    <span class="font-medium block mb-2">{{ user.name }}</span>
                                    <ul class="list-none p-0 m-0 flex flex-col">
                                        <li class="flex gap-2 px-2 pe-10 py-3 hover:bg-emphasis cursor-pointer rounded-border">
                                            <i class="pi pi-user"></i>
                                            Profile
                                        </li>
                                        <li class="flex gap-2 px-2 pe-10 py-3 hover:bg-emphasis cursor-pointer rounded-border" @click="logout">
                                            <i class="pi pi-sign-out"></i>
                                            Logout
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </Popover>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
