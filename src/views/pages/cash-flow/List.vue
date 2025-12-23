<script setup>
import apiClient from '@/axios';
import Calendar from 'primevue/calendar';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';

const toast = useToast();
const loading = ref(false);
const selectedMonth = ref(null);
const canGenerate = ref(false);
const reportData = ref(null);
const generatedReports = ref([]);
const showGenerateDialog = ref(false);

// Initialize to current month
const currentDate = new Date();
selectedMonth.value = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const formatPeriodMonth = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const formatDisplayMonth = (periodMonth) => {
    if (!periodMonth) return '';
    const [year, month] = periodMonth.split('-');
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
};

const checkPeriod = async () => {
    if (!selectedMonth.value) return;
    
    loading.value = true;
    try {
        const periodMonth = formatPeriodMonth(selectedMonth.value);
        const response = await apiClient.get('/cash-flow-reports/check-period', {
            params: { period_month: periodMonth }
        });
        
        canGenerate.value = response.data.can_generate;
        
        if (!canGenerate.value) {
            toast.add({
                severity: 'warn',
                summary: 'Perhatian',
                detail: 'Laporan untuk periode ini sudah di-generate',
                life: 3000
            });
        }
    } catch (error) {
        console.error('Error checking period:', error);
    } finally {
        loading.value = false;
    }
};

const fetchPreview = async () => {
    if (!selectedMonth.value) return;
    
    loading.value = true;
    try {
        const periodMonth = formatPeriodMonth(selectedMonth.value);
        const response = await apiClient.get('/cash-flow-reports/preview', {
            params: { period_month: periodMonth }
        });
        
        reportData.value = response.data;
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat preview laporan',
            life: 3000
        });
        reportData.value = null;
    } finally {
        loading.value = false;
    }
};

const generateReport = async () => {
    if (!selectedMonth.value || !canGenerate.value) return;
    
    loading.value = true;
    try {
        const periodMonth = formatPeriodMonth(selectedMonth.value);
        const response = await apiClient.post('/cash-flow-reports/generate', {
            period_month: periodMonth
        });
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Laporan Cash Flow berhasil di-generate',
            life: 3000
        });
        
        showGenerateDialog.value = false;
        canGenerate.value = false;
        await loadGeneratedReports();
        await fetchPreview();
    } catch (error) {
        const message = error.response?.data?.message || 'Gagal generate laporan';
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: message,
            life: 5000
        });
    } finally {
        loading.value = false;
    }
};

const loadGeneratedReports = async () => {
    try {
        const response = await apiClient.get('/cash-flow-reports');
        generatedReports.value = response.data.data || [];
    } catch (error) {
        console.error('Error loading reports:', error);
    }
};

const viewReport = async (report) => {
    try {
        const response = await apiClient.get(`/cash-flow-reports/${report.id}`);
        reportData.value = response.data.report;
        
        // Set selected month to report's period
        const [year, month] = report.period_month.split('-');
        selectedMonth.value = new Date(parseInt(year), parseInt(month) - 1, 1);
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat detail laporan',
            life: 3000
        });
    }
};

const exportPDF = async () => {
    if (!reportData.value) return;
    
    toast.add({
        severity: 'info',
        summary: 'Export PDF',
        detail: 'Fitur export PDF sedang dalam pengembangan',
        life: 3000
    });
};

const exportExcel = async () => {
    if (!reportData.value) return;
    
    toast.add({
        severity: 'info',
        summary: 'Export Excel',
        detail: 'Fitur export Excel sedang dalam pengembangan',
        life: 3000
    });
};

watch(selectedMonth, async () => {
    await checkPeriod();
    await fetchPreview();
});

onMounted(async () => {
    await loadGeneratedReports();
    await checkPeriod();
    await fetchPreview();
});
</script>

<template>
    <div class="flex gap-4">
        <!-- Left Panel - Report Preview -->
        <div class="card flex-1">
            <header class="mb-6 flex justify-between items-center">
                <div class="font-semibold text-xl">Laporan Arus Kas (Cash Flow)</div>
                <div class="flex gap-2">
                    <Button 
                        label="Generate Laporan" 
                        icon="pi pi-file-plus" 
                        @click="showGenerateDialog = true"
                        :disabled="!canGenerate || loading"
                        severity="success"
                    />
                </div>
            </header>

            <!-- Month Selector -->
            <div class="mb-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
                <div class="flex items-center gap-4">
                    <label class="font-medium">Pilih Periode:</label>
                    <Calendar 
                        v-model="selectedMonth" 
                        view="month" 
                        dateFormat="MM yy"
                        :showIcon="true"
                        class="w-64"
                    />
                    <div v-if="!canGenerate" class="flex items-center gap-2 text-sm">
                        <i class="pi pi-check-circle text-green-600"></i>
                        <span class="text-green-600 font-medium">Sudah di-generate</span>
                    </div>
                </div>
            </div>

            <!-- Report Content -->
            <div v-if="loading" class="text-center py-8">
                <ProgressSpinner />
                <p class="mt-4 text-gray-600">Memuat data laporan...</p>
            </div>

            <div v-else-if="reportData" class="space-y-6">
                <!-- Header -->
                <div class="text-center border-b pb-4">
                    <h2 class="text-2xl font-bold">PT DIANTARA INTER MEDIA</h2>
                    <h3 class="text-xl font-semibold mt-2">Laporan Arus Kas</h3>
                    <p class="text-gray-600 mt-1">Periode {{ formatDisplayMonth(formatPeriodMonth(selectedMonth)) }}</p>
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

                <!-- Export Buttons -->
                <div class="flex justify-end gap-2 pt-4 border-t">
                    <Button label="Export PDF" icon="pi pi-file-pdf" severity="danger" @click="exportPDF" />
                    <Button label="Export Excel" icon="pi pi-file-excel" severity="success" @click="exportExcel" />
                </div>
            </div>

            <div v-else class="text-center py-8">
                <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                <p class="text-gray-600">Pilih periode untuk melihat laporan</p>
            </div>
        </div>

        <!-- Right Panel - Generated Reports List -->
        <div class="card w-96">
            <h3 class="font-semibold text-lg mb-4">Laporan yang Sudah Di-generate</h3>
            
            <div v-if="generatedReports.length === 0" class="text-center py-8">
                <i class="pi pi-inbox text-4xl text-gray-400 mb-2"></i>
                <p class="text-sm text-gray-500">Belum ada laporan yang di-generate</p>
            </div>

            <div v-else class="space-y-2">
                <div 
                    v-for="report in generatedReports" 
                    :key="report.id"
                    @click="viewReport(report)"
                    class="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                >
                    <div class="flex justify-between items-start">
                        <div>
                            <div class="font-medium">{{ formatDisplayMonth(report.period_month) }}</div>
                            <div class="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Kas Akhir: {{ formatCurrency(report.cash_ending) }}
                            </div>
                            <div class="text-xs mt-1" :class="report.net_cash_change >= 0 ? 'text-green-600' : 'text-red-600'">
                                {{ report.net_cash_change >= 0 ? 'Surplus' : 'Defisit' }}: {{ formatCurrency(Math.abs(report.net_cash_change)) }}
                            </div>
                        </div>
                        <i class="pi pi-chevron-right text-gray-400"></i>
                    </div>
                    <div class="text-xs text-gray-500 mt-2">
                        Generated: {{ new Date(report.generated_at).toLocaleDateString('id-ID') }}
                    </div>
                </div>
            </div>
        </div>

        <!-- Generate Confirmation Dialog -->
        <Dialog v-model:visible="showGenerateDialog" :style="{ width: '450px' }" header="Konfirmasi Generate Laporan" :modal="true">
            <div class="flex items-start gap-4">
                <i class="pi pi-exclamation-triangle text-3xl text-yellow-500"></i>
                <div>
                    <p class="mb-2">Anda akan men-generate laporan untuk periode:</p>
                    <p class="font-bold text-lg">{{ formatDisplayMonth(formatPeriodMonth(selectedMonth)) }}</p>
                    <p class="text-sm text-gray-600 mt-2">
                        Setelah di-generate, laporan tidak dapat di-generate ulang untuk periode yang sama.
                    </p>
                </div>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="showGenerateDialog = false" />
                <Button label="Ya, Generate" icon="pi pi-check" @click="generateReport" :loading="loading" />
            </template>
        </Dialog>
    </div>
</template>

<style scoped>
.card {
    background: var(--surface-card);
    padding: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
</style>