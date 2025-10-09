<script setup>
import apiClient from '@/axios';
import { getCurrentWeekRange } from '@/utils/dateUtils';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';

const transactions = ref(null);
const summary = ref(null);
const loading = ref(false);
const toast = useToast();

// Main table sorting states
const sortField = ref('entry_date');
const sortOrder = ref(-1); // -1 for descending, 1 for ascending

// COA modal states
const showCoaModal = ref(false);
const selectedCoaModal = ref(null);
const coaList = ref([]);
const coaLoading = ref(false);
const coaPage = ref(0);
const coaSearch = ref('');
const coaTotal = ref(0);
const coaSortField = ref('code');
const coaSortOrder = ref(1);
const coaRowsPerPage = ref(5);
const rowsPerPageOptions = ref([5, 10, 25, 50]);
const selectedCoaName = ref('');

// Initialize current week dates
const initializeDates = () => {
    const { monday, sunday } = getCurrentWeekRange();
    // Convert to Date objects for the calendar component
    filters.value.start_date = new Date(monday);
    filters.value.end_date = new Date(sunday);
    console.log('Initialized dates:', {
        start: filters.value.start_date,
        end: filters.value.end_date
    });
};

// Filter states
const filters = ref({
    status: 'all',
    account_id: null,
    search: '',
    start_date: null,
    end_date: null
});

// Status options
const statusOptions = ref([
    { label: 'Semua Status', value: 'all' },
    { label: 'Posted', value: 'posted' },
    { label: 'Draft', value: 'draft' }
]);

// Account options
const accountOptions = ref([{ label: 'All Accounts', value: null }]);

// Fetch COA List for modal
const fetchCoaList = async (page = 0, search = '') => {
    coaLoading.value = true;
    try {
        const params = {
            page: page + 1,
            per_page: coaRowsPerPage.value,
            search: search,
            sort: coaSortField.value,
            order: coaSortOrder.value === 1 ? 'asc' : 'desc'
        };

        const response = await apiClient.get('/accounts', { params });
        const accounts = response.data.data || response.data;

        if (!Array.isArray(accounts)) {
            throw new Error('Invalid accounts data format');
        }

        coaList.value = accounts;
        coaTotal.value = response.data.total || accounts.length;
    } catch (error) {
        console.error('Error fetching COA:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar akun',
            life: 3000
        });
    } finally {
        coaLoading.value = false;
    }
};

// COA Modal functions
const onCoaRowsPerPageChange = () => {
    coaPage.value = 0;
    fetchCoaList(0, coaSearch.value);
};

const onCoaPage = (event) => {
    coaPage.value = event.page;
    fetchCoaList(coaPage.value, coaSearch.value);
};

const onCoaSort = (event) => {
    coaSortField.value = event.sortField;
    coaSortOrder.value = event.sortOrder;
    fetchCoaList(coaPage.value, coaSearch.value);
};

const onCoaRowSelect = (event) => {
    selectedCoaModal.value = event.data;
};

const getCoaRowClass = (data) => {
    return selectedCoaModal.value && selectedCoaModal.value.id === data.id ? 'p-highlight' : '';
};

const openCoaModal = () => {
    selectedCoaModal.value = null;
    showCoaModal.value = true;
    fetchCoaList();
};

const closeCoaModal = () => {
    showCoaModal.value = false;
    selectedCoaModal.value = null;
};

const confirmCoa = () => {
    if (selectedCoaModal.value) {
        filters.value.account_id = selectedCoaModal.value.id;
        selectedCoaName.value = `${selectedCoaModal.value.code} - ${selectedCoaModal.value.name}`;
        showCoaModal.value = false;
        selectedCoaModal.value = null;
    }
};

// Watch untuk search COA
watch(coaSearch, (val) => {
    coaPage.value = 0;
    fetchCoaList(coaPage.value, val);
});

const getData = async () => {
    loading.value = true;
    try {
        // Ensure we have dates
        if (!filters.value.start_date || !filters.value.end_date) {
            console.log('No dates set, initializing dates...');
            initializeDates();
        }

        // Format dates for API
        const params = {
            status: filters.value.status,
            account_id: filters.value.account_id,
            search: filters.value.search,
            start_date: filters.value.start_date ? new Date(filters.value.start_date).toISOString().split('T')[0] : null,
            end_date: filters.value.end_date ? new Date(filters.value.end_date).toISOString().split('T')[0] : null
        };

        console.log('Request params:', params);

        const response = await apiClient.get('/reports/weekly-transactions', { params });
        console.log('API Response:', response.data); // For debugging
        transactions.value = Array.isArray(response.data.data) ? response.data.data : [];
        summary.value = response.data.summary || {
            total_debit: 0,
            total_credit: 0,
            total_transactions: 0,
            daily_trend: []
        };
    } catch (error) {
        console.error('Error fetching transactions:', error);
        console.error('Request parameters:', filters.value);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data transaksi', life: 3000 });
    } finally {
        loading.value = false;
    }
};

// Format currency
const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
};

// Format date
const formatDate = (value) => {
    if (!value) return '-';
    try {
        // Parse the ISO date string manually to avoid timezone issues
        const [datePart] = value.split('T');
        const [year, month, day] = datePart.split('-').map(Number);

        // Create date object using UTC components
        const date = new Date(Date.UTC(year, month - 1, day));

        if (isNaN(date.getTime())) return '-';

        return new Intl.DateTimeFormat('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    } catch (error) {
        console.error('Error formatting date:', error);
        return '-';
    }
};

// Sort handler for main table
const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    getData();
};

// Watch for filter changes
watch(
    filters,
    () => {
        getData();
    },
    { deep: true }
);

// Initialize data on component mount
onMounted(async () => {
    initializeDates();
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <!-- Header with consistent styling -->
            <header class="mb-6">
                <div class="flex items-center justify-between">
                    <div class="font-semibold text-xl">Laporan Transaksi Mingguan</div>
                </div>
            </header>

            <!-- Filters with consistent styling -->
            <div class="flex items-center justify-between mb-4">
                <div class="flex flex-wrap gap-4 items-end">
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium">Status</label>
                        <Dropdown v-model="filters.status" :options="statusOptions" optionLabel="label" optionValue="value" class="w-48" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium">Account</label>
                        <div class="flex gap-2 items-center">
                            <Button type="button" icon="pi pi-search" @click="openCoaModal" :loading="coaLoading" class="p-button-secondary w-64" :label="selectedCoaName || 'Pilih Account'" />
                            <Button
                                v-if="filters.account_id"
                                type="button"
                                icon="pi pi-times"
                                @click="
                                    filters.account_id = null;
                                    selectedCoaName = '';
                                "
                                class="p-button-danger p-button-text"
                            />
                        </div>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium">Search</label>
                        <InputText v-model="filters.search" placeholder="Nomor atau keterangan..." class="w-64" />
                    </div>
                </div>
            </div>

            <!-- Summary Cards with consistent styling -->
            <div class="grid grid-cols-4 gap-4 mb-6">
                <div class="bg-white rounded-lg shadow p-4 border border-gray-100">
                    <div class="text-gray-600 text-sm font-medium mb-2">Total Debit</div>
                    <div class="text-xl font-bold text-blue-600">{{ summary?.total_debit ? formatCurrency(summary.total_debit) : 'Rp 0' }}</div>
                </div>
                <div class="bg-white rounded-lg shadow p-4 border border-gray-100">
                    <div class="text-gray-600 text-sm font-medium mb-2">Total Credit</div>
                    <div class="text-xl font-bold text-green-600">{{ summary?.total_credit ? formatCurrency(summary.total_credit) : 'Rp 0' }}</div>
                </div>
                <div class="bg-white rounded-lg shadow p-4 border border-gray-100">
                    <div class="text-gray-600 text-sm font-medium mb-2">Saldo</div>
                    <div
                        class="text-xl font-bold"
                        :class="{
                            'text-blue-600': summary?.total_debit > summary?.total_credit,
                            'text-green-600': summary?.total_credit > summary?.total_debit,
                            'text-gray-600': summary?.total_debit === summary?.total_credit
                        }"
                    >
                        {{ summary ? formatCurrency(Math.abs(summary.total_debit - summary.total_credit)) : 'Rp 0' }}
                    </div>
                </div>
                <div class="bg-white rounded-lg shadow p-4 border border-gray-100">
                    <div class="text-gray-600 text-sm font-medium mb-2">Total Transaksi</div>
                    <div class="text-xl font-bold text-gray-800">{{ summary?.total_transactions || 0 }}</div>
                </div>
            </div>

            <!-- Transactions Table with consistent styling -->
            <DataTable
                :value="transactions"
                :loading="loading"
                dataKey="id"
                class="border rounded-lg overflow-hidden shadow-sm"
                :rowHover="true"
                :stripedRows="true"
                paginator
                :rows="10"
                :rowsPerPageOptions="[10, 25, 50]"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} transaksi"
                responsiveLayout="scroll"
                removableSort
                sortMode="single"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
            >
                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <h5 class="text-gray-600 mb-2">Tidak ada transaksi</h5>
                        <p class="text-sm text-gray-400">Tidak ada transaksi untuk periode yang dipilih.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center py-8">
                        <i class="pi pi-spin pi-spinner text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Memuat data transaksi...</p>
                    </div>
                </template>

                <Column header="No" class="text-base" :sortable="false" style="min-width: 4rem; max-width: 5rem">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 }}
                    </template>
                </Column>

                <Column field="entry_no" header="Nomor Transaksi" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_no || '-' }}
                    </template>
                </Column>

                <Column field="reference" header="Referensi" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        {{ slotProps.data.reference || '-' }}
                    </template>
                </Column>

                <Column field="entry_date" header="Tanggal" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        {{ formatDate(slotProps.data.entry_date) }}
                    </template>
                </Column>

                <Column field="account_name" header="Akun" style="min-width: 16rem">
                    <template #body="slotProps">
                        {{ (slotProps.data.account_code || '-') + ' - ' + (slotProps.data.account_name || '-') }}
                    </template>
                </Column>

                <Column field="debit" header="Debit" dataType="numeric" style="min-width: 12rem">
                    <template #body="slotProps">
                        <span class="font-semibold" :class="{ 'text-blue-600': slotProps.data.debit > 0 }">
                            {{ slotProps.data.debit > 0 ? formatCurrency(slotProps.data.debit) : '-' }}
                        </span>
                    </template>
                </Column>

                <Column field="credit" header="Credit" dataType="numeric" style="min-width: 12rem">
                    <template #body="slotProps">
                        <span class="font-semibold" :class="{ 'text-green-600': slotProps.data.credit > 0 }">
                            {{ slotProps.data.credit > 0 ? formatCurrency(slotProps.data.credit) : '-' }}
                        </span>
                    </template>
                </Column>

                <Column field="status" header="Status" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status ? slotProps.data.status.charAt(0).toUpperCase() + slotProps.data.status.slice(1) : '-'" :severity="slotProps.data.status === 'posted' ? 'success' : 'warning'" class="text-sm" />
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal COA -->
        <Dialog v-model:visible="showCoaModal" :style="{ width: '800px' }" header="Pilih COA" :modal="true">
            <div>
                <div class="flex justify-between items-center mb-4">
                    <InputText v-model="coaSearch" placeholder="Cari COA..." class="w-64" />
                    <Dropdown v-model="coaRowsPerPage" :options="rowsPerPageOptions" @change="onCoaRowsPerPageChange" class="w-32" />
                </div>

                <DataTable
                    :value="coaList"
                    v-model:selection="selectedCoaModal"
                    :loading="coaLoading"
                    dataKey="id"
                    :paginator="true"
                    :rows="coaRowsPerPage"
                    :totalRecords="coaTotal"
                    :lazy="true"
                    :sortField="coaSortField"
                    :sortOrder="coaSortOrder"
                    @sort="onCoaSort"
                    @page="onCoaPage"
                    selectionMode="single"
                    @row-select="onCoaRowSelect"
                    class="p-datatable-sm"
                    :rowClass="getCoaRowClass"
                    responsiveLayout="scroll"
                >
                    <Column field="code" header="Kode" sortable style="width: 30%">
                        <template #body="slotProps">
                            {{ slotProps.data.code }}
                        </template>
                    </Column>
                    <Column field="name" header="Nama" sortable style="width: 70%">
                        <template #body="slotProps">
                            {{ slotProps.data.name }}
                        </template>
                    </Column>
                </DataTable>

                <div class="flex justify-end gap-2 mt-4">
                    <Button label="Batal" icon="pi pi-times" @click="closeCoaModal" class="p-button-text" />
                    <Button label="Pilih" icon="pi pi-check" @click="confirmCoa" :disabled="!selectedCoaModal" autofocus />
                </div>
            </div>
        </Dialog>
    </div>
</template>
