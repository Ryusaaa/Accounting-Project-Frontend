<script setup>
import apiClient from '@/axios';
import { useLayout } from '@/layout/composables/layout';
import { Popover } from 'primevue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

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
        console.error('Logout error:', error);
    }
};
</script>

<template>
    <div class="flex items-center justify-between px-4 py-3 bg-white dark:bg-[#0f162b] shadow-sm min-h-16 fixed top-0 left-0 right-0 z-50">
        <!-- Left Section: Menu Button & Logo -->
        <div class="flex items-center gap-3">
            <button
                class="flex items-center justify-center w-10 h-10 rounded-lg text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600 md:border-0"
                @click="toggleMenu"
                aria-label="Toggle Menu"
            >
                <i class="pi pi-bars text-lg"></i>
            </button>

            <router-link to="/" class="flex items-center gap-3 text-gray-900 dark:text-white hover:opacity-80 transition-opacity">
                <img src="./../assets/images/logo-diantara-crop.png" alt="DIANTARA Inter Media Logo" class="h-8 w-auto" />
                <span class="font-semibold text-lg hidden sm:block">DiAntara Accounting</span>
            </router-link>
        </div>

        <!-- Right Section: Actions -->
        <div class="flex items-center gap-2">
            <!-- Theme Toggle -->
            <button
                type="button"
                class="flex items-center justify-center w-10 h-10 rounded-lg text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                @click="toggleDarkMode"
                :aria-label="isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            >
                <i :class="['pi text-lg', isDarkTheme ? 'pi-sun' : 'pi-moon']"></i>
            </button>

            <!-- User Profile Menu -->
            <div class="relative">
                <button
                    @click="toggleUserMenu"
                    type="button"
                    class="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 dark:text-gray-200 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                    aria-label="User Profile Menu"
                >
                    <i class="pi pi-user text-lg"></i>
                    <span class="hidden md:block text-sm font-medium max-w-32 truncate">{{ user?.name || 'Profile' }}</span>
                    <i class="pi pi-chevron-down text-xs transition-transform duration-200" :class="{ 'rotate-180': userMenu?.visible }"></i>
                </button>

                <Popover ref="userMenu">
                    <div class="min-w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                        <!-- User Info Header -->
                        <div class="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-t-lg">
                            <div class="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 text-white">
                                <i class="pi pi-user"></i>
                            </div>
                            <div class="flex flex-col">
                                <span class="font-semibold text-gray-900 dark:text-white text-sm">{{ user?.name || 'User' }}</span>
                                <span class="text-xs text-gray-600 dark:text-gray-400">{{ user?.email || '' }}</span>
                            </div>
                        </div>

                        <!-- Menu Items -->
                        <div class="h-px bg-gray-200 dark:bg-gray-600"></div>
                        <ul class="p-2 space-y-1">
                            <li>
                                <router-link to="/profile" class="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 dark:text-gray-200 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 text-sm">
                                    <i class="pi pi-user text-sm"></i>
                                    <span>My Profile</span>
                                </router-link>
                            </li>
                            <li>
                                <router-link to="/settings" class="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 dark:text-gray-200 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 text-sm">
                                    <i class="pi pi-cog text-sm"></i>
                                    <span>Settings</span>
                                </router-link>
                            </li>
                            <li>
                                <button
                                    @click="logout"
                                    class="flex items-center gap-3 px-3 py-2 rounded-md text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 w-full text-left text-sm"
                                >
                                    <i class="pi pi-sign-out text-sm"></i>
                                    <span>Logout</span>
                                </button>
                            </li>
                        </ul>
                    </div>
                </Popover>
            </div>
        </div>
    </div>
</template>
