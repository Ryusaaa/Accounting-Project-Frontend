<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Invoice" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'invoice_add' })" v-if="hasPermission('invoice.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="displayedData"
                :totalRecords="actualTotal"
                :lazy="false"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} invoice"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Invoice</h4>
                        <div class="flex gap-2 items-center">
                            <Dropdown v-model="statusFilter" :options="statusOptions" optionLabel="label" optionValue="value" placeholder="Filter Status" class="w-40" showClear />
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
                        <p class="text-gray-600">Data invoice tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="tanggal" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatDate(slotProps.data.tanggal) }}
                    </template>
                </Column>

                <Column field="no_invoice" header="No. Invoice" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="penawaran" header="Penawaran" sortable style="min-width: 12rem; white-space: nowrap" />

                <Column field="client" header="Client" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="pic" header="PIC" sortable style="min-width: 8rem; white-space: nowrap" />

                <Column field="status" header="Status" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag
                            :value="slotProps.data.status.toUpperCase()"
                            :severity="slotProps.data.status === 'unpaid' ? null : getStatusSeverity(slotProps.data.status)"
                            :style="slotProps.data.status === 'unpaid' ? 'background-color: #fff1a1 ; color: #c2b151; border-color: #eab308;' : ''"
                            class="text-xs font-semibold"
                        />
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 14rem; text-align: left; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <!-- Tombol Detail -->
                            <Button icon="pi pi-eye" outlined rounded severity="info" size="small" title="Lihat Detail" @click="router.push({ name: 'invoice_detail', params: { id: slotProps.data.id } })" v-if="hasPermission('invoice.detail')" />

                            <!-- Tombol Edit - hanya untuk draft -->
                            <Button
                                icon="pi pi-pencil"
                                outlined
                                rounded
                                severity="success"
                                size="small"
                                title="Edit Invoice"
                                @click="router.push({ name: 'invoice_edit', params: { id: slotProps.data.id } })"
                                v-if="hasPermission('invoice.edit') && slotProps.data.is_active && slotProps.data.status === 'draft'"
                            />

                            <!-- Tombol Release - hanya untuk draft -->
                            <Button
                                icon="pi pi-check"
                                outlined
                                rounded
                                severity="help"
                                size="small"
                                title="Release Invoice"
                                @click="confirmRelease(slotProps.data)"
                                v-if="hasPermission('invoice.release') && slotProps.data.is_active && slotProps.data.status === 'draft'"
                            />

                            <!-- Tombol Export PDF - hanya untuk yang berstatus PAID -->
                            <Button icon="pi pi-file-pdf" outlined rounded severity="secondary" size="small" title="Export PDF" @click="exportPDF(slotProps.data.id)" v-if="hasPermission('invoice.print') && slotProps.data.status === 'paid'" />

                            <!-- Tombol Delete - hanya untuk draft dan unpaid -->
                            <Button
                                icon="pi pi-trash"
                                outlined
                                rounded
                                severity="danger"
                                size="small"
                                title="Hapus Invoice"
                                @click="confirmDelete(slotProps.data)"
                                v-if="hasPermission('invoice.delete') && slotProps.data.is_active && slotProps.data.status !== 'paid'"
                            />
                        </div>

                        <!-- Status Nonaktif -->
                        <span v-if="!slotProps.data.is_active" class="text-xs text-red-500 block mt-1"> Nonaktif </span>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal Konfirmasi Hapus -->
        <Dialog v-model:visible="showConfirm" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle text-3xl text-orange-500" />
                <span v-if="invoiceToDelete">
                    Apakah anda yakin ingin menghapus invoice
                    <b>{{ invoiceToDelete.no_invoice }}</b
                    >?
                    <br />
                    <small class="text-gray-500">Aksi ini tidak dapat dibatalkan.</small>
                </span>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="showConfirm = false" />
                <Button label="Ya, Hapus" icon="pi pi-trash" severity="danger" @click="onDelete" :disabled="loading" />
            </template>
        </Dialog>

        <!-- Modal Konfirmasi Mark as Paid -->
        <Dialog v-model:visible="showConfirmPaid" :style="{ width: '450px' }" header="Konfirmasi Pembayaran" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-check-circle text-3xl text-green-500" />
                <span v-if="invoiceToPaid">
                    Apakah anda yakin ingin menandai invoice
                    <b>{{ invoiceToPaid.no_invoice }}</b> sebagai sudah dibayar?
                    <br />
                    <small class="text-gray-500">Status akan berubah menjadi PAID.</small>
                </span>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="showConfirmPaid = false" />
                <Button label="Ya, Tandai Sudah Dibayar" icon="pi pi-check" severity="success" @click="onPaid" :disabled="loading" />
            </template>
        </Dialog>

        <!-- Modal Konfirmasi Release -->
        <Dialog v-model:visible="showConfirmRelease" :style="{ width: '450px' }" header="Konfirmasi Release" :modal="true" :closable="true" @hide="showConfirmRelease = false">
            <div class="flex items-center gap-4">
                <i class="pi pi-check-circle text-3xl text-green-500" />
                <span v-if="invoiceToRelease">
                    Apakah anda yakin ingin merelease invoice
                    <b>{{ invoiceToRelease.no_invoice }}</b
                    >?
                    <br />
                    <small class="text-gray-500">Status akan berubah menjadi UNPAID setelah direlease dan invoice dapat dicetak.</small>
                </span>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="showConfirmRelease = false" />
                <Button label="Ya, Release" icon="pi pi-check" severity="success" @click="onRelease" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import axios from '@/axios';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref(null);
const invoiceData = ref([]);
const invoiceTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables
const sortField = ref(null);
const sortOrder = ref(null);

const statusOptions = [
    { label: 'Semua', value: null },
    { label: 'Paid', value: 'paid' },
    { label: 'Unpaid', value: 'unpaid' },
    { label: 'Overdue', value: 'overdue' },
    { label: 'Draft', value: 'draft' },
    { label: 'Void', value: 'void' }
];

// State modal confirm release
const showConfirmRelease = ref(false);
const invoiceToRelease = ref(null);

// Computed untuk data yang akan ditampilkan di DataTable
const displayedData = computed(() => {
    // Tampilkan semua invoice yang is_active !== 0 atau status void
    let filtered = invoiceData.value.filter((item) => item.is_active !== 0 || item.status === 'void');

    // Update status PAID jika remaining_payment === 0
    filtered = filtered.map((item) => {
        let updated = { ...item };
        const remaining = Number(updated.remaining_payment);
        if (!isNaN(remaining) && remaining === 0) {
            updated.status = 'paid';
        }
        return updated;
    });

    // Update status overdue jika sudah melewati jatuh tempo dan status masih unpaid
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Reset time to start of day for fair comparison
    filtered = filtered.map((item) => {
        // Cek status unpaid dan ada jatuh tempo (baik tipe hari atau date)
        if (item.status === 'unpaid') {
            let dueDate = null;
            if (item.jatuh_tempo_date) {
                dueDate = new Date(item.jatuh_tempo_date);
            } else if (item.tanggal_terbit && item.jatuh_tempo_days) {
                // Calculate due date from tanggal_terbit + jatuh_tempo_days
                dueDate = new Date(item.tanggal_terbit);
                dueDate.setDate(dueDate.getDate() + parseInt(item.jatuh_tempo_days, 10));
            }

            if (dueDate) {
                dueDate.setHours(0, 0, 0, 0); // Reset time for accurate date comparison
                if (now > dueDate) {
                    return { ...item, status: 'overdue' };
                }
            }
        }
        return item;
    });

    // Filter status di frontend
    if (statusFilter.value) {
        filtered = filtered.filter((item) => item.status === statusFilter.value);
    }

    // Filter search di frontend
    if (filters.value) {
        const searchLower = filters.value.toLowerCase();
        filtered = filtered.filter(
            (item) => item.no_invoice?.toLowerCase().includes(searchLower) || item.penawaran?.toLowerCase().includes(searchLower) || item.client?.toLowerCase().includes(searchLower) || item.pic?.toLowerCase().includes(searchLower)
        );
    }

    // Custom sort: draft first, then unpaid, then overdue, then others, then paid, then void at the end
    const statusOrder = {
        draft: 0,
        unpaid: 1,
        overdue: 2,
        // other statuses (not explicitly listed) will be 3
        paid: 4,
        void: 5
    };
    filtered.sort((a, b) => {
        const getOrder = (status) => (statusOrder[status] !== undefined ? statusOrder[status] : 3);
        const orderA = getOrder(a.status);
        const orderB = getOrder(b.status);
        if (orderA !== orderB) {
            return orderA - orderB;
        }
        return 0; // maintain original order for same status
    });

    return filtered;
});

// Total yang sebenarnya untuk pagination
const actualTotal = computed(() => displayedData.value.length);

const loadData = async () => {
    loading.value = true;
    try {
        const params = {
            page: pagination.value.page,
            per_page: pagination.value.rows,
            search: filters.value || undefined
        };

        const response = await axios.get('/invoices', { params });

        // Transform the data to include formatted penawaran and client info
        invoiceData.value = response.data.data.map((item) => ({
            ...item,
            penawaran: item.penawaran?.no_surat || '-',
            client: item.client_name || '-',
            pic: item.client_pic || '-',
            tanggal: item.tanggal_terbit,
            status: item.status || 'draft',
            is_active: item.is_active !== undefined ? item.is_active : true
        }));

        invoiceTotal.value = response.data.total;
    } catch (err) {
        console.error('❌ Error loading invoice data:', err);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data invoice',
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
    console.log('🔄 Sorting applied:', { field: sortField.value, order: sortOrder.value });
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    console.log('📄 Pagination changed:', { page: pagination.value.page, rows: pagination.value.rows });
};

// Debounce watch for search and filter
let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        console.log('🔍 Filters applied:', { search: filters.value, status: statusFilter.value });
    }, 300);
});

onMounted(() => {
    console.log('🚀 Component mounted, loading data...');
    loadData();
});

// State modal confirm delete
const showConfirm = ref(false);
const invoiceToDelete = ref(null);

// State modal confirm paid
const showConfirmPaid = ref(false);
const invoiceToPaid = ref(null);

const confirmDelete = (item) => {
    invoiceToDelete.value = item;
    showConfirm.value = true;
};

const confirmPaid = (item) => {
    invoiceToPaid.value = item;
    showConfirmPaid.value = true;
};

const confirmRelease = (item) => {
    invoiceToRelease.value = item;
    showConfirmRelease.value = true;
};

const onDelete = async () => {
    if (!invoiceToDelete.value?.id) return;
    loading.value = true;
    try {
        await axios.delete(`/invoices/${invoiceToDelete.value.id}`);
        await loadData(); // Reload the data after successful deletion

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Invoice berhasil dihapus',
            life: 2000
        });
    } catch (error) {
        console.error('Error deleting:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal menghapus invoice',
            life: 3000
        });
    } finally {
        showConfirm.value = false;
        invoiceToDelete.value = null;
        loading.value = false;
    }
};

const onPaid = async () => {
    if (!invoiceToPaid.value?.id) return;
    loading.value = true;
    try {
        await axios.patch(`/invoices/${invoiceToPaid.value.id}/paid`);
        await loadData(); // Reload the data after successful status update

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Invoice berhasil ditandai sebagai paid',
            life: 2000
        });
    } catch (error) {
        console.error('Error updating to paid:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal update status invoice',
            life: 3000
        });
    } finally {
        showConfirmPaid.value = false;
        invoiceToPaid.value = null;
        loading.value = false;
    }
};

const onRelease = async () => {
    if (!invoiceToRelease.value?.id) return;
    loading.value = true;
    try {
        // Use dedicated release endpoint
        await axios.patch(`/invoices/${invoiceToRelease.value.id}/release`);
        await loadData(); // Reload the data after successful release

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Invoice berhasil direlease',
            life: 2000
        });
    } catch (error) {
        console.error('Error releasing:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.response?.data?.message || 'Gagal release invoice',
            life: 3000
        });
    } finally {
        showConfirmRelease.value = false;
        invoiceToRelease.value = null;
        loading.value = false;
    }
};

const getStatusSeverity = (status) => {
    switch (status) {
        case 'paid':
            return 'success';
        case 'unpaid':
            return 'warning';
        case 'overdue':
            return 'danger';
        case 'draft':
            return 'secondary';
        case 'void':
            return 'danger';
        default:
            return 'info';
    }
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID');
};

const exportPDF = async (id) => {
    try {
        loading.value = true;

        // Get the base URL and token
        const token = localStorage.getItem('token');
        const baseURL = axios.defaults.baseURL;

        // Make request with proper headers and response type
        const response = await axios.get(`/invoices/${id}/export-pdf`, {
            responseType: 'blob', // Important: specify blob for PDF
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/pdf'
            },
            timeout: 30000 // 30 seconds timeout for PDF generation
        });

        // Check if response is actually a PDF
        const contentType = response.headers['content-type'];
        if (contentType && contentType.includes('application/json')) {
            // If we got JSON back, it's likely an error
            const text = await response.data.text();
            const errorData = JSON.parse(text);
            throw new Error(errorData.message || 'Terjadi kesalahan saat generate PDF');
        }

        // Create blob and download link
        const blob = new Blob([response.data], {
            type: 'application/pdf'
        });

        const fileURL = window.URL.createObjectURL(blob);

        // Get invoice data to create proper filename
        const invoiceResponse = await axios.get(`/invoices/${id}`);
        const invoiceNumber = invoiceResponse.data.no_invoice || id;

        // Sanitize filename
        const sanitizedFilename = invoiceNumber.replace(/[/\\:*?"<>|]/g, '-');

        // Create and trigger download
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `invoice-${sanitizedFilename}.pdf`;
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(fileURL);

        toast.add({
            severity: 'success',
            summary: 'Export PDF',
            detail: 'File PDF berhasil diunduh',
            life: 3000
        });
    } catch (error) {
        console.error('Error exporting PDF:', error);

        let errorMessage = 'Gagal mengexport PDF';

        // Handle different types of errors
        if (error.response) {
            // Server responded with error status
            if (error.response.status === 404) {
                errorMessage = 'Invoice tidak ditemukan';
            } else if (error.response.status === 403) {
                errorMessage = 'Tidak memiliki akses untuk export PDF';
            } else if (error.response.status === 500) {
                errorMessage = 'Terjadi kesalahan server saat generate PDF';
            } else if (error.response.data) {
                try {
                    // Try to parse error response
                    let errorData = error.response.data;
                    if (errorData instanceof Blob) {
                        const text = await errorData.text();
                        errorData = JSON.parse(text);
                    }
                    errorMessage = errorData.message || errorData.error || errorMessage;
                } catch (parseError) {
                    console.error('Could not parse error response:', parseError);
                }
            }
        } else if (error.request) {
            // Request was made but no response received
            errorMessage = 'Tidak dapat terhubung ke server';
        } else if (error.code === 'ECONNABORTED') {
            errorMessage = 'Request timeout - PDF generation memakan waktu terlalu lama';
        }

        toast.add({
            severity: 'error',
            summary: 'Error Export PDF',
            detail: errorMessage,
            life: 5000
        });
    } finally {
        loading.value = false;
    }
};
</script>
