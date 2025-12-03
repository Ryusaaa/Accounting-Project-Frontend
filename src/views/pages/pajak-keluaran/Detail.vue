<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header -->
            <header class="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div class="flex items-center justify-between">
                    <div>
                        <div class="font-semibold text-2xl text-gray-800 dark:text-gray-200 mb-1">Detail Pajak Keluaran</div>
                        <div class="text-sm text-gray-500">Informasi lengkap pajak keluaran</div>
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
            <div v-else-if="pajakKeluaran" class="space-y-6">
                <!-- Info Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        <i class="pi pi-info-circle mr-2"></i>Informasi Pajak Keluaran
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-4">
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Tanggal</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ formatDate(pajakKeluaran.tanggal) }}</div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">No Invoice</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ pajakKeluaran.no_invoice || '-' }}</div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">No Faktur Pajak</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ pajakKeluaran.no_faktur_pajak || '-' }}</div>
                            </div>
                        </div>
                        <div class="space-y-4">
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">Nama Klien</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ pajakKeluaran.nama_klien || '-' }}</div>
                            </div>
                            <div>
                                <label class="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-1">NPWP Klien</label>
                                <div class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ pajakKeluaran.npwp_klien || '-' }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Financial Summary -->
                    <div class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div class="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                                <label class="text-sm font-medium text-blue-600 dark:text-blue-300 block mb-2">DPP</label>
                                <div class="text-2xl font-bold text-blue-700 dark:text-blue-200">{{ formatCurrency(pajakKeluaran.dpp) }}</div>
                            </div>
                            <div class="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
                                <label class="text-sm font-medium text-green-600 dark:text-green-300 block mb-2">PPN (11%)</label>
                                <div class="text-2xl font-bold text-green-700 dark:text-green-200">{{ formatCurrency(pajakKeluaran.ppn) }}</div>
                            </div>
                            <div class="bg-purple-50 dark:bg-purple-900 p-4 rounded-lg">
                                <label class="text-sm font-medium text-purple-600 dark:text-purple-300 block mb-2">Total</label>
                                <div class="text-2xl font-bold text-purple-700 dark:text-purple-200">{{ formatCurrency(pajakKeluaran.total) }}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- File Preview Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <div class="flex items-center justify-between mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200">
                            <i class="pi pi-file-pdf mr-2"></i>Dokumen Pajak
                        </h3>
                        <div class="flex gap-2">
                            <Button icon="pi pi-external-link" label="Buka di Tab Baru" outlined severity="info" @click="openInNewTab" :disabled="!pajakKeluaran.dokumen_pajak" />
                            <Button icon="pi pi-download" label="Download" severity="success" @click="downloadFile" :disabled="!pajakKeluaran.dokumen_pajak" />
                        </div>
                    </div>

                    <div v-if="pajakKeluaran.dokumen_pajak">
                        <!-- File Info -->
                        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 mb-4">
                            <div class="flex items-center gap-3">
                                <i class="pi pi-file-pdf text-3xl text-red-600"></i>
                                <div>
                                    <div class="font-medium text-gray-900 dark:text-gray-100">{{ getFileName() }}</div>
                                    <div class="text-sm text-gray-500">PDF File</div>
                                </div>
                            </div>
                        </div>

                        <!-- Preview -->
                        <div v-if="previewUrl" class="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                            <div class="mb-3 font-medium text-gray-700 dark:text-gray-300">Preview:</div>
                            
                            <object :data="previewUrl" type="application/pdf" width="100%" height="600" class="border rounded">
                                <div class="text-center p-8">
                                    <i class="pi pi-file-pdf text-6xl text-red-600 mb-4"></i>
                                    <p class="text-lg mb-4">PDF tidak dapat ditampilkan di browser ini</p>
                                    <Button label="Download untuk Lihat" icon="pi pi-download" @click="downloadFile" />
                                </div>
                            </object>
                        </div>
                    </div>

                    <div v-else class="text-center py-8 text-gray-500">
                        <i class="pi pi-file text-4xl mb-3"></i>
                        <p>Tidak ada dokumen pajak</p>
                    </div>
                </div>
            </div>

            <!-- Error State -->
            <div v-else class="text-center py-12">
                <i class="pi pi-exclamation-triangle text-4xl text-red-500 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Data Tidak Ditemukan</h3>
                <p class="text-gray-500 mb-4">Pajak Keluaran yang Anda cari tidak ditemukan</p>
                <Button label="Kembali ke List" icon="pi pi-arrow-left" @click="goBack" severity="secondary" />
            </div>
        </div>
    </div>
</template>

<script setup>
import PajakKeluaranService from '@/service/PajakKeluaranService';
import Button from 'primevue/button';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const pajakKeluaranService = new PajakKeluaranService();

const pajakKeluaran = ref(null);
const loading = ref(false);
const previewUrl = ref(null);

const loadPajakKeluaran = async () => {
    try {
        loading.value = true;
        const data = await pajakKeluaranService.getPajakKeluaranById(route.params.id);
        pajakKeluaran.value = data;

        // Load preview if file exists
        if (data.dokumen_pajak) {
            const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
            previewUrl.value = `${baseUrl.replace('/api', '')}/storage/${data.dokumen_pajak}`;
        }
    } catch (error) {
        console.error('Error loading pajak keluaran:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data pajak keluaran',
            life: 3000
        });
        pajakKeluaran.value = null;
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

const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value || 0);
};

const getFileName = () => {
    if (!pajakKeluaran.value?.dokumen_pajak) return '';
    return pajakKeluaran.value.dokumen_pajak.split('/').pop();
};

const downloadFile = async () => {
    try {
        const blob = await pajakKeluaranService.downloadDokumen(pajakKeluaran.value.id);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = getFileName() || 'dokumen-pajak.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Dokumen pajak berhasil diunduh',
            life: 3000
        });
    } catch (error) {
        console.error('Error downloading file:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengunduh dokumen pajak',
            life: 3000
        });
    }
};

const openInNewTab = async () => {
    try {
        const response = await pajakKeluaranService.previewDokumen(pajakKeluaran.value.id);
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
            detail: 'Gagal membuka dokumen pajak',
            life: 3000
        });
    }
};

const goBack = () => {
    router.push({ name: 'pajak-keluaran_list' });
};

onMounted(() => {
    loadPajakKeluaran();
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