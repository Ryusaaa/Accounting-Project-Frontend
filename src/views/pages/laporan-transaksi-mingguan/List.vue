<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const transactions = ref(null);
const summary = ref(null);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Filter states
const filters = ref({
    status: 'all',
    type: 'all',
    client_id: null
});

// Status options
const statusOptions = ref([
    { label: 'Semua Status', value: 'all' },
    { label: 'Belum Dibayar', value: 'unpaid' },
    { label: 'Lunas', value: 'paid' },
    { label: 'Void', value: 'void' }
]);

// Type options
const typeOptions = ref([
    { label: 'Semua Tipe', value: 'all' },
    { label: 'Invoice', value: 'invoice' },
    { label: 'Pembayaran', value: 'payment' }
]);

const getData = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/reports/weekly-transactions', {
            params: {
                status: filters.value.status,
                type: filters.value.type,
                client_id: filters.value.client_id || undefined
            }
        });
        transactions.value = response.data.data;
        summary.value = response.data.summary;
    } catch (error) {
        console.error(error);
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
    return new Date(value).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

// Watch for filter changes
watch(filters, () => {
    getData();
}, { deep: true });

// Initialize data on component mount
onMounted(() => {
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
                        <label class="text-sm font-medium">Tipe Transaksi</label>
                        <Dropdown v-model="filters.type" :options="typeOptions" optionLabel="label" optionValue="value" class="w-48" />
                    </div>
                </div>
            </div>

            <!-- Summary Cards with consistent styling -->
            <div class="grid grid-cols-3 gap-4 mb-6">
                <div class="bg-white rounded-lg shadow p-4 border border-gray-100">
                    <div class="text-gray-600 text-sm font-medium mb-2">Total Invoice</div>
                    <div class="text-xl font-bold text-blue-600">{{ summary?.total_invoice ? formatCurrency(summary.total_invoice) : 'Rp 0' }}</div>
                </div>
                <div class="bg-white rounded-lg shadow p-4 border border-gray-100">
                    <div class="text-gray-600 text-sm font-medium mb-2">Total Pembayaran</div>
                    <div class="text-xl font-bold text-green-600">{{ summary?.total_payment ? formatCurrency(summary.total_payment) : 'Rp 0' }}</div>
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
                paginator
                :rows="10"
                :rowsPerPageOptions="[10, 20, 50]"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} transaksi"
                responsiveLayout="scroll"
                class="border rounded-lg overflow-hidden shadow-sm"
                :rowHover="true"
                :stripedRows="true"
                :sortField="'date'"
                :sortOrder="-1"
                tableStyle="min-width:100%"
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

                <Column header="No" class="text-base" style="min-width: 5rem; max-width: 5rem;">
                    <template #body="slotProps">
                        <span class="text-base">{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="number" header="Nomor Transaksi" sortable class="text-base" style="min-width: 12rem">
                    <template #body="slotProps">
                        <span class="text-base">{{ slotProps.data.number }}</span>
                    </template>
                </Column>
                <Column field="date" header="Tanggal" sortable class="text-base" style="min-width: 14rem">
                    <template #body="slotProps">
                        <span class="text-base">{{ formatDate(slotProps.data.date) }}</span>
                    </template>
                </Column>
                <Column field="client_name" header="Client" sortable class="text-base" style="min-width: 16rem">
                    <template #body="slotProps">
                        <span class="text-base">{{ slotProps.data.client_name }}</span>
                    </template>
                </Column>
                <Column field="type" header="Tipe" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <span class="text-base">{{ slotProps.data.type }}</span>
                    </template>
                </Column>
                <Column field="amount" header="Jumlah" sortable class="text-base" style="min-width: 14rem">
                    <template #body="slotProps">
                        <span class="text-base font-semibold">{{ formatCurrency(slotProps.data.amount) }}</span>
                    </template>
                </Column>
                <Column field="status" header="Status" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status.charAt(0).toUpperCase() + slotProps.data.status.slice(1)" 
                             :class="{
                                'bg-gray-100 text-gray-700': slotProps.data.status === 'draft',
                                'bg-green-100 text-green-700': slotProps.data.status === 'validated',
                                'bg-blue-100 text-blue-700': slotProps.data.status === 'unvalidated',
                                'bg-yellow-100 text-yellow-700': slotProps.data.status === 'unpaid',
                                'bg-red-100 text-red-700': slotProps.data.status === 'void'
                             }"
                             class="text-base font-medium px-4 py-1.5 rounded-full" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>
