<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header -->
            <header class="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div class="flex items-center justify-between">
                    <div>
                        <div class="font-semibold text-2xl text-gray-800 dark:text-gray-200 mb-1">Detail Dokumen</div>
                        <div class="text-sm text-gray-500">Informasi lengkap dokumen</div>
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
            <div v-else-if="dokumen" class="space-y-6">
                <!-- Info Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        <i class="pi pi-info-circle mr-2"></i>Informasi Dokumen
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-4">
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">No Dokumen</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ dokumen.no_dokumen || '-' }}</div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Jenis Arsip</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    <Tag :value="dokumen.jenis_arsip?.nama || '-'" severity="info" class="text-sm" />
                                </div>
                            </div>
                        </div>
                        <!-- Commented out date fields -->
                        <!-- <div class="space-y-4">
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Tanggal Upload</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    <i class="pi pi-calendar mr-2 text-blue-600"></i>{{ formatDate(dokumen.created_at) }}
                                </div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Terakhir Diupdate</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    <i class="pi pi-calendar mr-2 text-orange-600"></i>{{ formatDate(dokumen.updated_at) }}
                                </div>
                            </div>
                        </div> -->
                    </div>

                    <!-- Keterangan -->
                    <div class="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-2">Keterangan</label>
                        <div class="text-base text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                            {{ dokumen.keterangan || 'Tidak ada keterangan' }}
                        </div>
                    </div>
                </div>

                <!-- File Preview Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <div class="flex items-center justify-between mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200">
                            <i class="pi pi-file mr-2"></i>File Dokumen
                        </h3>
                        <div class="flex gap-2">
                            <Button icon="pi pi-external-link" label="Buka di Tab Baru" outlined severity="info" @click="openInNewTab" :disabled="!dokumen.file_dokumen" />
                            <Button icon="pi pi-download" label="Download" severity="success" @click="downloadFile" :disabled="!dokumen.file_dokumen" />
                        </div>
                    </div>

                    <div v-if="dokumen.file_dokumen">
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
                                <img :src="previewUrl" alt="Preview Dokumen" class="rounded-lg border max-w-full" style="max-height: 600px; object-fit: contain" />
                            </div>
                        </div>
                    </div>

                    <div v-else class="text-center py-8 text-gray-500">
                        <i class="pi pi-file text-4xl mb-3"></i>
                        <p>Tidak ada file dokumen</p>
                    </div>
                </div>
            </div>

            <!-- Error State -->
            <div v-else class="text-center py-12">
                <i class="pi pi-exclamation-triangle text-4xl text-red-500 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Data Tidak Ditemukan</h3>
                <p class="text-gray-500 mb-4">Dokumen yang Anda cari tidak ditemukan</p>
                <Button label="Kembali ke List" icon="pi pi-arrow-left" @click="goBack" severity="secondary" />
            </div>
        </div>
    </div>
</template>

<script setup>
import ManajemenDokumenService from '@/service/ManajemenDokumenService';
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
const dokumenService = new ManajemenDokumenService();

const dokumen = ref(null);
const loading = ref(false);
const previewUrl = ref(null);
const previewType = ref(null);

const loadDokumen = async () => {
    try {
        loading.value = true;
        const data = await dokumenService.getDokumenById(route.params.id);
        dokumen.value = data;

        // Load preview if file exists
        if (data.file_dokumen) {
            const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
            previewUrl.value = `${baseUrl.replace('/api', '')}/storage/${data.file_dokumen}`;

            const fileExt = data.file_dokumen.toLowerCase();
            if (fileExt.endsWith('.pdf')) {
                previewType.value = 'pdf';
            } else if (fileExt.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
                previewType.value = 'image';
            }
        }
    } catch (error) {
        console.error('Error loading dokumen:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data dokumen',
            life: 3000
        });
        dokumen.value = null;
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

const getFileName = () => {
    if (!dokumen.value?.file_dokumen) return '';
    return dokumen.value.file_dokumen.split('/').pop();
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
        const blob = await dokumenService.downloadDokumen(dokumen.value.id);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = getFileName() || 'dokumen-file';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'File dokumen berhasil diunduh',
            life: 3000
        });
    } catch (error) {
        console.error('Error downloading file:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengunduh file dokumen',
            life: 3000
        });
    }
};

const openInNewTab = async () => {
    try {
        const response = await dokumenService.previewDokumen(dokumen.value.id);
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
            detail: 'Gagal membuka file dokumen',
            life: 3000
        });
    }
};

const goBack = () => {
    router.push({ name: 'manajemen-dokumen_list' });
};

onMounted(() => {
    loadDokumen();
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