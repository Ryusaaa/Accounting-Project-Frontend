<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header -->
            <header class="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div class="flex items-center justify-between">
                    <div>
                        <div class="font-semibold text-2xl text-gray-800 dark:text-gray-200 mb-1">Detail Kontrak</div>
                        <div class="text-sm text-gray-500">Informasi lengkap kontrak</div>
                    </div>
                    <Button label="Kembali" icon="pi pi-arrow-left" @click="goBack" severity="secondary" outlined />
                </div>
            </header>

            <!-- Loading State -->
            <div v-if="loading" class="flex justify-center items-center py-12">
                <i class="pi pi-spinner pi-spin text-4xl text-blue-600"></i>
                <div class="ml-3 text-gray-600 text-lg">Memuat data...</div>
            </div>

            <!-- Content -->
            <div v-else-if="contract" class="space-y-6">
                <!-- Info Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        <i class="pi pi-info-circle mr-2"></i>Informasi Kontrak
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-4">
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">No Kontrak</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ contract.no_kontrak || '-' }}</div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Jenis Kontrak</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    <Tag :value="contract.jenis_kontrak?.nama || '-'" severity="info" class="text-sm" />
                                </div>
                            </div>
                        </div>
                        <div class="space-y-4">
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Tanggal Awal Kontrak</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    <i class="pi pi-calendar mr-2 text-green-600"></i>{{ formatDate(contract.tgl_awal) }}
                                </div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Tanggal Akhir Kontrak</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    <i class="pi pi-calendar mr-2 text-red-600"></i>{{ formatDate(contract.tgl_akhir) }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Status Badge -->
                    <div class="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-2">Status Kontrak</label>
                        <Tag :value="getContractStatus()" :severity="getStatusSeverity()" class="text-base px-4 py-2" />
                    </div>
                </div>

                <!-- File Preview Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <div class="flex items-center justify-between mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200">
                            <i class="pi pi-file mr-2"></i>File Kontrak
                        </h3>
                        <div class="flex gap-2">
                            <Button icon="pi pi-external-link" label="Buka di Tab Baru" outlined severity="info" @click="openInNewTab" :disabled="!contract.file_kontrak" />
                            <Button icon="pi pi-download" label="Download" severity="success" @click="downloadFile" :disabled="!contract.file_kontrak" />
                        </div>
                    </div>

                    <div v-if="contract.file_kontrak">
                        <!-- File Info -->
                        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 mb-4">
                            <div class="flex items-center gap-3">
                                <i :class="getFileIcon()" class="text-3xl"></i>
                                <div>
                                    <div class="font-medium text-gray-900 dark:text-gray-100">{{ getFileName() }}</div>
                                    <div class="text-sm text-gray-500">{{ getFileExtension().toUpperCase() }} File</div>
                                </div>
                            </div>
                        </div>

                        <!-- Preview -->
                        <div v-if="previewType && previewUrl" class="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                            <div class="mb-3 font-medium text-gray-700 dark:text-gray-300">Preview:</div>
                            
                            <!-- PDF Preview -->
                            <div v-if="previewType === 'pdf'">
                                <object :data="previewUrl" type="application/pdf" width="100%" height="600" class="border rounded">
                                    <div class="text-center p-8">
                                        <i class="pi pi-file-pdf text-6xl text-red-600 mb-4"></i>
                                        <p class="text-lg mb-4">PDF tidak dapat ditampilkan di browser ini</p>
                                        <Button label="Download untuk Lihat" icon="pi pi-download" @click="downloadFile" />
                                    </div>
                                </object>
                            </div>

                            <!-- Image Preview -->
                            <div v-else-if="previewType === 'image'" class="flex justify-center">
                                <img :src="previewUrl" alt="Preview Kontrak" class="rounded-lg border max-w-full" style="max-height: 600px; object-fit: contain" />
                            </div>
                        </div>
                    </div>

                    <div v-else class="text-center py-8 text-gray-500">
                        <i class="pi pi-file text-4xl mb-3"></i>
                        <p>Tidak ada file kontrak</p>
                    </div>
                </div>
            </div>

            <!-- Error State -->
            <div v-else class="text-center py-12">
                <i class="pi pi-exclamation-triangle text-4xl text-red-500 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Data Tidak Ditemukan</h3>
                <p class="text-gray-500 mb-4">Kontrak yang Anda cari tidak ditemukan</p>
                <Button label="Kembali ke List" icon="pi pi-arrow-left" @click="goBack" severity="secondary" />
            </div>
        </div>
    </div>
</template>

<script setup>
import ManajemenKontrakService from '@/service/ManajemenKontrakService';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const kontrakService = new ManajemenKontrakService();

const contract = ref(null);
const loading = ref(false);
const previewUrl = ref(null);
const previewType = ref(null);

const loadContract = async () => {
    try {
        loading.value = true;
        const data = await kontrakService.getKontrakById(route.params.id);
        contract.value = data;

        // Load preview if file exists
        if (data.file_kontrak) {
            // Construct full URL for preview
            const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
            previewUrl.value = `${baseUrl.replace('/api', '')}/storage/${data.file_kontrak}`;

            const fileExt = data.file_kontrak.toLowerCase();
            if (fileExt.endsWith('.pdf')) {
                previewType.value = 'pdf';
            } else if (fileExt.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
                previewType.value = 'image';
            }
        }
    } catch (error) {
        console.error('Error loading contract:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data kontrak',
            life: 3000
        });
        contract.value = null;
    } finally {
        loading.value = false;
    }
};

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const getContractStatus = () => {
    if (!contract.value || !contract.value.tgl_awal || !contract.value.tgl_akhir) return 'Draft';

    const now = new Date();
    const startDate = new Date(contract.value.tgl_awal);
    const endDate = new Date(contract.value.tgl_akhir);

    if (now < startDate) return 'Belum Mulai';
    if (now >= startDate && now <= endDate) return 'Aktif';
    if (now > endDate) return 'Berakhir';

    return 'Draft';
};

const getStatusSeverity = () => {
    const status = getContractStatus();
    switch (status) {
        case 'Aktif':
            return 'success';
        case 'Belum Mulai':
            return 'info';
        case 'Berakhir':
            return 'danger';
        default:
            return 'secondary';
    }
};

const getFileName = () => {
    if (!contract.value?.file_kontrak) return '';
    return contract.value.file_kontrak.split('/').pop();
};

const getFileExtension = () => {
    const fileName = getFileName();
    return fileName.split('.').pop() || '';
};

const getFileIcon = () => {
    const ext = getFileExtension().toLowerCase();
    if (ext === 'pdf') return 'pi pi-file-pdf text-red-600';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return 'pi pi-image text-blue-600';
    if (['doc', 'docx'].includes(ext)) return 'pi pi-file-word text-blue-600';
    return 'pi pi-file text-gray-600';
};

const downloadFile = async () => {
    try {
        const blob = await kontrakService.downloadKontrak(contract.value.id);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = getFileName() || 'kontrak-document';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'File kontrak berhasil diunduh',
            life: 3000
        });
    } catch (error) {
        console.error('Error downloading file:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengunduh file kontrak',
            life: 3000
        });
    }
};

const openInNewTab = async () => {
    try {
        const response = await kontrakService.previewKontrak(contract.value.id);
        if (response && response.url) {
            window.open(response.url, '_blank');
        } else {
            throw new Error('URL file tidak ditemukan');
        }
    } catch (error) {
        console.error('Error opening file:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal membuka file kontrak',
            life: 3000
        });
    }
};

const editContract = () => {
    router.push({ name: 'manajemen-kontrak_edit', params: { id: contract.value.id } });
};

const goBack = () => {
    router.push({ name: 'manajemen-kontrak_list' });
};

onMounted(() => {
    loadContract();
});
</script>

<style scoped>
.card {
    background: var(--surface-card);
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>