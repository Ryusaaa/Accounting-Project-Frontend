<template>
    <div class="min-h-screen bg-gray-50 p-4 md:p-6">
        <div class="max-w-4xl mx-auto">
            <!-- Header Section -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 mb-1">Detail Pengguna</h1>
                        <p class="text-gray-600">Informasi lengkap pengguna sistem</p>
                    </div>
                    <div v-if="user" class="flex items-center gap-2">
                        <Tag :value="user.status || '-'" :severity="statusSeverity" class="text-sm font-medium" />
                    </div>
                </div>
            </div>

            <!-- Error Message -->
            <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center">
                <svg class="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                        fill-rule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clip-rule="evenodd"
                    />
                </svg>
                {{ errorMessage }}
            </div>

            <div v-if="user" class="space-y-6">
                <!-- User Information Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Pengguna</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Lengkap</label>
                            <div class="text-gray-900 font-medium bg-primary-50 p-4 rounded-md border border-primary-200">
                                {{ user.name || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Email</label>
                            <div class="text-gray-900 bg-gray-50 p-4 rounded-md border">
                                <a v-if="user.email" :href="`mailto:${user.email}`" class="text-blue-600 hover:text-blue-700 flex items-center">
                                    <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                                    </svg>
                                    {{ user.email }}
                                </a>
                                <span v-else>-</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Access & Status Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Akses & Status</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Grup Pengguna</label>
                            <div class="text-gray-900 bg-gray-50 p-4 rounded-md border border-l-4 border-l-blue-500">
                                {{ displayUserGroup }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Status Akun</label>
                            <div class="bg-gray-50 p-4 rounded-md border flex items-center">
                                <Tag :value="user.status || '-'" :severity="statusSeverity" class="text-sm font-medium" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Additional Information Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Tambahan</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Dibuat Pada</label>
                            <div class="text-gray-900 bg-gray-50 p-4 rounded-md border flex items-center">
                                <svg class="w-5 h-5 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {{ formatDate(user.created_at) }}
                            </div>
                        </div>

                        <div class="space-y-2" v-if="user.updated_at">
                            <label class="text-sm font-medium text-gray-600">Terakhir Diperbarui</label>
                            <div class="text-gray-900 bg-gray-50 p-4 rounded-md border flex items-center">
                                <svg class="w-5 h-5 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                {{ formatDate(user.updated_at) }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="goBack" />

                        <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-pencil" label="Edit" @click="goToEdit" />
                            <Button type="button" icon="pi pi-file" label="File" class="p-button-outlined" @click="downloadUserFile" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loading State -->
            <div v-else-if="!errorMessage" class="flex items-center justify-center py-20">
                <div class="text-center">
                    <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                    <p class="text-gray-600">Memuat data pengguna...</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import UserService from '@/service/UserService';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const user = ref(null);
const errorMessage = ref('');

const fetchUser = async () => {
    try {
        const userId = route.params.id;
        const response = await UserService.getUser(userId);
        const payload = response.data?.data ?? response.data ?? null;
        user.value = payload;
    } catch (error) {
        console.error('Gagal mengambil data pengguna:', error);
        errorMessage.value = 'Gagal memuat data pengguna';
    }
};

const displayUserGroup = computed(() => {
    if (!user.value) return '-';
    const ug = user.value.user_group;
    if (!ug) return '-';
    if (typeof ug === 'object') {
        return ug.name || ug.title || ug.label || ug.group_name || JSON.stringify(ug);
    }
    return String(ug);
});

const statusSeverity = computed(() => {
    const s = String(user.value?.status || '').toLowerCase();
    if (s.includes('active') || s.includes('aktif')) return 'success';
    if (s.includes('inactive') || s.includes('non')) return 'warning';
    if (s.includes('suspended') || s.includes('block') || s.includes('banned')) return 'danger';
    return 'info';
});

const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const goBack = () => {
    // Router names use underscores in this project
    router.push({ name: 'user_list' });
};

const goToEdit = () => {
    // Navigate to the edit route which is named 'user_edit' and expects :id
    if (!user.value || !user.value.id) return;
    router.push({ name: 'user_edit', params: { id: user.value.id } });
};

const downloadUserFile = () => {
    if (!user.value) return;
    // Create a JSON blob and trigger download
    const dataStr = JSON.stringify(user.value, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (user.value.name || 'user')
        .toString()
        .replace(/[^a-z0-9-_]/gi, '_')
        .toLowerCase();
    a.download = `${safeName}-${user.value.id || 'data'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

onMounted(() => {
    fetchUser();
});
</script>

<style scoped>
/* Minimal animations */
.transition-colors {
    transition:
        background-color 0.15s ease-in-out,
        color 0.15s ease-in-out;
}

/* Focus states for accessibility */
button:focus,
.btn:focus {
    outline: 2px solid var(--color-primary, #3b82f6);
    outline-offset: 2px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
    .grid > div {
        font-size: 0.875rem;
    }
}

@media (max-width: 640px) {
    .p-6 {
        padding: 1rem;
    }

    .text-2xl {
        font-size: 1.25rem;
    }
}

/* Print optimization */
@media print {
    .bg-gray-50 {
        background: white !important;
    }

    .shadow-sm {
        box-shadow: none !important;
        border: 1px solid #e5e7eb !important;
    }

    /* Hide action buttons when printing */
    .bg-white.rounded-lg.shadow-sm.border.border-gray-200.p-6:last-child {
        display: none !important;
    }
}

/* Clean hover effects */
.hover\:text-blue-700:hover {
    color: #1d4ed8;
}

/* Subtle loading animation */
@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* Improve button spacing on mobile */
@media (max-width: 640px) {
    .flex.gap-3 {
        flex-direction: column;
        gap: 0.75rem;
    }

    .flex.gap-3 button {
        width: 100%;
        justify-content: center;
    }
}
</style>
