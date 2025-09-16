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
                            <Dropdown
                                v-model="statusFilter"
                                :options="[
                                    { label: 'Semua Status', value: 'all' },
                                    { label: 'Unvalidated', value: 'unvalidated' },
                                    { label: 'Validated', value: 'validated' },
                                    { label: 'Void', value: 'void' }
                                ]"
                                optionLabel="label"
                                optionValue="value"
                                placeholder="Filter Status"
                                class="w-48"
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
                        <p class="text-gray-600">Data Pembayaran tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Pembayaran. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="tanggal_pembayaran" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ slotProps.data.tanggal_pembayaran ? new Date(slotProps.data.tanggal_pembayaran).toLocaleDateString('id-ID') : '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="no_transaksi" header="Nomor Transaksi" sortable style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ slotProps.data.no_transaksi || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="invoice" header="Invoice" sortable style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-medium">
                                {{ slotProps.data.invoice?.no_invoice || '-' }}
                            </span>
                        </div>
                    </template>
                </Column>

                <Column field="jumlah_pembayaran" header="Besaran" sortable style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-semibold text-green-600 dark:text-green-400">
                                {{ formatCurrency(slotProps.data.jumlah_pembayaran) }}
                            </span>
                        </div>
                    </template>
                </Column>

                <Column field="client" header="Customer" sortable style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <div v-if="slotProps.data.client" class="flex flex-col">
                                <span class="font-medium">{{ slotProps.data.client.name }}</span>
                                <span class="text-xs text-gray-500 dark:text-gray-400">{{ slotProps.data.client.code }}</span>
                            </div>
                            <span v-else>-</span>
                        </div>
                    </template>
                </Column>

                <Column header="Status" style="min-width: 6rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <Tag :value="statusLabels[slotProps.data.status] || slotProps.data.status" :severity="statusSeverity[slotProps.data.status] || 'info'" />
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex items-center gap-2">
                            <Button
                                icon="pi pi-eye"
                                outlined
                                rounded
                                severity="info"
                                class="p-button-sm"
                                title="Lihat"
                                @click="
                                    () => {
                                        console.log('Button clicked');
                                        console.log('Route params:', { name: 'pembayaran_detail', params: { id: slotProps.data.id } });
                                        router.push({ name: 'pembayaran_detail', params: { id: slotProps.data.id } });
                                    }
                                "
                                v-if="hasPermission('pembayaran.detail')"
                            />
                            <!-- Buttons for unvalidated status -->
                            <template v-if="slotProps.data.status === 'unvalidated'">
                                <Button
                                    icon="pi pi-pencil"
                                    outlined
                                    rounded
                                    severity="success"
                                    class="p-button-sm"
                                    title="Edit"
                                    @click="router.push({ name: 'pembayaran_edit', params: { id: slotProps.data.id } })"
                                    v-if="hasPermission('pembayaran.edit')"
                                />
                                <Button icon="pi pi-check" outlined rounded severity="success" class="p-button-sm" title="Validasi" @click="validatePayment(slotProps.data)" v-if="hasPermission('pembayaran.edit')" />
                                <Button icon="pi pi-trash" outlined rounded severity="danger" class="p-button-sm" title="Hapus" @click="confirmDeactivate(slotProps.data)" v-if="hasPermission('pembayaran.delete')" />
                            </template>
                            <!-- Buttons for validated status -->
                            <template v-if="slotProps.data.status === 'validated'">
                                <Button icon="pi pi-trash" outlined rounded severity="danger" class="p-button-sm" title="Nonaktifkan" @click="confirmDeactivate(slotProps.data)" v-if="hasPermission('pembayaran.delete')" />
                            </template>
                            <!-- No additional buttons for void status - only detail view is available -->
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal Konfirmasi Nonaktif -->
        <Dialog v-model:visible="showConfirm" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="paymentToDeactivate">
                    Apakah anda yakin ingin menonaktifkan pembayaran <b>{{ paymentToDeactivate.no_transaksi }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button :label="'Ya, Nonaktifkan'" icon="pi pi-check" severity="danger" @click="onDeactivate" :disabled="loading" />
            </template>
        </Dialog>

        <!-- Modal Konfirmasi Validasi -->
        <Dialog v-model:visible="showConfirmValidate" :style="{ width: '450px' }" header="Konfirmasi Validasi" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-check-circle text-3xl text-green-500" />
                <span v-if="paymentToValidate">
                    Apakah anda yakin ingin memvalidasi pembayaran <b>{{ paymentToValidate.no_transaksi }}</b
                    >?
                    <br />
                    <small class="text-gray-500">Status akan berubah menjadi VALIDATED setelah divalidasi.</small>
                </span>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="showConfirmValidate = false" />
                <Button label="Ya, Validasi" icon="pi pi-check" severity="success" @click="onValidate" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const statusLabels = {
    validated: 'Validated',
    unvalidated: 'Unvalidated',
    pending: 'Pending',
    rejected: 'Rejected',
    inactive: 'Inactive',
    void: 'Void'
};

const statusSeverity = {
    validated: 'success', // hijau
    pending: 'warning', // kuning
    rejected: 'danger', // merah
    inactive: 'secondary', // abu-abu
    void: 'danger' // merah untuk void
};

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

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref('all'); // Filter status: 'all', 'validated', 'unvalidated', 'void'
const dateRange = ref(null);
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
    date.setHours(12, 0, 0, 0);

    return date >= start && date <= end;
};

// Filter data berdasarkan date range (fallback client-side)
const filteredPaymentData = computed(() => {
    let data = paymentData.value;

    // Filter by status
    if (statusFilter.value !== 'all') {
        data = data.filter((payment) => payment.status === statusFilter.value);
    }

    // Filter date range
    if (dateRange.value && dateRange.value.length === 2) {
        const startDate = dateRange.value[0];
        const endDate = dateRange.value[1];
        data = data.filter((payment) => {
            return isDateInRange(payment.tanggal_pembayaran, startDate, endDate);
        });
    }

    // Filter search
    if (filters.value) {
        const search = filters.value.toLowerCase();
        data = data.filter(
            (payment) =>
                (payment.no_transaksi && payment.no_transaksi.toLowerCase().includes(search)) ||
                (payment.invoice?.no_invoice && payment.invoice.no_invoice.toLowerCase().includes(search)) ||
                (payment.client?.name && payment.client.name.toLowerCase().includes(search)) ||
                (payment.client?.code && payment.client.code.toLowerCase().includes(search))
        );
    }

    // Sort data by status priority
    data.sort((a, b) => {
        const statusPriority = {
            unvalidated: 1,
            validated: 2,
            void: 3
        };
        return (statusPriority[a.status] || 999) - (statusPriority[b.status] || 999);
    });

    return data;
});

// Grand total amount
const grandTotalAmount = computed(() => {
    return filteredPaymentData.value.reduce((sum, payment) => sum + (Number(payment.jumlah_pembayaran) || 0), 0);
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
        const params = {
            page: pagination.value.page,
            per_page: pagination.value.rows,
            search: filters.value || undefined
        };

        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

        if (sortField.value) {
            params.sort_by = sortField.value;
            params.sort_order = sortOrder.value === 1 ? 'asc' : 'desc';
        }

        console.log('API Request params:', params);

        const response = await apiClient.get('/pembayaran', { params });

        console.log('API Response:', response.data);

        // Handle different response structures
        if (response.data.data) {
            // Paginated response
            paymentData.value = response.data.data;
            paymentTotal.value = response.data.total || response.data.data.length;
        } else if (Array.isArray(response.data)) {
            // Direct array response
            paymentData.value = response.data;
            paymentTotal.value = response.data.length;
        } else {
            // Single object or other structure
            paymentData.value = [response.data];
            paymentTotal.value = 1;
        }

        console.log('Payment Data:', paymentData.value);
        console.log('Payment Total:', paymentTotal.value);
    } catch (error) {
        console.error('Error fetching data:', error);
        console.error('Error response:', error.response?.data);

        paymentData.value = [];
        paymentTotal.value = 0;

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `Gagal memuat data pembayaran: ${error.response?.data?.message || error.message}`,
            life: 5000
        });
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
    [filters, dateRange, statusFilter],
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

// State modal nonaktif dan validasi
const showConfirm = ref(false);
const showConfirmValidate = ref(false);
const paymentToDeactivate = ref(null);
const paymentToValidate = ref(null);

const confirmDeactivate = (payment) => {
    paymentToDeactivate.value = {
        id: payment.id,
        no_transaksi: payment.no_transaksi,
        status: payment.status,
        is_active: true
    };
    showConfirm.value = true;
};

const confirmValidate = (payment) => {
    paymentToValidate.value = {
        id: payment.id,
        no_transaksi: payment.no_transaksi
    };
    showConfirmValidate.value = true;
};

const onDeactivate = async () => {
    if (!paymentToDeactivate.value?.id) return;
    try {
        console.log('Attempting to process payment:', paymentToDeactivate.value);

        // Gunakan DELETE endpoint untuk kedua kasus (void dan delete)
        // Controller akan menangani perbedaan logika berdasarkan status
        const response = await apiClient.delete(`/pembayaran/${paymentToDeactivate.value.id}`);

        const message = paymentToDeactivate.value.status === 'validated' ? 'Pembayaran berhasil di-void' : 'Pembayaran berhasil dihapus';

        toast.add({ severity: 'success', summary: 'Berhasil', detail: message, life: 2000 });
        console.log('Response:', response);
        getData(); // Refresh data setelah berhasil
    } catch (error) {
        console.error('Error processing payment:', error);
        console.error('Error response:', error.response);
        console.error('Error status:', error.response?.status);
        console.error('Error data:', error.response?.data);
        console.error('Error message:', error.message);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || error.message || 'Gagal memproses pembayaran',
            life: 3000
        });
    } finally {
        showConfirm.value = false;
        paymentToDeactivate.value = null;
    }
};

const validatePayment = async (payment) => {
    confirmValidate(payment);
};

const onValidate = async () => {
    if (!paymentToValidate.value?.id) return;
    try {
        await apiClient.patch(`/pembayaran/${paymentToValidate.value.id}/validate`);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Pembayaran berhasil divalidasi',
            life: 2000
        });
        showConfirmValidate.value = false;
        paymentToValidate.value = null;
        getData(); // Refresh data setelah validasi berhasil
    } catch (error) {
        console.error('Error validating payment:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memvalidasi pembayaran',
            life: 3000
        });
    }
};

const downloadPaymentProof = async (payment) => {
    if (!payment.id) return;
    try {
        const response = await apiClient.get(`/pembayaran/${payment.id}/download-bukti`, {
            responseType: 'blob'
        });

        // Get file extension from Content-Type header
        const contentType = response.headers['content-type'];
        let extension = '.pdf'; // default extension

        if (contentType) {
            if (contentType.includes('image/jpeg')) extension = '.jpg';
            else if (contentType.includes('image/png')) extension = '.png';
            else if (contentType.includes('image/gif')) extension = '.gif';
            else if (contentType.includes('application/pdf')) extension = '.pdf';
        }

        const url = window.URL.createObjectURL(new Blob([response.data], { type: contentType }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `bukti-pembayaran-${payment.no_transaksi}${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error downloading file:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengunduh file',
            life: 3000
        });
    }
};
</script>
