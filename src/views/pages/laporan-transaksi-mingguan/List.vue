<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import MonthRangePicker from './MonthRangePicker.vue';

// Untuk download file
function downloadFile(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
}

const exportExcel = async () => {
    loading.value = true;
    try {
        const params = buildApiParams();
        const response = await apiClient.get('/weekly-transactions/export', {
            params: { ...params, format: 'excel' },
            responseType: 'blob'
        });
        downloadFile(response.data, 'laporan-transaksi-mingguan.xlsx');
        toast.add({ severity: 'success', summary: 'Export Excel', detail: 'File berhasil diunduh', life: 2000 });
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Export Excel', detail: 'Gagal export Excel', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const exportPDF = async () => {
    loading.value = true;
    try {
        const params = buildApiParams();
        const response = await apiClient.get('/weekly-transactions/export', {
            params: { ...params, format: 'pdf' },
            responseType: 'blob'
        });
        downloadFile(response.data, 'laporan-transaksi-mingguan.pdf');
        toast.add({ severity: 'success', summary: 'Export PDF', detail: 'File berhasil diunduh', life: 2000 });
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Export PDF', detail: 'Gagal export PDF', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const dateRange = ref(null);
const cashInData = ref([]);
const cashOutData = ref([]);
const breakdownData = ref([]);
const loading = ref(false);
const toast = useToast();
const searchVisible = ref(false);
const monthFilter = ref(null);

// Columns for weeks (1-5)
const weekColumns = computed(() => {
    const weeks = [];
    
    if (!dateRange.value || dateRange.value.length !== 2) {
        for (let i = 1; i <= 5; i++) {
            weeks.push({
                field: `week${i}`,
                header: `WEEK ${i}`
            });
        }
        return weeks;
    }

    const startDate = new Date(dateRange.value[0]);
    const endDate = new Date(dateRange.value[1]);
    
    let currentWeekStart = new Date(startDate);
    let weekNumber = 1;

    while (currentWeekStart <= endDate && weekNumber <= 5) {
        const weekEnd = new Date(currentWeekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        if (weekEnd > endDate) {
            weeks.push({
                field: `week${weekNumber}`,
                header: `WEEK ${weekNumber}`,
                dateRange: `${formatShortDate(currentWeekStart)} - ${formatShortDate(endDate)}`
            });
            break;
        } else {
            weeks.push({
                field: `week${weekNumber}`,
                header: `WEEK ${weekNumber}`,
                dateRange: `${formatShortDate(currentWeekStart)} - ${formatShortDate(weekEnd)}`
            });
        }
        
        currentWeekStart.setDate(currentWeekStart.getDate() + 7);
        weekNumber++;
    }

    // Fill remaining weeks if less than 5
    while (weekNumber <= 5) {
        weeks.push({
            field: `week${weekNumber}`,
            header: `WEEK ${weekNumber}`
        });
        weekNumber++;
    }

    return weeks;
});

const formatShortDate = (date) => {
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
};

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return '-';
    return new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

const buildApiParams = () => {
    const params = {};
    if (dateRange.value && dateRange.value.length === 2) {
        params.start_date = formatDateForAPI(dateRange.value[0]);
        params.end_date = formatDateForAPI(dateRange.value[1]);
    }
    return params;
};

const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

const getData = async () => {
    loading.value = true;
    try {
        const params = buildApiParams();
        const response = await apiClient.get('/weekly-transactions', { params });
        
        if (response?.data?.data) {
            // Pisahkan data berdasarkan kategori
            cashInData.value = response.data.data.cash_in || [];
            cashOutData.value = response.data.data.cash_out || [];
            breakdownData.value = response.data.data.breakdown || [];
        } else {
            cashInData.value = [];
            cashOutData.value = [];
            breakdownData.value = [];
        }
    } catch (error) {
        console.error('API Error:', error);
        cashInData.value = [];
        cashOutData.value = [];
        breakdownData.value = [];
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data laporan', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const onMonthRangeChange = (range) => {
    dateRange.value = range;
    if (range) {
        getData();
    }
};

const toggleSearch = () => {
    searchVisible.value = !searchVisible.value;
};

const handleSearch = () => {
    if (monthFilter.value) {
        dateRange.value = monthFilter.value;
        getData();
        searchVisible.value = false;
    }
};

const handleReset = () => {
    monthFilter.value = null;
    dateRange.value = null;
    getData();
};

// Calculate totals
const cashInTotal = computed(() => {
    const totals = { week1: 0, week2: 0, week3: 0, week4: 0, week5: 0 };
    cashInData.value.forEach(item => {
        for (let i = 1; i <= 5; i++) {
            totals[`week${i}`] += item[`week${i}`] || 0;
        }
    });
    return totals;
});

const cashOutTotal = computed(() => {
    const totals = { week1: 0, week2: 0, week3: 0, week4: 0, week5: 0 };
    cashOutData.value.forEach(item => {
        for (let i = 1; i <= 5; i++) {
            totals[`week${i}`] += item[`week${i}`] || 0;
        }
    });
    return totals;
});

onMounted(() => {
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <h4 class="m-0 font-semibold text-xl">Laporan Transaksi Mingguan</h4>
                </template>
            </Toolbar>

            <div class="mb-4 flex justify-between items-start">
                <div class="flex flex-col gap-3">
                    <Button 
                        label="Cari Data" 
                        icon="pi pi-search" 
                        severity="secondary"
                        @click="toggleSearch"
                        outlined
                    />
                    
                    <!-- Search Panel -->
                    <div v-if="searchVisible" class="search-panel bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700" style="width: 350px;">
                        <h5 class="mb-3 font-semibold text-gray-700 dark:text-gray-300">Cari Data</h5>
                        
                        <div class="mb-3">
                            <label class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                Bulan <span class="text-red-500">*</span>
                            </label>
                            <MonthRangePicker 
                                v-model="monthFilter" 
                                placeholder="Bulan" 
                                class="w-full"
                                :onlyMonth="true"
                            />
                        </div>

                        <div class="flex gap-2 justify-end">
                            <Button 
                                label="Reset" 
                                icon="pi pi-refresh" 
                                severity="danger"
                                @click="handleReset"
                                outlined
                                size="small"
                            />
                            <Button 
                                label="Cari Data" 
                                icon="pi pi-search" 
                                severity="warning"
                                @click="handleSearch"
                                size="small"
                            />
                        </div>
                    </div>
                </div>

                <div class="flex flex-wrap gap-2 items-center">
                    <Button 
                        label="Export PDF" 
                        icon="pi pi-file-pdf" 
                        severity="danger"
                        @click="exportPDF" 
                        :disabled="loading" 
                    />
                    <Button 
                        label="Export Excel" 
                        icon="pi pi-file-excel" 
                        severity="success"
                        @click="exportExcel" 
                        :disabled="loading" 
                    />
                </div>
            </div>

            <!-- CASH IN Section -->
            <div class="mb-6">
                <div class="section-header bg-green-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg">
                    CASH IN
                </div>
                <DataTable
                    :value="cashInData"
                    :loading="loading"
                    responsiveLayout="scroll"
                    class="section-table"
                    showGridlines
                >
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Cash In</div>
                    </template>

                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="font-medium">{{ slotProps.data.description }}</span>
                        </template>
                    </Column>

                    <Column 
                        v-for="week in weekColumns" 
                        :key="week.field" 
                        :field="week.field"
                        style="min-width: 10rem"
                    >
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div class="text-right font-medium">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                    </Column>
                </DataTable>
                
                <!-- Total Cash In -->
                <div class="total-row bg-green-50 dark:bg-green-900 px-4 py-3 flex rounded-b-lg border-t-2 border-green-600">
                    <div class="font-bold text-green-700 dark:text-green-300" style="min-width: 20rem">
                        TOTAL ESTIMASI UANG MASUK
                    </div>
                    <div class="flex-1 flex">
                        <div v-for="week in weekColumns" :key="week.field" class="font-bold text-green-700 dark:text-green-300 text-right" style="min-width: 10rem; padding-right: 1rem;">
                            {{ formatCurrency(cashInTotal[week.field]) }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- CASH OUT Section -->
            <div class="mb-6">
                <div class="section-header bg-red-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg">
                    CASH OUT
                </div>
                <DataTable
                    :value="cashOutData"
                    :loading="loading"
                    responsiveLayout="scroll"
                    class="section-table"
                    showGridlines
                >
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Cash Out</div>
                    </template>

                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="font-medium">{{ slotProps.data.description }}</span>
                        </template>
                    </Column>

                    <Column 
                        v-for="week in weekColumns" 
                        :key="week.field" 
                        :field="week.field"
                        style="min-width: 10rem"
                    >
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div class="text-right font-medium">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                    </Column>
                </DataTable>
                
                <!-- Total Cash Out -->
                <div class="total-row bg-red-50 dark:bg-red-900 px-4 py-3 flex rounded-b-lg border-t-2 border-red-600">
                    <div class="font-bold text-red-700 dark:text-red-300" style="min-width: 20rem">
                        TOTAL ESTIMASI UANG KELUAR
                    </div>
                    <div class="flex-1 flex">
                        <div v-for="week in weekColumns" :key="week.field" class="font-bold text-red-700 dark:text-red-300 text-right" style="min-width: 10rem; padding-right: 1rem;">
                            {{ formatCurrency(cashOutTotal[week.field]) }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- BREAKDOWN CASH OUT Section -->
            <div class="mb-6">
                <div class="section-header bg-orange-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg">
                    BREAKDOWN CASH OUT
                </div>
                <DataTable
                    :value="breakdownData"
                    :loading="loading"
                    responsiveLayout="scroll"
                    class="section-table"
                    showGridlines
                >
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Breakdown</div>
                    </template>

                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="text-sm">{{ slotProps.data.description }}</span>
                        </template>
                    </Column>

                    <Column 
                        v-for="week in weekColumns" 
                        :key="week.field" 
                        :field="week.field"
                        style="min-width: 10rem"
                    >
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div class="text-right text-sm">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </div>

            <!-- Summary Info -->
            <div v-if="dateRange && dateRange.length === 2" class="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div class="text-sm text-gray-600 dark:text-gray-400">
                    <span class="font-medium">Periode: </span>
                    <span>{{ dateRange[0].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) }}</span>
                    <span v-if="dateRange[0].getMonth() !== dateRange[1].getMonth() || dateRange[0].getFullYear() !== dateRange[1].getFullYear()">
                        - {{ dateRange[1].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) }}
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.section-header {
    border: 1px solid transparent;
}

.search-panel {
    animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

:deep(.section-table .p-datatable-thead > tr > th) {
    background-color: #f3f4f6;
    color: #374151;
    font-weight: 600;
    text-align: center;
    padding: 0.75rem 1rem;
    border: 1px solid #d1d5db;
}

:deep(.dark .section-table .p-datatable-thead > tr > th) {
    background-color: #1f2937;
    color: #d1d5db;
    border-color: #4b5563;
}

:deep(.section-table .p-datatable-tbody > tr > td) {
    padding: 0.75rem 1rem;
    border: 1px solid #e5e7eb;
}

:deep(.dark .section-table .p-datatable-tbody > tr > td) {
    border-color: #374151;
}

:deep(.section-table .p-datatable-tbody > tr:hover) {
    background-color: #f9fafb;
}

:deep(.dark .section-table .p-datatable-tbody > tr:hover) {
    background-color: #1f2937;
}

.total-row {
    border: 1px solid transparent;
}

:deep(.section-table .p-datatable-wrapper) {
    border-radius: 0;
}

:deep(.section-table .p-datatable) {
    border-radius: 0;
}
</style>