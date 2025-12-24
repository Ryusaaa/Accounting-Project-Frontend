<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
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

const groupedDetails = computed(() => {
    if (!reportData.value?.details) return null;

    const grouped = {
        revenue: [],
        cogs: [],
        operating_expense: [],
        other_income: [],
        other_expense: []
    };

    reportData.value.details.forEach((detail) => {
        if (grouped[detail.category]) {
            grouped[detail.category].push(detail);
        }
    });

    return grouped;
});

const loadData = async () => {
    if (!id) return;

    loading.value = true;
    try {
        const response = await apiClient.get(`/profit-loss-reports/${id}`);
        reportData.value = {
            ...response.data.report,
            details: Object.values(response.data.details).flat()
        };
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat detail laporan',
            life: 3000
        });
        router.push({ name: 'laba-rugi' });
    } finally {
        loading.value = false;
    }
};

const exportExcel = async () => {
    if (!id) return;
    
    exporting.value = true;
    try {
        const response = await apiClient.get(`/profit-loss-reports/${id}/export-excel`, {
            responseType: 'blob'
        });
        
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Laporan_Laba_Rugi_${reportData.value.period_month}.xlsx`);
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
                <h1 class="font-semibold text-xl text-gray-800 dark:text-gray-200">Detail Laporan Laba Rugi</h1>
                <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">Periode {{ formatDisplayMonth(reportData?.period_month) }}</p>
            </div>
            <Button icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'laba-rugi_list' })" />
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
                <h3 class="text-xl font-semibold mt-2">Laporan Laba/Rugi</h3>
                <p class="text-gray-600 mt-1">Periode {{ formatDisplayMonth(reportData.period_month) }}</p>
            </div>

            <!-- Pendapatan -->
            <div>
                <h4 class="font-bold text-lg mb-3 text-blue-700">Pendapatan</h4>
                <div v-if="groupedDetails?.revenue?.length" class="space-y-2">
                    <div v-for="item in groupedDetails.revenue" :key="item.account_id" class="flex justify-between pl-4">
                        <span>{{ item.account_name }}</span>
                        <span class="font-medium">{{ formatCurrency(item.amount) }}</span>
                    </div>
                </div>
                <div v-else class="pl-4 text-gray-500 italic">Tidak ada data</div>
                <div class="flex justify-between font-bold border-t mt-2 pt-2">
                    <span>Total Pendapatan</span>
                    <span class="text-blue-700">{{ formatCurrency(reportData.total_revenue) }}</span>
                </div>
            </div>

            <!-- Harga Pokok Penjualan -->
            <div>
                <h4 class="font-bold text-lg mb-3 text-orange-700">Harga Pokok Penjualan</h4>
                <div v-if="groupedDetails?.cogs?.length" class="space-y-2">
                    <div v-for="item in groupedDetails.cogs" :key="item.account_id" class="flex justify-between pl-4">
                        <span>{{ item.account_name }}</span>
                        <span class="font-medium">{{ formatCurrency(item.amount) }}</span>
                    </div>
                </div>
                <div v-else class="pl-4 text-gray-500 italic">Tidak ada data</div>
                <div class="flex justify-between font-bold border-t mt-2 pt-2">
                    <span>Total Harga Pokok Penjualan</span>
                    <span class="text-orange-700">{{ formatCurrency(reportData.total_cogs) }}</span>
                </div>
            </div>

            <!-- Laba Kotor -->
            <div class="bg-green-50 dark:bg-green-900 p-3 rounded">
                <div class="flex justify-between font-bold text-lg">
                    <span>Laba Kotor</span>
                    <span class="text-green-700 dark:text-green-300">{{ formatCurrency(reportData.gross_profit) }}</span>
                </div>
            </div>

            <!-- Biaya Operasional -->
            <div>
                <h4 class="font-bold text-lg mb-3 text-red-700">Biaya Operasional</h4>
                <div v-if="groupedDetails?.operating_expense?.length" class="space-y-2">
                    <div v-for="item in groupedDetails.operating_expense" :key="item.account_id" class="flex justify-between pl-4">
                        <span>{{ item.account_name }}</span>
                        <span class="font-medium">{{ formatCurrency(item.amount) }}</span>
                    </div>
                </div>
                <div v-else class="pl-4 text-gray-500 italic">Tidak ada data</div>
                <div class="flex justify-between font-bold border-t mt-2 pt-2">
                    <span>Total Biaya Operasional</span>
                    <span class="text-red-700">{{ formatCurrency(reportData.total_operating_expense) }}</span>
                </div>
            </div>

            <!-- Pendapatan & Biaya Lain-Lain -->
            <div>
                <h4 class="font-bold text-lg mb-3">Biaya dan Pendapatan Lain-Lain</h4>

                <!-- Pendapatan Lain -->
                <div class="mb-3">
                    <h5 class="font-semibold text-green-600 mb-2 pl-2">Pendapatan Lain-Lain</h5>
                    <div v-if="groupedDetails?.other_income?.length" class="space-y-2">
                        <div v-for="item in groupedDetails.other_income" :key="item.account_id" class="flex justify-between pl-6">
                            <span>{{ item.account_name }}</span>
                            <span class="font-medium">{{ formatCurrency(item.amount) }}</span>
                        </div>
                    </div>
                    <div v-else class="pl-6 text-gray-500 italic text-sm">Tidak ada data</div>
                    <div class="flex justify-between font-semibold border-t mt-2 pt-2 pl-4">
                        <span>Total Pendapatan Lain-Lain</span>
                        <span class="text-green-600">{{ formatCurrency(reportData.total_other_income) }}</span>
                    </div>
                </div>

                <!-- Biaya Lain -->
                <div>
                    <h5 class="font-semibold text-red-600 mb-2 pl-2">Biaya Lain-Lain</h5>
                    <div v-if="groupedDetails?.other_expense?.length" class="space-y-2">
                        <div v-for="item in groupedDetails.other_expense" :key="item.account_id" class="flex justify-between pl-6">
                            <span>{{ item.account_name }}</span>
                            <span class="font-medium">{{ formatCurrency(item.amount) }}</span>
                        </div>
                    </div>
                    <div v-else class="pl-6 text-gray-500 italic text-sm">Tidak ada data</div>
                    <div class="flex justify-between font-semibold border-t mt-2 pt-2 pl-4">
                        <span>Total Biaya Lain-Lain</span>
                        <span class="text-red-600">{{ formatCurrency(reportData.total_other_expense) }}</span>
                    </div>
                </div>
            </div>

            <!-- Laba Bersih -->
            <div class="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg space-y-2">
                <div class="flex justify-between font-bold text-lg">
                    <span>Laba Bersih Sebelum Pajak</span>
                    <span class="text-blue-700 dark:text-blue-300">{{ formatCurrency(reportData.net_profit_before_tax) }}</span>
                </div>
                <div class="flex justify-between font-bold text-xl border-t pt-2">
                    <span>Laba Bersih Setelah Pajak</span>
                    <span :class="reportData.net_profit_after_tax >= 0 ? 'text-green-600' : 'text-red-600'">
                        {{ formatCurrency(reportData.net_profit_after_tax) }}
                    </span>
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