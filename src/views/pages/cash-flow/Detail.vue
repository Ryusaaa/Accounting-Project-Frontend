<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const toast = useToast();
const route = useRoute();
const router = useRouter();
const id = route.params?.id;
const loading = ref(false);
const reportData = ref(null);
const exporting = ref(false);

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const formatDisplayMonth = (periodMonth) => {
    if (!periodMonth) return '';
    const [year, month] = periodMonth.split('-');
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
};

const loadData = async () => {
    if (!id) return;

    loading.value = true;
    try {
        const response = await apiClient.get(`/cash-flow-reports/${id}`);
        reportData.value = response.data.report;
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat detail laporan',
            life: 3000
        });
        router.push({ name: 'cash-flow' });
    } finally {
        loading.value = false;
    }
};

const exportExcel = async () => {
    if (!id) return;
    
    exporting.value = true;
    try {
        const response = await apiClient.get(`/cash-flow-reports/${id}/export-excel`, {
            responseType: 'blob'
        });
        
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Laporan_Cash_Flow_${reportData.value.period_month}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'File Excel berhasil diunduh',
            life: 3000
        });
    } catch (error) {
        console.error('Export error:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal export ke Excel',
            life: 3000
        });
    } finally {
        exporting.value = false;
    }
};

onMounted(() => {
    loadData();
});
</script>

<template>
    <div class="card">
        <header class="mb-6 flex justify-between items-center">
            <div>
                <h1 class="font-semibold text-xl text-gray-800 dark:text-gray-200">Detail Laporan Arus Kas (Cash Flow)</h1>
                <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">Periode {{ formatDisplayMonth(reportData?.period_month) }}</p>
            </div>
            <Button icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'cash-flow_list' })" />
        </header>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-8">
            <ProgressSpinner />
            <p class="mt-4 text-gray-600">Memuat data laporan...</p>
        </div>

        <div v-else-if="reportData" class="space-y-6">
            <!-- Header Info -->
            <div class="text-center border-b pb-4">
                <h2 class="text-2xl font-bold">PT DIANTARA INTER MEDIA</h2>
                <h3 class="text-xl font-semibold mt-2">Laporan Arus Kas</h3>
                <p class="text-gray-600 mt-1">Periode {{ formatDisplayMonth(reportData.period_month) }}</p>
            </div>

            <!-- ARUS KAS DARI AKTIVITAS OPERASI -->
            <div>
                <h4 class="font-bold text-lg mb-4 text-blue-700">ARUS KAS DARI AKTIVITAS OPERASI</h4>

                <div class="space-y-2 pl-4">
                    <div class="flex justify-between">
                        <span>Penerimaan dari pelanggan</span>
                        <span class="font-medium">{{ formatCurrency(reportData.cash_from_customers) }}</span>
                    </div>

                    <div class="flex justify-between text-red-600">
                        <span>Pembayaran kas kepada pemasok</span>
                        <span class="font-medium">({{ formatCurrency(reportData.cash_to_suppliers) }})</span>
                    </div>

                    <div class="flex justify-between text-red-600">
                        <span>Pembayaran kas kepada karyawan</span>
                        <span class="font-medium">({{ formatCurrency(reportData.cash_to_employees) }})</span>
                    </div>

                    <div class="flex justify-between text-red-600">
                        <span>Pembayaran untuk beban usaha dan lainnya</span>
                        <span class="font-medium">({{ formatCurrency(reportData.cash_for_operations) }})</span>
                    </div>

                    <div class="flex justify-between font-semibold border-t pt-2 mt-2">
                        <span>Kas yang digunakan untuk operasi</span>
                        <span>{{ formatCurrency(reportData.cash_from_customers - reportData.cash_to_suppliers - reportData.cash_to_employees - reportData.cash_for_operations) }}</span>
                    </div>

                    <div class="flex justify-between text-red-600">
                        <span>Pembayaran pajak penghasilan badan</span>
                        <span class="font-medium">({{ formatCurrency(reportData.tax_payment) }})</span>
                    </div>

                    <div class="flex justify-between text-red-600">
                        <span>Pembayaran biaya keuangan</span>
                        <span class="font-medium">({{ formatCurrency(reportData.interest_payment) }})</span>
                    </div>

                    <div class="flex justify-between text-red-600">
                        <span>Pembayaran untuk kegiatan operasi lainnya</span>
                        <span class="font-medium">({{ formatCurrency(reportData.other_operating_payment) }})</span>
                    </div>
                </div>

                <div class="bg-blue-50 dark:bg-blue-900 p-3 rounded mt-4">
                    <div class="flex justify-between font-bold text-lg">
                        <span>Kas Neto Digunakan untuk Aktivitas Operasi</span>
                        <span :class="reportData.net_operating_cash >= 0 ? 'text-green-600' : 'text-red-600'">
                            {{ formatCurrency(reportData.net_operating_cash) }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- ARUS KAS DARI AKTIVITAS INVESTASI -->
            <div>
                <h4 class="font-bold text-lg mb-4 text-purple-700">ARUS KAS DARI AKTIVITAS INVESTASI</h4>

                <div class="pl-4">
                    <div class="flex justify-between">
                        <span class="text-gray-600 italic">Tidak ada transaksi investasi</span>
                        <span class="font-medium">{{ formatCurrency(0) }}</span>
                    </div>
                </div>

                <div class="bg-purple-50 dark:bg-purple-900 p-3 rounded mt-4">
                    <div class="flex justify-between font-bold text-lg">
                        <span>Kas Neto Digunakan untuk Aktivitas Investasi</span>
                        <span>{{ formatCurrency(reportData.net_investing_cash) }}</span>
                    </div>
                </div>
            </div>

            <!-- ARUS KAS DARI AKTIVITAS PENDANAAN -->
            <div>
                <h4 class="font-bold text-lg mb-4 text-orange-700">ARUS KAS DARI AKTIVITAS PENDANAAN</h4>

                <div class="pl-4">
                    <div class="flex justify-between">
                        <span>Penerimaan dari pendanaan</span>
                        <span class="font-medium">{{ formatCurrency(reportData.net_financing_cash) }}</span>
                    </div>
                </div>

                <div class="bg-orange-50 dark:bg-orange-900 p-3 rounded mt-4">
                    <div class="flex justify-between font-bold text-lg">
                        <span>Kas Neto Digunakan untuk Aktivitas Pendanaan</span>
                        <span>{{ formatCurrency(reportData.net_financing_cash) }}</span>
                    </div>
                </div>
            </div>

            <!-- RINGKASAN KAS -->
            <div class="border-t-2 pt-4">
                <div class="space-y-3">
                    <div class="flex justify-between font-bold text-lg">
                        <span>Netto Kas dan Bank (Kenaikan / Penurunan)</span>
                        <span :class="reportData.net_cash_change >= 0 ? 'text-green-600' : 'text-red-600'">
                            {{ formatCurrency(reportData.net_cash_change) }}
                        </span>
                    </div>

                    <div class="flex justify-between text-lg">
                        <span>Kas dan Bank pada awal bulan</span>
                        <span class="font-medium">{{ formatCurrency(reportData.cash_beginning) }}</span>
                    </div>

                    <div class="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
                        <div class="flex justify-between font-bold text-xl">
                            <span>Kas pada akhir bulan</span>
                            <span class="text-green-600 dark:text-green-300">
                                {{ formatCurrency(reportData.cash_ending) }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Export Button -->
            <div class="flex justify-end gap-2 pt-4 border-t">
                <Button 
                    label="Export Excel" 
                    icon="pi pi-file-excel" 
                    severity="success" 
                    @click="exportExcel"
                    :loading="exporting"
                />
            </div>
        </div>

        <div v-else class="text-center py-8">
            <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
            <p class="text-gray-600">Data laporan tidak ditemukan</p>
        </div>
    </div>
</template>

<style scoped>
.card {
    background: var(--surface-card);
    padding: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>