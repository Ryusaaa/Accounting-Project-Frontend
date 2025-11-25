<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Invoice" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'invoice_add' })" v-if="hasPermission('invoice.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="invoiceData"
                :totalRecords="invoiceTotal"
                :lazy="true"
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

                <Column field="client_name" header="Client" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="client_pic" header="PIC" sortable style="min-width: 8rem; white-space: nowrap" />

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

                            <!-- Tombol Export PDF Draft - untuk draft, buka di tab baru -->
                            <Button 
                                icon="pi pi-file-pdf" 
                                outlined 
                                rounded 
                                severity="secondary" 
                                size="small" 
                                title="Export PDF Draft" 
                                @click="exportPDF(slotProps.data.id)" 
                                v-if="hasPermission('invoice.print') && slotProps.data.status === 'draft'" 
                            />

                            <!-- Tombol Preview PDF Bertanda Tangan - untuk yang sudah release -->
                            <Button
                                v-if="hasPermission('invoice.detail') && slotProps.data.status !== 'draft' && slotProps.data.status !== 'void'"
                                icon="pi pi-file-pdf"
                                outlined
                                rounded
                                severity="warning"
                                size="small"
                                title="Preview PDF Bertanda Tangan"
                                @click="previewSignedPdf(slotProps.data.id)"
                            />

                            <!-- Tombol Delete - hanya untuk draft dan unpaid -->
                            <Button
                                icon="pi pi-trash"
                                outlined
                                rounded
                                severity="danger"
                                size="small"
                                title="Hapus Invoice"
                                @click="confirmDelete(slotProps.data)"
                                v-if="hasPermission('invoice.delete') && slotProps.data.is_active && slotProps.data.status !== 'paid' && slotProps.data.status !== 'void'"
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

        <!-- Modal Konfirmasi Release dengan Upload PDF -->
        <Dialog v-model:visible="showConfirmRelease" :style="{ width: '550px' }" header="Release Invoice" :modal="true" :closable="true">
            <div class="space-y-4">
                <!-- Info -->
                <div class="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <i class="pi pi-info-circle text-xl text-blue-600 mt-1" />
                    <div class="text-sm text-blue-800">
                        <p class="font-medium mb-1">Langkah-langkah Release Invoice:</p>
                        <ol class="list-decimal list-inside space-y-1 ml-2">
                            <li>Export PDF invoice terlebih dahulu</li>
                            <li>Cetak dan tandatangani dokumen tersebut</li>
                            <li>Scan dokumen yang sudah ditandatangani</li>
                            <li>Upload file PDF hasil scan di bawah ini</li>
                        </ol>
                    </div>
                </div>

                <!-- Invoice Info -->
                <div v-if="invoiceToRelease" class="p-3 bg-gray-50 rounded-lg border">
                    <p class="text-sm text-gray-600 mb-1">Invoice yang akan direlease:</p>
                    <p class="font-semibold text-gray-900">{{ invoiceToRelease.no_invoice }}</p>
                </div>

                <!-- File Upload -->
                <div class="space-y-2">
                    <label class="block text-sm font-medium text-gray-700"> Upload PDF Bertanda Tangan <span class="text-red-500">*</span> </label>
                    <input
                        ref="signedPdfInput"
                        type="file"
                        accept="application/pdf"
                        @change="onSignedPdfChange"
                        class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-gray-300 rounded-lg"
                    />
                    <p class="text-xs text-gray-500">Format: PDF, Max: 10MB</p>

                    <!-- File Preview -->
                    <div v-if="signedPdfFile" class="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded">
                        <i class="pi pi-file-pdf text-red-500"></i>
                        <span class="text-sm text-gray-700 flex-1">{{ signedPdfFile.name }}</span>
                        <span class="text-xs text-gray-500">{{ formatFileSize(signedPdfFile.size) }}</span>
                        <Button icon="pi pi-times" text rounded severity="danger" size="small" @click="removeSignedPdf" />
                    </div>

                    <!-- Error message -->
                    <p v-if="uploadError" class="text-xs text-red-500 mt-1">
                        <i class="pi pi-exclamation-circle mr-1"></i>
                        {{ uploadError }}
                    </p>
                </div>
            </div>

            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="cancelRelease" :disabled="loading" />
                <Button label="Release Invoice" icon="pi pi-check" severity="success" @click="onRelease" :disabled="!signedPdfFile || loading" :loading="loading" />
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

import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref(null);
const invoiceData = ref([]);
const invoiceTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();
const signedPdfInput = ref(null);
const signedPdfFile = ref(null);
const uploadError = ref('');

// Sorting variables
const sortField = ref('created_at'); // Default sort by created_at (newest first)
const sortOrder = ref(-1); // -1 for descending, 1 for ascending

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

// Remove displayedData computed since filtering is handled by backend

const loadData = async () => {
    loading.value = true;
    try {
        const params = {
            page: pagination.value.page,
            per_page: pagination.value.rows,
            search: filters.value ? filters.value.trim() : null,
            status: statusFilter.value || null,
            sort: sortField.value,
            order: sortOrder.value === 1 ? 'asc' : 'desc'
        };

        const response = await axios.get('/invoices', { params });

        // Transform data - PERBAIKAN MAPPING PIC
        invoiceData.value = response.data.data.map((item) => ({
            id: item.id,
            tanggal: item.tanggal_terbit,
            no_invoice: item.no_invoice,
            penawaran: item.penawaran?.no_surat || '-',
            client_name: item.client_name || '-',
            // Ambil dari client_pic yang sudah berisi perusahaan dari client
            client_pic: item.client_pic || '-',
            status: item.status || 'draft',
            is_active: item.is_active !== undefined ? item.is_active : true
        }));

        invoiceTotal.value = response.data.total;
    } catch (err) {
        console.error('⚠️ Error loading invoice data:', err);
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
    sortOrder.value = event.sortOrder; // Keep the numeric value (1/-1)
    pagination.value.page = 1;

    // Convert to asc/desc only when sending to API
    const params = {
        ...pagination.value,
        sort: sortField.value,
        order: event.sortOrder === 1 ? 'asc' : 'desc'
    };

    loadData();
    console.log('🔄 Sorting applied:', { field: sortField.value, order: sortOrder.value });
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    loadData(); // Reload data when page changes
    console.log('📄 Pagination changed:', { page: pagination.value.page, rows: pagination.value.rows });
};

// Debounce watch for search and filter
let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1; // Reset to first page when searching or filtering
        loadData();
        console.log('🔍 Search/Filter changed:', { search: filters.value, status: statusFilter.value });
    }, 300); // Reduced debounce time for better responsiveness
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

const onSignedPdfChange = (event) => {
    const file = event.target.files[0];
    uploadError.value = '';

    if (!file) {
        signedPdfFile.value = null;
        return;
    }

    // Validasi file type
    if (file.type !== 'application/pdf') {
        uploadError.value = 'File harus berformat PDF';
        signedPdfFile.value = null;
        return;
    }

    // Validasi file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
        uploadError.value = 'Ukuran file maksimal 10MB';
        signedPdfFile.value = null;
        return;
    }

    signedPdfFile.value = file;
};

const previewSignedPdf = async (id) => {
    try {
        loading.value = true;

        const response = await axios.get(`/invoices/${id}/export-pdf`, {
            responseType: 'blob'
        });

        // Create blob URL and open in new window
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        
        // Open in new window for preview
        window.open(url, '_blank');

        // Optional: cleanup after some delay
        setTimeout(() => {
            window.URL.revokeObjectURL(url);
        }, 100);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'PDF bertanda tangan dibuka di tab baru',
            life: 2000
        });
    } catch (error) {
        console.error('Error previewing signed PDF:', error);

        let errorMsg = 'Gagal membuka PDF';
        if (error.response?.data?.message) {
            errorMsg = error.response.data.message;
        } else if (error.response?.status === 404) {
            errorMsg = 'File tidak ditemukan';
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMsg,
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const removeSignedPdf = () => {
    signedPdfFile.value = null;
    uploadError.value = '';
    if (signedPdfInput.value) {
        signedPdfInput.value.value = '';
    }
};

const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const cancelRelease = () => {
    showConfirmRelease.value = false;
    invoiceToRelease.value = null;
    removeSignedPdf();
};

const onRelease = async () => {
    if (!invoiceToRelease.value?.id) return;
    if (!signedPdfFile.value) {
        uploadError.value = 'Harap upload PDF yang sudah ditandatangani';
        return;
    }

    loading.value = true;
    uploadError.value = '';

    try {
        console.log('Starting release process for invoice:', invoiceToRelease.value.id);

        // STEP 1: Upload signed PDF
        const formData = new FormData();
        formData.append('signed_pdf', signedPdfFile.value);

        console.log('Uploading signed PDF...');
        const uploadRes = await axios.post(`/invoices/${invoiceToRelease.value.id}/upload-signed-pdf`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

        console.log('Upload response:', uploadRes.data);

        // Validasi upload berhasil
        if (!uploadRes.data.path) {
            throw new Error('Upload berhasil tapi path tidak ditemukan');
        }

        // STEP 2: Wait a bit untuk memastikan database updated
        await new Promise((resolve) => setTimeout(resolve, 500));

        // STEP 3: Release invoice
        console.log('Releasing invoice...');
        const releaseRes = await axios.patch(`/invoices/${invoiceToRelease.value.id}/release`);

        console.log('Release response:', releaseRes.data);

        // STEP 4: Update local data
        const returnedInvoice = releaseRes?.data?.invoice;
        if (returnedInvoice) {
            const index = invoiceData.value.findIndex((inv) => inv.id === returnedInvoice.id);
            if (index !== -1) {
                invoiceData.value[index] = {
                    ...invoiceData.value[index],
                    status: returnedInvoice.status,
                    signed_pdf_path: returnedInvoice.signed_pdf_path
                };
            }
        }

        // STEP 5: Reload data untuk sinkronisasi penuh
        await loadData();

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Invoice berhasil direlease dengan dokumen bertanda tangan',
            life: 3000
        });
    } catch (error) {
        console.error('Error releasing invoice:', error);
        console.error('Error details:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });

        let errorMsg = 'Gagal release invoice';
        if (error.response?.data?.message) {
            errorMsg = error.response.data.message;
        } else if (error.message) {
            errorMsg = error.message;
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMsg,
            life: 5000
        });
    } finally {
        showConfirmRelease.value = false;
        invoiceToRelease.value = null;
        removeSignedPdf();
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
