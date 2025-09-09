<script setup>
import apiClient from '@/axios';
import { PaymentService } from '@/service/PaymentService';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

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
        const params = {
            search: filters.value,
            is_active: 1
        };

        // Add date range parameters
        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

        const response = await apiClient.get('/payments/export', {
            params: { ...params, format: 'excel' },
            responseType: 'blob'
        });
        downloadFile(response.data, 'daftar-pembayaran.xlsx');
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
        const params = {
            search: filters.value,
            is_active: 1
        };

        // Add date range parameters
        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

        const response = await apiClient.get('/payments/export', {
            params: { ...params, format: 'pdf' },
            responseType: 'blob'
        });
        downloadFile(response.data, 'daftar-pembayaran.pdf');
        toast.add({ severity: 'success', summary: 'Export PDF', detail: 'File berhasil diunduh', life: 2000 });
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Export PDF', detail: 'Gagal export PDF', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const dateRange = ref(null); // Array [startDate, endDate]
const paymentData = ref([]);
const paymentTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables (server-side)
const sortField = ref(null);
const sortOrder = ref(null);

// Format date for API (YYYY-MM-DD)
const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

// Check if date is in range
const isDateInRange = (dateStr, startDate, endDate) => {
    if (!dateStr || !startDate || !endDate) return true;
    const date = new Date(dateStr);
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Set time to start/end of day for accurate comparison
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    date.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues

    return date >= start && date <= end;
};

// Filter data berdasarkan date range (fallback client-side)
const filteredPaymentData = computed(() => {
    let data = paymentData.value;

    // Filter date range
    if (dateRange.value && dateRange.value.length === 2) {
        const startDate = dateRange.value[0];
        const endDate = dateRange.value[1];
        data = data.filter((payment) => {
            return isDateInRange(payment.payment_date, startDate, endDate);
        });
    }

    // Filter search
    if (filters.value) {
        const search = filters.value.toLowerCase();
        data = data.filter(
            (payment) =>
                (payment.transaction_no && payment.transaction_no.toLowerCase().includes(search)) ||
                (payment.invoice_no && payment.invoice_no.toLowerCase().includes(search)) ||
                (payment.customer?.name && payment.customer.name.toLowerCase().includes(search)) ||
                (payment.customer?.code && payment.customer.code.toLowerCase().includes(search))
        );
    }

    return data;
});

// Grand total amount
const grandTotalAmount = computed(() => {
    return filteredPaymentData.value.reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
});

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const getData = async () => {
    loading.value = true;
    try {
        // Using dummy data for testing
        const dummyData = PaymentService.getPaymentData();
        paymentData.value = dummyData;
        paymentTotal.value = dummyData.length;
    } catch (error) {
        console.error('Error:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data pembayaran', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1;
    getData();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    getData();
};

// debounce watch
let searchTimeout = null;
watch(
    [filters, dateRange],
    () => {
        if (searchTimeout) clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            pagination.value.page = 1;
            getData();
        }, 300);
    },
    { deep: true }
);

onMounted(() => {
    getData();
});

// State modal nonaktif
const showConfirm = ref(false);
const paymentToDeactivate = ref(null);

const confirmDeactivate = (payment) => {
    paymentToDeactivate.value = {
        id: payment.id,
        transaction_no: payment.transaction_no,
        is_active: true
    };
    showConfirm.value = true;
};

const onDeactivate = async () => {
    if (!paymentToDeactivate.value?.id) return;
    try {
        await apiClient.patch(`/payments/${paymentToDeactivate.value.id}/deactivate`);
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembayaran dinonaktifkan', life: 2000 });
        getData();
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal menonaktifkan pembayaran', life: 3000 });
    } finally {
        showConfirm.value = false;
        paymentToDeactivate.value = null;
    }
};

// Show payment proof modal
const showProofModal = ref(false);
const selectedProof = ref(null);

const viewPaymentProof = (payment) => {
    if (payment.payment_proof) {
        selectedProof.value = {
            url: payment.payment_proof,
            transaction_no: payment.transaction_no
        };
        showProofModal.value = true;
    }
};

const downloadPaymentProof = (payment) => {
    if (payment.payment_proof) {
        const link = document.createElement('a');
        link.href = payment.payment_proof;
        link.download = `bukti-pembayaran-${payment.transaction_no}`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'pembayaran_add' })" v-if="hasPermission('pembayaran.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="filteredPaymentData"
                :totalRecords="paymentTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} baris"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Pembayaran</h4>
                        <div class="flex flex-wrap gap-2 items-center">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
                            </IconField>
                            <Button label="Export PDF" icon="pi pi-file-pdf" class="p-button-danger" @click="exportPDF" :disabled="loading" />
                            <Button label="Export Excel" icon="pi pi-file-excel" class="p-button-success" @click="exportExcel" :disabled="loading" />
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center">Data pembayaran tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Pembayaran. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="payment_date" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.payment_date ? new Date(slotProps.data.payment_date).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>

                <Column field="transaction_no" header="Nomor Transaksi" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="invoice_no" header="Invoice" sortable style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <span class="font-medium text-blue-600 dark:text-blue-400">{{ slotProps.data.invoice_no || '-' }}</span>
                    </template>
                </Column>

                <Column field="amount" header="Besaran" sortable style="min-width: 9rem; text-align: right; white-space: nowrap">
                    <template #body="slotProps">
                        <span class="font-semibold text-green-600 dark:text-green-400">
                            {{ formatCurrency(slotProps.data.amount) }}
                        </span>
                    </template>
                </Column>

                <Column field="customer" header="Customer" sortable style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div v-if="slotProps.data.customer" class="flex flex-col">
                            <span class="font-medium">{{ slotProps.data.customer.name }}</span>
                            <span class="text-xs text-gray-500 dark:text-gray-400">{{ slotProps.data.customer.code }}</span>
                        </div>
                        <span v-else>-</span>
                    </template>
                </Column>

                <Column field="payment_proof" header="Bukti Pembayaran" style="min-width: 10rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        <div v-if="slotProps.data.payment_proof" class="flex gap-1 justify-center">
                            <Button icon="pi pi-eye" outlined rounded size="small" class="p-button-info p-button-sm" title="Lihat Bukti" @click="viewPaymentProof(slotProps.data)" />
                            <Button icon="pi pi-download" outlined rounded size="small" class="p-button-success p-button-sm" title="Download" @click="downloadPaymentProof(slotProps.data)" />
                        </div>
                        <span v-else class="text-xs text-gray-400">Tidak ada</span>
                    </template>
                </Column>

                <Column header="Status" style="min-width: 6rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.is_active ? 'Aktif' : 'Nonaktif'" :severity="slotProps.data.is_active ? 'success' : 'danger'" />
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        <Button
                            icon="pi pi-pencil"
                            outlined
                            rounded
                            severity="success"
                            class="p-button-text p-button-sm mr-2"
                            title="Edit"
                            @click="router.push({ name: 'pembayaran_edit', params: { id: slotProps.data.id } })"
                            v-if="hasPermission('pembayaran.edit') && slotProps.data.is_active"
                        />
                        <Button
                            icon="pi pi-trash"
                            outlined
                            rounded
                            severity="danger"
                            class="p-button-text p-button-sm"
                            title="Nonaktifkan"
                            @click="confirmDeactivate(slotProps.data)"
                            v-if="hasPermission('pembayaran.delete') && slotProps.data.is_active"
                        />
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal Konfirmasi Nonaktif -->
        <Dialog
            :visible="showConfirm"
            :style="{ width: '450px' }"
            header="Konfirmasi Nonaktifkan"
            :modal="true"
            :closable="true"
            @hide="
                () => {
                    showConfirm = false;
                }
            "
        >
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="paymentToDeactivate">
                    Apakah anda yakin ingin menonaktifkan pembayaran <b>{{ paymentToDeactivate.transaction_no }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button :label="'Ya, Nonaktifkan'" icon="pi pi-check" @click="onDeactivate" :disabled="loading" />
            </template>
        </Dialog>

        <!-- Modal Bukti Pembayaran -->
        <Dialog
            :visible="showProofModal"
            :style="{ width: '600px' }"
            header="Bukti Pembayaran"
            :modal="true"
            :closable="true"
            @hide="
                () => {
                    showProofModal = false;
                    selectedProof = null;
                }
            "
        >
            <div v-if="selectedProof" class="text-center">
                <h5 class="mb-4">{{ selectedProof.transaction_no }}</h5>
                <img :src="selectedProof.url" :alt="`Bukti pembayaran ${selectedProof.transaction_no}`" class="max-w-full h-auto rounded-lg shadow-md" style="max-height: 400px" />
            </div>
            <template #footer>
                <Button label="Tutup" icon="pi pi-times" text @click="showProofModal = false" />
                <Button label="Download" icon="pi pi-download" @click="downloadPaymentProof({ payment_proof: selectedProof?.url, transaction_no: selectedProof?.transaction_no })" />
            </template>
        </Dialog>
    </div>
</template>
