<script setup>
import apiClient from '@/axios';
import Calendar from 'primevue/calendar';
import Column from 'primevue/column';
import ColumnGroup from 'primevue/columngroup'; // Wajib import ini
import Row from 'primevue/row'; // Wajib import ini
import DataTable from 'primevue/datatable';
import Button from 'primevue/button';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';

const toast = useToast();
const loading = ref(false);
const selectedMonth = ref(null);
const neracaData = ref([]);
const totals = ref(null);
const periodInfo = ref(null);

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount || 0);
};

// Format month for API (YYYY-MM)
const formatMonthForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const hasData = computed(() => neracaData.value && neracaData.value.length > 0);

const loadData = async () => {
    if (!selectedMonth.value) {
        toast.add({ severity: 'warn', summary: 'Perhatian', detail: 'Silakan pilih bulan terlebih dahulu', life: 3000 });
        return;
    }

    loading.value = true;
    try {
        const monthParam = formatMonthForAPI(selectedMonth.value);
        const response = await apiClient.get('/neraca-lajur', { params: { month: monthParam } });

        if (response.data.success) {
            neracaData.value = response.data.data;
            totals.value = response.data.totals;
            periodInfo.value = response.data.period;
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data', life: 3000 });
        neracaData.value = [];
        totals.value = null;
    } finally {
        loading.value = false;
    }
};

const exportExcel = async () => {
    /* (Logika export sama seperti sebelumnya) */
    if (!selectedMonth.value) return;
    loading.value = true;
    try {
        const monthParam = formatMonthForAPI(selectedMonth.value);
        const response = await apiClient.get('/neraca-lajur/export/excel', {
            params: { month: monthParam },
            responseType: 'blob'
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `neraca-lajur-${monthParam}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal export Excel', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const exportPDF = async () => {
    /* (Logika export sama seperti sebelumnya) */
    if (!selectedMonth.value) return;
    loading.value = true;
    try {
        const monthParam = formatMonthForAPI(selectedMonth.value);
        const response = await apiClient.get('/neraca-lajur/export/pdf', {
            params: { month: monthParam },
            responseType: 'blob'
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `neraca-lajur-${monthParam}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal export PDF', life: 3000 });
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <div class="p-4">
        <div class="card bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 class="text-2xl font-bold text-gray-800 dark:text-white">Neraca Lajur</h1>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Worksheet & Laporan Keuangan Sementara</p>
                </div>
                <div class="flex gap-2">
                    <Button label="PDF" icon="pi pi-file-pdf" severity="danger" outlined @click="exportPDF" :disabled="!hasData" />
                    <Button label="Excel" icon="pi pi-file-excel" severity="success" outlined @click="exportExcel" :disabled="!hasData" />
                </div>
            </div>

            <div class="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <div class="flex flex-col md:flex-row gap-4 items-end">
                    <div class="w-full md:w-64">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Periode Laporan</label>
                        <Calendar v-model="selectedMonth" view="month" dateFormat="MM yy" showIcon placeholder="Pilih Bulan" class="w-full" inputClass="w-full" />
                    </div>
                    <Button label="Tampilkan Data" icon="pi pi-search" @click="loadData" :loading="loading" />
                </div>

                <div v-if="periodInfo" class="mt-2 text-sm text-blue-600 dark:text-blue-400 flex items-center">
                    <i class="pi pi-info-circle mr-2"></i>
                    <span>Rentang Data: {{ new Date(periodInfo.start_date).toLocaleDateString('id-ID') }} s/d {{ new Date(periodInfo.end_date).toLocaleDateString('id-ID') }}</span>
                </div>
            </div>

            <div class="p-2">
                <DataTable v-if="hasData" :value="neracaData" :loading="loading" scrollable scrollHeight="600px" showGridlines class="p-datatable-sm neraca-table" tableStyle="min-width: 2000px">
                    <ColumnGroup type="header">
                        <Row>
                            <Column header="Kode" :rowspan="2" :style="{ width: '120px' }" frozen headerClass="bg-gray-50" />
                            <Column header="Nama Akun" :rowspan="2" :style="{ width: '280px' }" frozen headerClass="bg-gray-50" />

                            <Column header="Saldo Awal" :colspan="2" headerClass="bg-blue-50 text-blue-700" />
                            <Column header="Penyesuaian" :colspan="2" headerClass="bg-orange-50 text-orange-700" />
                            <Column header="Saldo Disesuaikan" :colspan="2" headerClass="bg-green-50 text-green-700" />
                            <Column header="Laba Rugi" :colspan="2" headerClass="bg-pink-50 text-pink-700" />
                            <Column header="Neraca" :colspan="2" headerClass="bg-purple-50 text-purple-700" />
                        </Row>
                        <Row>
                            <Column header="Debit" headerClass="bg-blue-50 text-blue-600 text-xs" />
                            <Column header="Kredit" headerClass="bg-blue-50 text-blue-600 text-xs" />

                            <Column header="Debit" headerClass="bg-orange-50 text-orange-600 text-xs" />
                            <Column header="Kredit" headerClass="bg-orange-50 text-orange-600 text-xs" />

                            <Column header="Debit" headerClass="bg-green-50 text-green-600 text-xs" />
                            <Column header="Kredit" headerClass="bg-green-50 text-green-600 text-xs" />

                            <Column header="Debit" headerClass="bg-pink-50 text-pink-600 text-xs" />
                            <Column header="Kredit" headerClass="bg-pink-50 text-pink-600 text-xs" />

                            <Column header="Debit" headerClass="bg-purple-50 text-purple-600 text-xs" />
                            <Column header="Kredit" headerClass="bg-purple-50 text-purple-600 text-xs" />
                        </Row>
                    </ColumnGroup>

                    <Column field="account_code" frozen class="font-mono text-sm bg-white dark:bg-gray-800 text-gray-600 border-r border-gray-100">
                        <template #body="{ data }">
                            <span class="font-semibold">{{ data.account_code }}</span>
                        </template>
                    </Column>

                    <Column field="account_name" frozen class="font-medium bg-white dark:bg-gray-800 border-r-2 border-gray-100 shadow-sm">
                        <template #body="{ data }">
                            <span class="text-gray-700 dark:text-gray-200" :title="data.account_name">
                                {{ data.account_name }}
                            </span>
                        </template>
                    </Column>

                    <Column field="saldo_awal_debit" class="currency-col bg-blue-50/30">
                        <template #body="{ data }"> {{ data.saldo_awal_debit ? formatCurrency(data.saldo_awal_debit) : '-' }} </template>
                    </Column>
                    <Column field="saldo_awal_credit" class="currency-col bg-blue-50/30">
                        <template #body="{ data }"> {{ data.saldo_awal_credit ? formatCurrency(data.saldo_awal_credit) : '-' }} </template>
                    </Column>

                    <Column field="penyesuaian_debit" class="currency-col bg-orange-50/30">
                        <template #body="{ data }"> {{ data.penyesuaian_debit ? formatCurrency(data.penyesuaian_debit) : '-' }} </template>
                    </Column>
                    <Column field="penyesuaian_credit" class="currency-col bg-orange-50/30">
                        <template #body="{ data }"> {{ data.penyesuaian_credit ? formatCurrency(data.penyesuaian_credit) : '-' }} </template>
                    </Column>

                    <Column field="saldo_disesuaikan_debit" class="currency-col bg-green-50/30 font-semibold">
                        <template #body="{ data }"> {{ data.saldo_disesuaikan_debit ? formatCurrency(data.saldo_disesuaikan_debit) : '-' }} </template>
                    </Column>
                    <Column field="saldo_disesuaikan_credit" class="currency-col bg-green-50/30 font-semibold">
                        <template #body="{ data }"> {{ data.saldo_disesuaikan_credit ? formatCurrency(data.saldo_disesuaikan_credit) : '-' }} </template>
                    </Column>

                    <Column field="laba_rugi_debit" class="currency-col bg-pink-50/30">
                        <template #body="{ data }"> {{ data.laba_rugi_debit ? formatCurrency(data.laba_rugi_debit) : '-' }} </template>
                    </Column>
                    <Column field="laba_rugi_credit" class="currency-col bg-pink-50/30">
                        <template #body="{ data }"> {{ data.laba_rugi_credit ? formatCurrency(data.laba_rugi_credit) : '-' }} </template>
                    </Column>

                    <Column field="neraca_debit" class="currency-col bg-purple-50/30">
                        <template #body="{ data }"> {{ data.neraca_debit ? formatCurrency(data.neraca_debit) : '-' }} </template>
                    </Column>
                    <Column field="neraca_credit" class="currency-col bg-purple-50/30">
                        <template #body="{ data }"> {{ data.neraca_credit ? formatCurrency(data.neraca_credit) : '-' }} </template>
                    </Column>

                    <ColumnGroup type="footer">
                        <Row>
                            <Column footer="TOTAL" :colspan="2" frozen class="text-right font-bold text-lg bg-gray-100 dark:bg-gray-700 pr-4" />

                            <Column :footer="formatCurrency(totals?.saldo_awal_debit)" class="text-right font-bold text-xs bg-blue-100" />
                            <Column :footer="formatCurrency(totals?.saldo_awal_credit)" class="text-right font-bold text-xs bg-blue-100" />

                            <Column :footer="formatCurrency(totals?.penyesuaian_debit)" class="text-right font-bold text-xs bg-orange-100" />
                            <Column :footer="formatCurrency(totals?.penyesuaian_credit)" class="text-right font-bold text-xs bg-orange-100" />

                            <Column :footer="formatCurrency(totals?.saldo_disesuaikan_debit)" class="text-right font-bold text-xs bg-green-100" />
                            <Column :footer="formatCurrency(totals?.saldo_disesuaikan_credit)" class="text-right font-bold text-xs bg-green-100" />

                            <Column :footer="formatCurrency(totals?.laba_rugi_debit)" class="text-right font-bold text-xs bg-pink-100" />
                            <Column :footer="formatCurrency(totals?.laba_rugi_credit)" class="text-right font-bold text-xs bg-pink-100" />

                            <Column :footer="formatCurrency(totals?.neraca_debit)" class="text-right font-bold text-xs bg-purple-100" />
                            <Column :footer="formatCurrency(totals?.neraca_credit)" class="text-right font-bold text-xs bg-purple-100" />
                        </Row>
                    </ColumnGroup>
                </DataTable>

                <div v-else-if="!loading" class="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <i class="pi pi-table text-6xl text-gray-300 mb-4"></i>
                    <p class="text-xl text-gray-500 font-medium">Data Neraca Lajur</p>
                    <p class="text-gray-400">Silakan pilih bulan di atas untuk menampilkan data.</p>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Utility class untuk kolom angka agar rata kanan dan font monospace */
:deep(.currency-col) {
    text-align: right !important;
    font-family: 'SF Mono', 'Roboto Mono', Menlo, monospace;
    font-variant-numeric: tabular-nums; /* Agar angka lurus vertikal */
    font-size: 0.85rem;
    padding: 0.5rem 0.75rem !important;
}

/* Styling Header agar lebih tegas */
:deep(.neraca-table .p-column-header-content) {
    justify-content: center;
    font-weight: 700;
}

/* Khusus untuk kolom akun yang frozen, header content rata kiri */
:deep(.neraca-table th:first-child .p-column-header-content) {
    justify-content: flex-start;
}

/* Hover effect */
:deep(.neraca-table .p-datatable-tbody > tr:hover) {
    background-color: #f1f5f9 !important; /* Slate-100 */
}

/* Dark mode adjustment */
:deep(.dark .neraca-table .p-datatable-tbody > tr:hover) {
    background-color: #1e293b !important;
}
</style>
