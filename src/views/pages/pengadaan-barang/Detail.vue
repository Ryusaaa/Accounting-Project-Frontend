<template>
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
        <div class="max-w-6xl mx-auto">
            <!-- Header -->
            <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white mb-1">Detail Pengadaan Barang</h1>
                        <p class="text-gray-600 dark:text-gray-300">Informasi lengkap pengadaan barang</p>
                    </div>
                    <Tag :value="String(data?.status || 'DRAFT').toUpperCase()" :severity="getStatusSeverity(data?.status)" />
                </div>
            </div>

            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-200 p-4 rounded-lg mb-6 flex items-center">
                <i class="pi pi-exclamation-circle mr-3"></i>
                {{ errorMessage }}
            </div>

            <div v-else-if="data" class="space-y-6">
                <!-- Basic Info -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h2 class="text-lg font-medium text-gray-900 dark:text-white mb-6 pb-2 border-b border-gray-100 dark:border-gray-700">Informasi Pengadaan</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Nomor Pengadaan Barang</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ data.no_pengadaan || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Tanggal</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ formatDate(data.tanggal) }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Pemohon</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ data.pemohon?.name || data.pemohon || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Departemen</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ data.departemen?.name || data.departemen || '-' }}</div>
                        </div>

                        <div class="space-y-2 col-span-1 md:col-span-2 lg:col-span-3">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Keterangan Tujuan & Sifat Pengadaan</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.keterangan_tujuan || '-' }} <br /><small class="text-gray-500 dark:text-gray-400">Sifat: {{ data.sifat_pengadaan || '-' }}</small>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Detail table -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 dark:bg-gray-800 to-white">
                        <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-100">Detail Pengeluaran Biaya</h2>
                    </div>

                    <div class="overflow-x-auto">
                        <div class="grid grid-cols-12 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 font-semibold text-sm tracking-wide dark:from-green-700 dark:to-green-800">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-2">Kategori</div>
                            <div class="col-span-2">Biaya</div>
                            <div class="col-span-2">Jenis & Deskripsi</div>
                            <div class="col-span-1 text-center">Jumlah</div>
                            <div class="col-span-1 text-center">Satuan</div>
                            <div class="col-span-2 text-right">Total Biaya</div>
                            <div class="col-span-1 text-center">Status</div>
                        </div>

                        <div class="divide-y divide-gray-100 dark:divide-gray-700">
                            <div v-for="(item, idx) in data.details" :key="idx" class="grid grid-cols-12 px-6 py-4 hover:bg-blue-50 dark:hover:bg-gray-700 transition-all duration-200 group">
                                <div class="col-span-1 flex items-center justify-center">{{ idx + 1 }}</div>
                                <div class="col-span-2 flex items-center">{{ item.kategori || '-' }}</div>
                                <div class="col-span-2 flex items-center">{{ item.nama_biaya || '-' }}</div>
                                <div class="col-span-2">
                                    {{ item.jenis }}
                                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ item.deskripsi || '-' }}</div>
                                </div>
                                <div class="col-span-1 flex items-center justify-center">{{ item.jumlah }}</div>
                                <div class="col-span-1 flex items-center justify-center">{{ item.satuan || '-' }}</div>
                                <div class="col-span-2 flex items-center justify-end">{{ formatCurrency(item.total_biaya) }}</div>
                                <div class="col-span-1 flex items-center justify-center">
                                    <Tag :value="String(item.status || (item.validasi ? 'Terverifikasi' : 'Belum')).toUpperCase()" :severity="getStatusSeverity(item.status ?? (item.validasi ? 'Terverifikasi' : 'Belum'))" />
                                </div>
                            </div>
                        </div>

                        <div v-if="!data.details || data.details.length === 0" class="flex flex-col items-center justify-center py-16 px-6">
                            <div class="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                                <svg class="w-8 h-8 text-gray-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                                    />
                                </svg>
                            </div>
                            <p class="text-gray-500 dark:text-gray-300 font-medium">Belum ada detail pengeluaran</p>
                        </div>
                    </div>

                    <!-- Summary -->
                    <div class="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                        <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200 dark:border-gray-700">
                            <span class="text-gray-700 dark:text-gray-300 font-medium">Total Keseluruhan</span>
                            <span class="text-gray-900 dark:text-gray-100 font-semibold text-lg">{{ formatCurrency(data.total || computeTotal()) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-center">
                        <div class="mt-3 sm:mt-0">
                            <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'pengadaan-barang-list' })" />
                        </div>

                        <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-file-excel" label="Export Excel" severity="success" @click="exportExcel(data.id)" :loading="exportLoading" />
                            <Button type="button" icon="pi pi-file-pdf" label="Export PDF" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />
                        </div>
                    </div>
                </div>
            </div>

            <div v-else class="flex items-center justify-center py-20">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-4xl text-primary-500 mb-3"></i>
                    <p class="text-gray-600 dark:text-gray-300">Memuat data pengadaan...</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useLayout } from '@/layout/composables/layout';
import { PengadaanService } from '@/service/PengadaanService';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const toast = useToast();
const id = route.params?.id;
const errorMessage = ref('');
const data = ref(null);
const exportLoading = ref(false);

const { isDarkTheme } = useLayout();
const isDark = computed(() => isDarkTheme.value);

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
};

const getStatusSeverity = (status) => {
    if (status === null || status === undefined) return 'secondary';
    const s = String(status).toLowerCase();
    if (s.includes('paid') || s.includes('approve') || s.includes('approved') || s.includes('disetujui') || s === 'true') return 'success';
    if (s.includes('pending') || s.includes('menunggu') || s.includes('waiting')) return 'warning';
    if (s.includes('reject') || s.includes('rejected') || s.includes('ditolak')) return 'danger';
    if (s.includes('transfer') || s.includes('transferred')) return 'info';
    return 'secondary';
};

const computeTotal = () => {
    if (!data.value || !data.value.details) return 0;
    return data.value.details.reduce((sum, it) => sum + (Number(it.total_biaya) || 0), 0);
};

const loadData = async () => {
    if (!id) return;
    try {
        const response = await PengadaanService.get(id);
        data.value = response.data || response;
    } catch (error) {
        console.error('Error loading pengadaan:', error);
        errorMessage.value = 'Gagal memuat data pengadaan';
    }
};

const exportPDF = async (id) => {
    try {
        exportLoading.value = true;
        const response = await PengadaanService.exportPdf(id);

        const blob = new Blob([response.data || response], { type: 'application/pdf' });
        const fileURL = window.URL.createObjectURL(blob);
        const sanitized = (data.value.no_pengadaan || `pengadaan-${id}`).replace(/[/\\:*?"<>|]/g, '-');
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `pengadaan-${sanitized}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(fileURL);

        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'PDF berhasil di-export', life: 3000 });
    } catch (error) {
        console.error('Error exporting PDF:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengexport PDF', life: 5000 });
    } finally {
        exportLoading.value = false;
    }
};

const exportExcel = async (id) => {
    try {
        exportLoading.value = true;
        const response = await PengadaanService.exportExcel(id);

        const blob = new Blob([response.data || response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const fileURL = window.URL.createObjectURL(blob);
        const sanitized = (data.value.no_pengadaan || `pengadaan-${id}`).replace(/[/\\:*?"<>|]/g, '-');
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `pengadaan-${sanitized}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(fileURL);

        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Excel berhasil di-export', life: 3000 });
    } catch (error) {
        console.error('Error exporting Excel:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengexport Excel', life: 5000 });
    } finally {
        exportLoading.value = false;
    }
};

onMounted(() => {
    loadData();
});
</script>

<style scoped>
/* Reuse small helpers from other detail pages */
.transition-colors {
    transition:
        background-color 0.15s ease-in-out,
        color 0.15s ease-in-out;
}

@media (max-width: 768px) {
    .grid-cols-12 > div {
        font-size: 0.875rem;
        padding: 0.5rem;
    }
}
</style>
