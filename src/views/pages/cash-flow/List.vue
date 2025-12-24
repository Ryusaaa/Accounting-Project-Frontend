<template>
    <div class="card">
        <Toolbar class="mb-6">
            <template #start>
                <div>
                    <h4 class="m-0 font-semibold text-xl text-gray-800 dark:text-white">Laporan Arus Kas (Cash Flow)</h4>
                    <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Cash Flow Statement</p>
                </div>
            </template>
            <template #end>
                <Button 
                    label="Generate Laporan" 
                    icon="pi pi-plus" 
                    @click="showGenerateDialog = true"
                    severity="success"
                />
            </template>
        </Toolbar>

        <DataTable
            :value="displayedData"
            :totalRecords="actualTotal"
            :lazy="true"
            :loading="loading"
            dataKey="id"
            :paginator="true"
            :rows="pagination.rows"
            :first="(pagination.page - 1) * pagination.rows"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
            :rowsPerPageOptions="[10, 20, 50]"
            currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} laporan"
            :sortField="sortField"
            :sortOrder="sortOrder"
            @sort="onSort"
            @page="onPage"
        >
            <template #header>
                <div class="flex flex-wrap gap-2 items-center justify-between">
                    <h4 class="m-0">Daftar Laporan Cash Flow</h4>
                    <div class="flex gap-2 items-center">
                        <Dropdown 
                            v-model="statusFilter" 
                            :options="statusOptions" 
                            optionLabel="label" 
                            optionValue="value" 
                            placeholder="Filter Status" 
                            class="w-40" 
                            showClear 
                        />
                        <IconField>
                            <InputIcon><i class="pi pi-search" /></InputIcon>
                            <InputText v-model="filters" placeholder="Search..." />
                        </IconField>
                    </div>
                </div>
            </template>

            <template #empty>
                <div class="text-center py-4">
                    <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                    <p class="text-gray-600">Data laporan tidak ditemukan.</p>
                </div>
            </template>

            <template #loading>
                <div class="text-center">Memuat Data Laporan. Mohon tunggu...</div>
            </template>

            <Column header="No." style="min-width: 3rem; text-align: center">
                <template #body="slotProps">
                    {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                </template>
            </Column>

            <Column field="period_month" header="Periode" sortable style="min-width: 8rem">
                <template #body="slotProps">
                    {{ formatDisplayMonth(slotProps.data.period_month) }}
                </template>
            </Column>

            <Column field="cash_ending" header="Kas Akhir" sortable style="min-width: 10rem">
                <template #body="slotProps">
                    <span class="font-semibold">
                        {{ formatCurrency(slotProps.data.cash_ending) }}
                    </span>
                </template>
            </Column>

            <Column field="net_cash_change" header="Perubahan Kas" sortable style="min-width: 10rem">
                <template #body="slotProps">
                    <span :class="slotProps.data.net_cash_change >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'">
                        {{ formatCurrency(slotProps.data.net_cash_change) }}
                    </span>
                </template>
            </Column>

            <Column field="status" header="Status" sortable style="min-width: 7rem">
                <template #body="slotProps">
                    <Tag 
                        :value="formatStatus(slotProps.data.status)" 
                        :severity="getStatusSeverity(slotProps.data.status)" 
                        class="text-xs" 
                    />
                </template>
            </Column>

            <Column field="generated_at" header="Tanggal Generate" sortable style="min-width: 10rem">
                <template #body="slotProps">
                    {{ formatDate(slotProps.data.generated_at) }}
                </template>
            </Column>

            <Column header="Aksi" style="min-width: 10rem; text-align: left">
                <template #body="slotProps">
                    <Button 
                        icon="pi pi-eye" 
                        outlined 
                        rounded 
                        severity="info" 
                        class="p-button-sm mr-2" 
                        title="Lihat" 
                        @click="viewDetail(slotProps.data.id)" 
                    />
                    <Button 
                        icon="pi pi-check" 
                        outlined 
                        rounded 
                        severity="success" 
                        class="p-button-sm mr-2" 
                        title="Publish" 
                        @click="confirmPublish(slotProps.data)" 
                        v-if="slotProps.data.status === 'draft'"
                    />
                    <Button 
                        icon="pi pi-trash" 
                        outlined 
                        rounded 
                        severity="danger" 
                        class="p-button-sm" 
                        title="Hapus" 
                        @click="confirmDelete(slotProps.data)" 
                        v-if="slotProps.data.status === 'draft'"
                    />
                </template>
            </Column>
        </DataTable>

        <!-- Generate Dialog -->
        <Dialog v-model:visible="showGenerateDialog" :style="{ width: '500px' }" header="Generate Laporan Cash Flow" :modal="true" class="generate-dialog">
            <div class="flex flex-col gap-4">
                <div>
                    <label class="block mb-2 font-medium text-gray-700 dark:text-gray-300">
                        <i class="pi pi-calendar mr-2"></i>Pilih Periode:
                    </label>
                    <Calendar 
                        v-model="selectedPeriod" 
                        view="month" 
                        dateFormat="MM yy"
                        :showIcon="true"
                        class="w-full"
                        placeholder="Pilih bulan untuk generate laporan"
                    >
                        <template #dropdownicon>
                            <i class="pi pi-calendar-plus"></i>
                        </template>
                    </Calendar>
                    <small class="text-gray-500 dark:text-gray-400 mt-1 block">
                        <i class="pi pi-info-circle mr-1"></i>
                        Sistem akan mengambil data dari tanggal 1 hingga akhir bulan yang dipilih
                    </small>
                </div>
                
                <div v-if="periodExists" class="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 p-3 rounded-md text-sm flex items-start gap-2">
                    <i class="pi pi-exclamation-triangle mt-0.5"></i>
                    <div>
                        <strong class="block mb-1">Laporan sudah ada</strong>
                        <span>Laporan untuk periode ini sudah pernah di-generate sebelumnya.</span>
                    </div>
                </div>

                <div v-if="selectedPeriod && !periodExists" class="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-200 p-3 rounded-md text-sm flex items-start gap-2">
                    <i class="pi pi-check-circle mt-0.5"></i>
                    <div>
                        <strong class="block mb-1">Siap generate</strong>
                        <span>Periode {{ formatDisplayMonth(formatPeriodMonth(selectedPeriod)) }} tersedia untuk di-generate.</span>
                    </div>
                </div>
            </div>
            
            <template #footer>
                <div class="flex justify-between items-center w-full">
                    <small class="text-gray-500 dark:text-gray-400">
                        <i class="pi pi-info-circle mr-1"></i>
                        Laporan akan dibuat dengan status Draft
                    </small>
                    <div class="flex gap-2">
                        <Button 
                            label="Batal" 
                            icon="pi pi-times" 
                            text 
                            @click="showGenerateDialog = false"
                            class="text-gray-600 dark:text-gray-400"
                        />
                        <Button 
                            label="Generate Laporan" 
                            icon="pi pi-check" 
                            @click="generateReport" 
                            :loading="generating"
                            :disabled="!selectedPeriod || periodExists"
                            severity="success"
                        />
                    </div>
                </div>
            </template>
        </Dialog>

        <!-- Publish Confirmation -->
        <Dialog v-model:visible="showPublishDialog" :style="{ width: '450px' }" header="Konfirmasi Publish" :modal="true" class="confirm-dialog">
            <div class="flex items-start gap-4">
                <div class="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                    <i class="pi pi-check-circle text-2xl text-green-600 dark:text-green-400" />
                </div>
                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">Publish Laporan?</h3>
                    <p class="text-gray-600 dark:text-gray-400 mb-3">
                        Apakah Anda yakin ingin mempublikasikan laporan periode 
                        <strong class="text-gray-900 dark:text-white">{{ formatDisplayMonth(reportToPublish?.period_month) }}</strong>?
                    </p>
                    <div class="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-3 text-sm text-blue-800 dark:text-blue-200">
                        <i class="pi pi-info-circle mr-2"></i>
                        Laporan yang sudah dipublish tidak dapat dihapus atau diubah.
                    </div>
                </div>
            </div>
            <template #footer>
                <Button 
                    label="Batal" 
                    icon="pi pi-times" 
                    text 
                    @click="showPublishDialog = false"
                    class="text-gray-600 dark:text-gray-400"
                />
                <Button 
                    label="Ya, Publish" 
                    icon="pi pi-check" 
                    @click="onPublish" 
                    :disabled="loading"
                    severity="success"
                />
            </template>
        </Dialog>

        <!-- Delete Confirmation -->
        <Dialog v-model:visible="showDeleteDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" class="confirm-dialog">
            <div class="flex items-start gap-4">
                <div class="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                    <i class="pi pi-exclamation-triangle text-2xl text-red-600 dark:text-red-400" />
                </div>
                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">Hapus Laporan?</h3>
                    <p class="text-gray-600 dark:text-gray-400 mb-3">
                        Apakah Anda yakin ingin menghapus laporan periode 
                        <strong class="text-gray-900 dark:text-white">{{ formatDisplayMonth(reportToDelete?.period_month) }}</strong>?
                    </p>
                    <div class="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-lg p-3 text-sm text-red-800 dark:text-red-200">
                        <i class="pi pi-exclamation-circle mr-2"></i>
                        Tindakan ini tidak dapat dibatalkan.
                    </div>
                </div>
            </div>
            <template #footer>
                <Button 
                    label="Batal" 
                    icon="pi pi-times" 
                    text 
                    @click="showDeleteDialog = false"
                    class="text-gray-600 dark:text-gray-400"
                />
                <Button 
                    label="Ya, Hapus" 
                    icon="pi pi-trash" 
                    severity="danger" 
                    @click="onDelete" 
                    :disabled="loading"
                />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const toast = useToast();
const loading = ref(false);
const generating = ref(false);
const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref(null);
const reportData = ref([]);
const reportTotal = ref(0);
const sortField = ref('created_at');
const sortOrder = ref(-1);

const showGenerateDialog = ref(false);
const showPublishDialog = ref(false);
const showDeleteDialog = ref(false);
const selectedPeriod = ref(null);
const periodExists = ref(false);
const reportToPublish = ref(null);
const reportToDelete = ref(null);

const statusOptions = [
    { label: 'Semua', value: null },
    { label: 'Draft', value: 'draft' },
    { label: 'Published', value: 'published' }
];

const displayedData = computed(() => reportData.value);
const actualTotal = computed(() => reportTotal.value);

const formatCurrency = (amount) => {
    if (!amount) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const formatDisplayMonth = (periodMonth) => {
    if (!periodMonth) return '';
    const [year, month] = periodMonth.split('-');
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatStatus = (status) => {
    if (status === 'draft') return 'Draft';
    if (status === 'published') return 'Published';
    return status;
};

const getStatusSeverity = (status) => {
    if (status === 'draft') return 'secondary';
    if (status === 'published') return 'success';
    return 'info';
};

const formatPeriodMonth = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

let controller = null;
const loadData = async () => {
    loading.value = true;
    try {
        if (controller) controller.abort();
        controller = new AbortController();

        const params = {
            search: filters.value || null,
            status: statusFilter.value || null,
            sortField: sortField.value,
            sortOrder: sortOrder.value,
            per_page: pagination.value.rows,
            page: pagination.value.page
        };

        const res = await apiClient.get('/cash-flow-reports', { params, signal: controller.signal });
        reportData.value = res.data.data;
        reportTotal.value = res.data.total;
    } catch (err) {
        if (err.name === 'CanceledError') return;
        console.error('Error loading data:', err);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data laporan',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1;
    loadData();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    loadData();
};

let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        loadData();
    }, 300);
});

watch(selectedPeriod, async (newVal) => {
    if (!newVal) {
        periodExists.value = false;
        return;
    }
    
    try {
        const periodMonth = formatPeriodMonth(newVal);
        const response = await apiClient.get('/cash-flow-reports/check-period', {
            params: { period_month: periodMonth }
        });
        periodExists.value = response.data.exists;
    } catch (error) {
        console.error('Error checking period:', error);
    }
});

const generateReport = async () => {
    if (!selectedPeriod.value) return;
    
    generating.value = true;
    try {
        const periodMonth = formatPeriodMonth(selectedPeriod.value);
        await apiClient.post('/cash-flow-reports/generate', {
            period_month: periodMonth
        });
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Laporan Cash Flow berhasil di-generate',
            life: 3000
        });
        
        showGenerateDialog.value = false;
        selectedPeriod.value = null;
        loadData();
    } catch (error) {
        const message = error.response?.data?.message || 'Gagal generate laporan';
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: message,
            life: 5000
        });
    } finally {
        generating.value = false;
    }
};

const viewDetail = (id) => {
    router.push({ name: 'cash-flow_detail', params: { id } });
};

const confirmPublish = (report) => {
    reportToPublish.value = report;
    showPublishDialog.value = true;
};

const onPublish = async () => {
    if (!reportToPublish.value?.id) return;
    loading.value = true;
    try {
        await apiClient.patch(`/cash-flow-reports/${reportToPublish.value.id}/publish`);
        toast.add({ 
            severity: 'success', 
            summary: 'Berhasil', 
            detail: 'Laporan berhasil dipublish', 
            life: 2000 
        });
        loadData();
    } catch (error) {
        console.error('Error publishing:', error);
        toast.add({ 
            severity: 'error', 
            summary: 'Error', 
            detail: error?.response?.data?.message || 'Gagal publish laporan', 
            life: 3000 
        });
    } finally {
        showPublishDialog.value = false;
        reportToPublish.value = null;
        loading.value = false;
    }
};

const confirmDelete = (report) => {
    reportToDelete.value = report;
    showDeleteDialog.value = true;
};

const onDelete = async () => {
    if (!reportToDelete.value?.id) return;
    loading.value = true;
    try {
        await apiClient.delete(`/cash-flow-reports/${reportToDelete.value.id}`);
        toast.add({ 
            severity: 'success', 
            summary: 'Berhasil', 
            detail: 'Laporan berhasil dihapus', 
            life: 2000 
        });
        loadData();
    } catch (error) {
        console.error('Error deleting:', error);
        toast.add({ 
            severity: 'error', 
            summary: 'Error', 
            detail: 'Gagal menghapus laporan', 
            life: 3000 
        });
    } finally {
        showDeleteDialog.value = false;
        reportToDelete.value = null;
        loading.value = false;
    }
};

onMounted(() => {
    loadData();
});
</script>

<style scoped>
/* Enhanced dialog styling */
:deep(.generate-dialog .p-dialog-content),
:deep(.confirm-dialog .p-dialog-content) {
    padding: 1.5rem;
}

:deep(.generate-dialog .p-dialog-header),
:deep(.confirm-dialog .p-dialog-header) {
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid rgb(229 231 235);
}

:deep(.dark .generate-dialog .p-dialog-header),
:deep(.dark .confirm-dialog .p-dialog-header) {
    border-bottom-color: rgb(55 65 81);
}

:deep(.generate-dialog .p-dialog-footer),
:deep(.confirm-dialog .p-dialog-footer) {
    padding: 1rem 1.5rem;
    border-top: 1px solid rgb(229 231 235);
}

:deep(.dark .generate-dialog .p-dialog-footer),
:deep(.dark .confirm-dialog .p-dialog-footer) {
    border-top-color: rgb(55 65 81);
}

/* Calendar styling enhancement */
:deep(.p-calendar .p-inputtext) {
    padding: 0.75rem 1rem;
    font-size: 0.95rem;
}

:deep(.p-calendar .p-datepicker) {
    border-radius: 0.5rem;
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}
</style>