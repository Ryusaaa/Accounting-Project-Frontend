<template>
    <div class="flex">
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ isEdit ? 'Edit' : 'Tambah' }} Pajak Potongan</div>
            </header>

            <!-- Loading -->
            <div v-if="loading" class="flex justify-center items-center py-8">
                <i class="pi pi-spinner pi-spin text-2xl text-blue-600"></i>
                <div class="ml-2 text-gray-600">Memuat data...</div>
            </div>

            <!-- Form -->
            <div v-else class="space-y-5">
                <!-- Invoice Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">Informasi Invoice</h3>

                    <div class="grid gap-4 lg:grid-cols-2">
                        <!-- Top Row: Invoice and COA Selection -->
                        <div class="lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <!-- Invoice Selection -->
                            <div class="flex flex-col">
                                <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Invoice</label>
                                <div class="flex gap-2 items-center">
                                    <InputText v-model="invoiceName" placeholder="Pilih Invoice" readonly class="flex-1 bg-gray-50 dark:bg-gray-700" />
                                    <Button icon="pi pi-search" size="small" severity="success" @click="openInvoiceModal" :disabled="isEdit || submitting" />
                                </div>
                                <small v-if="isEdit" class="text-gray-500 dark:text-gray-400 mt-1 text-xs">Invoice tidak dapat diubah saat edit</small>
                            </div>

                            <!-- COA Selection -->
                            <div class="flex flex-col">
                                <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">COA Pajak/Potongan</label>
                                <div class="flex gap-2 items-center">
                                    <InputText v-model="coaName" placeholder="Pilih COA" readonly class="flex-1 bg-gray-50 dark:bg-gray-700" />
                                    <Button icon="pi pi-search" size="small" severity="success" @click="openCoaModal" :disabled="submitting" />
                                </div>
                            </div>
                        </div>

                        <!-- Tanggal Potongan -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Tanggal Potongan</label>
                            <Calendar
                                v-model="formData.tanggal_potongan"
                                dateFormat="dd/mm/yy"
                                :showIcon="true"
                                :maxDate="maxDate"
                                :minDate="selectedInvoice?.tanggal_terbit ? new Date(selectedInvoice.tanggal_terbit) : undefined"
                                class="w-full"
                                :disabled="submitting"
                                showButtonBar
                                :manualInput="false"
                            />
                            <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs"> Tanggal potongan minimal adalah tanggal terbit invoice ({{ selectedInvoice?.tanggal_terbit ? formatDate(selectedInvoice.tanggal_terbit) : '-' }}) </small>
                        </div>

                        <!-- Jumlah Potongan -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Jumlah Potongan</label>
                            <InputNumber v-model="formData.jumlah_potongan" :minFractionDigits="2" :maxFractionDigits="2" mode="currency" currency="IDR" locale="id-ID" class="w-full" :disabled="submitting" />
                        </div>
                    </div>
                </div>

                <!-- Detail Invoice Card -->
                <div class="grid grid-cols-3 gap-4 p-4 text-sm">
                    <div class="text-center">
                        <span class="font-medium text-gray-600 dark:text-gray-400">Total Invoice:</span>
                        <div class="text-lg font-bold text-gray-800 dark:text-gray-200">
                            {{ formatCurrency(totalInvoiceAmount) }}
                        </div>
                    </div>
                    <div class="text-center">
                        <span class="font-medium text-gray-600 dark:text-gray-400">Sudah Dibayar:</span>
                        <div class="text-lg font-bold text-blue-600">
                            {{ formatCurrency(paidAmount) }}
                        </div>
                        <small class="text-xs text-gray-500 dark:text-gray-400"> (Pembayaran + Potongan Validated) </small>
                    </div>
                    <div class="text-center">
                        <span class="font-medium text-gray-600 dark:text-gray-400">Sisa Pembayaran:</span>
                        <div class="text-lg font-bold text-red-600">
                            {{ formatCurrency(remainingAmount) }}
                        </div>
                        <small class="text-xs text-orange-500 dark:text-orange-400"> * Sisa yang perlu dipotong </small>
                    </div>
                </div>

                <!-- Info Box -->
                <div v-if="selectedInvoice" class="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mx-4">
                    <div class="flex items-start gap-3">
                        <i class="pi pi-info-circle text-blue-600 dark:text-blue-400 text-xl mt-0.5"></i>
                        <div class="text-sm text-blue-800 dark:text-blue-200">
                            <p class="font-semibold mb-2">Informasi Pembayaran Invoice:</p>
                            <ul class="space-y-1 list-disc list-inside">
                                <li>
                                    Total Invoice: <strong>{{ formatCurrency(totalInvoiceAmount) }}</strong>
                                </li>
                                <li>
                                    Pembayaran Validated: <strong>{{ formatCurrency(paidAmount) }}</strong>
                                </li>
                                <li>
                                    Sisa yang perlu dipotong: <strong class="text-red-600">{{ formatCurrency(remainingAmount) }}</strong>
                                </li>
                            </ul>
                            <p class="mt-2 text-xs text-blue-700 dark:text-blue-300">
                                <i class="pi pi-exclamation-triangle mr-1"></i>
                                Pajak Potongan digunakan untuk melunasi sisa pembayaran invoice.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Bukti Potongan Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="space-y-4">
                        <!-- File Upload -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm text-gray-700 dark:text-gray-300 required">Bukti Potongan</label>
                            <FileUpload mode="basic" accept="image/*,.pdf" :maxFileSize="2000000" @select="handleFileUpload" chooseLabel="Pilih File" class="w-full" :disabled="submitting" />
                            <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">Format: JPG, JPEG, PNG, PDF. Maksimal 2MB</small>
                            <small v-if="isEdit" class="text-orange-500 dark:text-orange-400 mt-1 text-xs">Upload file baru jika ingin mengganti bukti potongan</small>
                            <small v-if="!formData.bukti_potongan && !isEdit" class="text-red-500 dark:text-red-400 mt-1 text-xs">* Bukti potongan wajib diupload</small>
                        </div>

                        <!-- Preview Area -->
                        <div v-if="filePreview" class="w-full border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                            <div class="flex items-center justify-between mb-4">
                                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Preview:</span>
                                <Button icon="pi pi-times" severity="danger" text rounded @click="removePreview" size="small" title="Hapus file" />
                            </div>

                            <!-- Image Preview -->
                            <div v-if="filePreview.type === 'image'" class="w-full">
                                <div class="flex justify-center mb-3">
                                    <img :src="filePreview.url" :alt="filePreview.name" class="max-w-full max-h-96 object-contain border border-gray-200 dark:border-gray-600 rounded shadow-sm" />
                                </div>
                                <div class="text-center">
                                    <p class="text-sm text-gray-700 dark:text-gray-300 font-medium">{{ filePreview.name }}</p>
                                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">File gambar siap diupload</p>
                                </div>
                            </div>

                            <!-- PDF Preview -->
                            <div v-else-if="filePreview.type === 'pdf'" class="w-full">
                                <div class="mb-3 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                                    <iframe :src="filePreview.url" class="w-full h-[500px]" title="PDF Preview" />
                                </div>
                                <div class="text-center">
                                    <div class="flex justify-center items-center gap-2 mb-2">
                                        <i class="pi pi-file-pdf text-2xl text-red-500"></i>
                                        <p class="text-lg text-gray-700 dark:text-gray-300 font-medium">{{ filePreview.name }}</p>
                                    </div>
                                    <p class="text-sm text-gray-500 dark:text-gray-400">File PDF siap diupload</p>
                                    <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Size: {{ formatFileSize(filePreview.size) }}</p>
                                </div>
                            </div>
                        </div>

                        <!-- Keterangan -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Keterangan</label>
                            <Textarea v-model="formData.keterangan" rows="3" autoResize placeholder="Masukkan keterangan (opsional)" class="w-full" :disabled="submitting" />
                        </div>
                    </div>
                </div>

                <!-- Sticky Form Actions -->
                <div class="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 -mx-4 -mb-4">
                    <div class="flex justify-end gap-3">
                        <Button type="button" label="Kembali" severity="secondary" icon="pi pi-arrow-left" @click="router.push('/pajak-potongan')" :disabled="submitting || loading" />
                        <Button type="button" :label="submitting ? 'Menyimpan...' : 'Simpan'" icon="pi pi-check" :disabled="submitting || loading" :loading="submitting" @click="submitForm" />
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Invoice -->
    <Dialog v-model:visible="showInvoiceModal" :style="{ width: '1000px' }" header="Daftar Invoice" :modal="true">
        <div>
            <div class="flex justify-between items-center mb-4">
                <div class="flex items-center gap-2">
                    <span>Show</span>
                    <Dropdown v-model="invoiceRowsPerPage" :options="rowsPerPageOptions" class="w-24" @change="onInvoiceRowsPerPageChange" />
                    <span>entries</span>
                </div>
                <InputText v-model="invoiceSearch" placeholder="Search..." class="w-60" />
            </div>

            <DataTable
                :value="invoiceList"
                :paginator="true"
                :rows="invoiceRowsPerPage"
                :totalRecords="invoiceTotal"
                :loading="invoiceLoading"
                @page="onInvoicePage"
                :lazy="true"
                sortMode="single"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onInvoiceSort"
                selectionMode="single"
                v-model:selection="selectedInvoiceModal"
                :rowClass="getInvoiceRowClass"
                @rowSelect="onInvoiceRowSelect"
                tableStyle="min-width: 900px;"
            >
                <Column field="no" header="No." style="width: 60px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + invoicePage * invoiceRowsPerPage }}
                    </template>
                </Column>

                <Column field="no_invoice" header="No. Invoice" :sortable="true" style="width: 140px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.no_invoice }}
                    </template>
                </Column>

                <Column field="client_name" header="Client" :sortable="true" style="white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.client_name || '-' }}
                    </template>
                </Column>

                <Column field="tanggal_terbit" header="Tanggal" :sortable="true" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatDate(slotProps.data.tanggal_terbit) }}
                    </template>
                </Column>

                <Column field="grand_total" header="Total Invoice" :sortable="true" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatCurrency(slotProps.data.grand_total || 0) }}
                    </template>
                </Column>

                <Column field="total_paid" header="Sudah Dibayar" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatCurrency(calculatePaidAmount(slotProps.data)) }}
                    </template>
                </Column>

                <Column field="remaining_payment" header="Sisa Pembayaran" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatCurrency(calculateRemainingAmount(slotProps.data)) }}
                    </template>
                </Column>

                <Column field="status" header="Status" style="width: 100px; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status.toUpperCase()" :severity="getStatusSeverity(slotProps.data.status)" />
                    </template>
                </Column>
            </DataTable>

            <div class="flex justify-end gap-2 mt-4">
                <Button label="Tutup" @click="closeInvoiceModal" severity="secondary" />
                <Button label="Pilih Invoice" @click="confirmInvoice" :disabled="!selectedInvoiceModal" />
            </div>
        </div>
    </Dialog>

    <!-- Modal COA -->
    <Dialog v-model:visible="showCoaModal" :style="{ width: '800px' }" header="Pilih COA" :modal="true">
        <div>
            <div class="flex justify-between items-center mb-4">
                <div class="flex items-center gap-2">
                    <span>Show</span>
                    <Dropdown v-model="coaRowsPerPage" :options="rowsPerPageOptions" class="w-24" @change="onCoaRowsPerPageChange" />
                    <span>entries</span>
                </div>
                <InputText v-model="coaSearch" placeholder="Search..." class="w-60" />
            </div>

            <DataTable
                :value="coaList"
                :paginator="true"
                :rows="coaRowsPerPage"
                :totalRecords="coaTotal"
                :loading="coaLoading"
                @page="onCoaPage"
                :lazy="true"
                selectionMode="single"
                v-model:selection="selectedCoaModal"
                :rowClass="getCoaRowClass"
                @rowSelect="onCoaRowSelect"
                :sortField="coaSortField"
                :sortOrder="coaSortOrder"
                @sort="onCoaSort"
            >
                <Column field="no" header="No." style="width: 60px">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + coaPage * coaRowsPerPage }}
                    </template>
                </Column>

                <Column field="code" header="Kode" :sortable="true" style="width: 120px">
                    <template #body="slotProps">
                        {{ slotProps.data.code }}
                    </template>
                </Column>

                <Column field="name" header="Nama" :sortable="true">
                    <template #body="slotProps">
                        {{ slotProps.data.name }}
                    </template>
                </Column>

                <Column field="parent_name" header="Parent" :sortable="true" style="width: 120px">
                    <template #body="slotProps">
                        {{ slotProps.data.parent_name || '-' }}
                    </template>
                </Column>
            </DataTable>

            <div class="flex justify-end gap-2 mt-4">
                <Button label="Tutup" @click="closeCoaModal" severity="secondary" />
                <Button label="Pilih COA" @click="confirmCoa" :disabled="!selectedCoaModal" />
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const toast = useToast();

const loading = ref(false);
const submitting = ref(false);
const isEdit = ref(false);

const formData = ref({
    invoice_id: null,
    account_id: null,
    tanggal_potongan: new Date(),
    jumlah_potongan: 0,
    bukti_potongan: null,
    keterangan: ''
});

const filePreview = ref(null);
const uploadedFile = ref(null);

const selectedInvoice = ref(null);
const invoiceName = ref('');

const selectedCoa = ref(null);
const coaName = ref('');

const showInvoiceModal = ref(false);
const showCoaModal = ref(false);

const invoiceSearch = ref('');
const invoiceList = ref([]);
const invoiceTotal = ref(0);
const invoiceLoading = ref(false);
const invoicePage = ref(0);
const selectedInvoiceModal = ref(null);
const sortField = ref('tanggal_terbit');
const sortOrder = ref(-1);

const coaSearch = ref('');
const coaList = ref([]);
const coaTotal = ref(0);
const coaLoading = ref(false);
const coaPage = ref(0);
const selectedCoaModal = ref(null);
const coaSortField = ref('code');
const coaSortOrder = ref(1);

const rowsPerPageOptions = ref([5, 10, 25, 50]);
const invoiceRowsPerPage = ref(5);
const coaRowsPerPage = ref(5);

const maxDate = computed(() => {
    return new Date();
});

// Computed untuk Total Invoice
const totalInvoiceAmount = computed(() => {
    if (!selectedInvoice.value) return 0;
    return Number(selectedInvoice.value.grand_total) || 0;
});

const paidAmount = computed(() => {
    if (!selectedInvoice.value) return 0;

    // Hitung pembayaran validated
    const payments = selectedInvoice.value.pembayaran || [];
    const totalPayments = payments.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0);

    // ✅ TAMBAHAN: Hitung potongan yang sudah validated
    const potongans = selectedInvoice.value.pajak_potongan || [];
    const totalPotongans = potongans.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_potongan) || 0), 0);

    console.log('Paid Amount Calculation:', {
        totalPayments,
        totalPotongans,
        total: totalPayments + totalPotongans
    });

    return totalPayments + totalPotongans;
});

// Computed untuk Sisa Pembayaran
const remainingAmount = computed(() => {
    if (!selectedInvoice.value) return 0;

    const total = Number(selectedInvoice.value.grand_total) || 0;
    const paid = paidAmount.value;

    // ✅ PERUBAHAN: Sisa dari grand_total - (pembayaran + potongan validated)
    const remaining = Math.max(total - paid, 0);

    console.log('Remaining Amount Calculation:', {
        grand_total: total,
        paid,
        remaining
    });

    return remaining;
});

const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value || 0);
};

const formatDateForSubmit = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const month = '' + (d.getMonth() + 1);
    const day = '' + d.getDate();
    const year = d.getFullYear();
    return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
};

const getStatusSeverity = (status) => {
    switch (status) {
        case 'paid':
            return 'success';
        case 'unpaid':
            return 'danger';
        case 'partial':
            return 'warning';
        default:
            return 'info';
    }
};

const handleFileUpload = (event) => {
    const file = event.files[0];
    if (!file) return;

    if (filePreview.value && filePreview.value.url) {
        URL.revokeObjectURL(filePreview.value.url);
    }

    uploadedFile.value = file;
    formData.value.bukti_potongan = file;

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            filePreview.value = {
                type: 'image',
                url: e.target.result,
                name: file.name,
                size: file.size
            };
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
        const url = URL.createObjectURL(file);
        filePreview.value = {
            type: 'pdf',
            url: url,
            name: file.name,
            size: file.size
        };
    }
};

const removePreview = () => {
    if (filePreview.value && filePreview.value.url) {
        URL.revokeObjectURL(filePreview.value.url);
    }
    filePreview.value = null;
    uploadedFile.value = null;
    formData.value.bukti_potongan = null;
};

const calculatePaidAmount = (invoice) => {
    // Hitung pembayaran validated
    const payments = invoice.pembayaran || [];
    const totalPayments = payments.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0);

    // Hitung potongan validated
    const potongans = invoice.pajak_potongan || [];
    const totalPotongans = potongans.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_potongan) || 0), 0);

    return totalPayments + totalPotongans;
};

const calculateRemainingAmount = (invoice) => {
    const total = Number(invoice.grand_total) || 0;
    const paid = calculatePaidAmount(invoice);
    return Math.max(total - paid, 0);
};

const fetchInvoiceList = async (page = 0, search = '') => {
    invoiceLoading.value = true;
    try {
        const endpoint = '/invoices/selection/for-potongan';
        const params = {
            search: search,
            page: page + 1,
            per_page: invoiceRowsPerPage.value,
            sort: sortField.value,
            order: sortOrder.value === 1 ? 'asc' : 'desc'
        };

        console.log('Fetching invoices for potongan with params:', params);

        const response = await apiClient.get(endpoint, { params });

        console.log('Raw response:', response.data); // Debug log

        // ✅ PERBAIKAN: Handle berbagai struktur response
        if (response.data) {
            // Cek apakah ada data array
            if (response.data.data && Array.isArray(response.data.data)) {
                invoiceList.value = response.data.data;
                invoiceTotal.value = response.data.meta?.total || response.data.total || invoiceList.value.length;
            }
            // Fallback: jika response.data langsung array
            else if (Array.isArray(response.data)) {
                invoiceList.value = response.data;
                invoiceTotal.value = response.data.length;
            }
            // Fallback: empty state
            else {
                console.warn('Unexpected response structure:', response.data);
                invoiceList.value = [];
                invoiceTotal.value = 0;
            }

            console.log('✅ Invoices available for potongan:', {
                count: invoiceList.value.length,
                total: invoiceTotal.value,
                invoices: invoiceList.value.map((inv) => ({
                    no: inv.no_invoice,
                    total_paid: calculatePaidAmount(inv),
                    remaining: calculateRemainingAmount(inv),
                    has_payments: inv.pembayaran?.length || 0
                }))
            });
        } else {
            invoiceList.value = [];
            invoiceTotal.value = 0;
        }
    } catch (error) {
        console.error('Error fetching invoices:', error);
        console.error('Error response:', error.response?.data); // Debug log

        invoiceList.value = [];
        invoiceTotal.value = 0;

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memuat daftar invoice',
            life: 3000
        });
    } finally {
        invoiceLoading.value = false;
    }
};

const onInvoiceRowsPerPageChange = () => {
    invoicePage.value = 0;
    fetchInvoiceList(0, invoiceSearch.value);
};

const onInvoicePage = (event) => {
    invoicePage.value = event.page;
    fetchInvoiceList(invoicePage.value, invoiceSearch.value);
};

const onInvoiceSort = (event) => {
    if (!event.sortField) return;
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    invoicePage.value = 0;
    fetchInvoiceList(0, invoiceSearch.value);
};

const onInvoiceRowSelect = (event) => {
    selectedInvoiceModal.value = event.data;
};

const getInvoiceRowClass = (data) => {
    return selectedInvoiceModal.value && selectedInvoiceModal.value.id === data.id ? 'p-highlight' : '';
};

const openInvoiceModal = () => {
    if (isEdit.value) {
        toast.add({ severity: 'warn', summary: 'Peringatan', detail: 'Invoice tidak dapat diubah saat edit', life: 3000 });
        return;
    }
    selectedInvoiceModal.value = null;
    showInvoiceModal.value = true;
    fetchInvoiceList();
};

const closeInvoiceModal = () => {
    showInvoiceModal.value = false;
    selectedInvoiceModal.value = null;
};

const confirmInvoice = async () => {
    if (selectedInvoiceModal.value) {
        formData.value.invoice_id = selectedInvoiceModal.value.id;
        const clientName = selectedInvoiceModal.value.client_name || 'Unknown Client';
        const grandTotal = Number(selectedInvoiceModal.value.grand_total) || 0;

        // Pastikan pembayaran dan potongan array ada
        const pembayaranList = selectedInvoiceModal.value.pembayaran || [];
        const potonganList = selectedInvoiceModal.value.pajak_potongan || [];

        // Hitung yang SUDAH validated
        const totalPayments = pembayaranList.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0);

        const totalPotongans = potonganList.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_potongan) || 0), 0);

        // ✅ PERUBAHAN: Sisa dari grand_total - pembayaran - potongan
        const remaining = Math.max(grandTotal - totalPayments - totalPotongans, 0);

        console.log('Invoice Selected:', {
            invoice_id: selectedInvoiceModal.value.id,
            grand_total: grandTotal,
            total_payments: totalPayments,
            total_potongans: totalPotongans,
            remaining
        });

        // Set sisa sebagai default jumlah potongan
        formData.value.jumlah_potongan = remaining;

        invoiceName.value = `${selectedInvoiceModal.value.no_invoice} - ${clientName} (Sisa: ${formatCurrency(remaining)})`;

        showInvoiceModal.value = false;
        selectedInvoiceModal.value = null;

        // Load detail invoice dengan pembayaran DAN pajak_potongan
        await onInvoiceChange();
    }
};

const onInvoiceChange = async () => {
    if (!formData.value.invoice_id) {
        selectedInvoice.value = null;
        return;
    }

    try {
        // ✅ PERUBAHAN: Fetch invoice dengan pembayaran DAN pajakPotongan
        const invoiceResponse = await apiClient.get(`/invoices/${formData.value.invoice_id}`, {
            params: { with: ['pembayaran', 'pajakPotongan'] }
        });

        const invoice = invoiceResponse.data.data || invoiceResponse.data;

        // Pastikan pembayaran ter-load
        if (!invoice.pembayaran) {
            const pembayaranResponse = await apiClient.get('/pembayaran', {
                params: {
                    invoice_id: formData.value.invoice_id,
                    per_page: 100
                }
            });
            invoice.pembayaran = pembayaranResponse.data.data || [];
        }

        // ✅ TAMBAHAN: Pastikan pajak_potongan ter-load
        if (!invoice.pajak_potongan) {
            const potonganResponse = await apiClient.get('/pajak-potongan', {
                params: {
                    invoice_id: formData.value.invoice_id,
                    per_page: 100
                }
            });
            invoice.pajak_potongan = potonganResponse.data.data || [];
        }

        selectedInvoice.value = invoice;

        // Log untuk debugging
        console.log('Invoice loaded:', {
            id: invoice.id,
            grand_total: invoice.grand_total,
            pembayaran_count: invoice.pembayaran?.length || 0,
            potongan_count: invoice.pajak_potongan?.length || 0,
            pembayaran: invoice.pembayaran,
            pajak_potongan: invoice.pajak_potongan
        });
    } catch (error) {
        console.error('Error fetching invoice details:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat detail invoice',
            life: 3000
        });
    }
};

watch(invoiceSearch, (val) => {
    invoicePage.value = 0;
    fetchInvoiceList(invoicePage.value, val);
});

const fetchCoaList = async (page = 0, search = '') => {
    coaLoading.value = true;
    try {
        const params = {
            search,
            page: page + 1,
            rows: coaRowsPerPage.value,
            sortBy: coaSortField.value,
            sortDesc: coaSortOrder.value === -1,
            active: true
        };
        const response = await apiClient.get('/accounts', { params });
        const coaData = response.data.data || [];
        coaList.value = Array.isArray(coaData) ? coaData : [];
        coaTotal.value = response.data.total || coaList.value.length;
    } catch (error) {
        coaList.value = [];
        coaTotal.value = 0;
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat daftar COA', life: 3000 });
    } finally {
        coaLoading.value = false;
    }
};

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
        selectedCoa.value = selectedCoaModal.value;
        formData.value.account_id = selectedCoaModal.value.id;
        coaName.value = `${selectedCoaModal.value.code} - ${selectedCoaModal.value.name}`;
        showCoaModal.value = false;
        selectedCoaModal.value = null;
    }
};

const submitForm = async () => {
    if (!formData.value.invoice_id) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Silakan pilih invoice', life: 3000 });
        return;
    }
    if (!formData.value.account_id) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Silakan pilih COA', life: 3000 });
        return;
    }
    if (!formData.value.jumlah_potongan || formData.value.jumlah_potongan <= 0) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Jumlah potongan harus lebih dari 0', life: 3000 });
        return;
    }
    if (!isEdit.value && !formData.value.bukti_potongan) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Bukti potongan wajib diupload', life: 3000 });
        return;
    }

    // ✅ TAMBAHAN: Validasi jumlah potongan tidak melebihi sisa
    const sisaPembayaran = remainingAmount.value;
    if (formData.value.jumlah_potongan > sisaPembayaran) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `Jumlah potongan tidak boleh melebihi sisa pembayaran (${formatCurrency(sisaPembayaran)})`,
            life: 5000
        });
        return;
    }

    submitting.value = true;

    try {
        const payload = new FormData();
        payload.append('invoice_id', formData.value.invoice_id);
        payload.append('account_id', formData.value.account_id);
        payload.append('tanggal_potongan', formatDateForSubmit(formData.value.tanggal_potongan));
        payload.append('jumlah_potongan', formData.value.jumlah_potongan);

        if (formData.value.keterangan) {
            payload.append('keterangan', formData.value.keterangan);
        }

        // Hanya append file jika ada file baru yang diupload
        if (uploadedFile.value instanceof File) {
            payload.append('bukti_potongan', uploadedFile.value);
        }

        if (isEdit.value) {
            payload.append('_method', 'PUT');
            await apiClient.post(`/pajak-potongan/${route.params.id}`, payload, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Data berhasil diperbarui', life: 3000 });
        } else {
            await apiClient.post('/pajak-potongan', payload, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Data berhasil ditambahkan', life: 3000 });
        }

        setTimeout(() => {
            router.push({ name: 'pajak-potongan_list' });
        }, 500);
    } catch (error) {
        const errorMsg = error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data';
        toast.add({ severity: 'error', summary: 'Gagal', detail: errorMsg, life: 5000 });
    } finally {
        submitting.value = false;
    }
};
const loadDataForEdit = async () => {
    loading.value = true;
    try {
        const id = route.params.id;
        const response = await apiClient.get(`/pajak-potongan/${id}`, {
            params: { with: ['invoice', 'account'] }
        });

        const data = response.data;

        if (data.status !== 'unvalidated') {
            toast.add({ severity: 'warn', summary: 'Warning', detail: 'Hanya data Unvalidated yang bisa diedit', life: 3000 });
            router.push('/pajak-potongan');
            return;
        }

        formData.value.invoice_id = data.invoice_id;
        formData.value.account_id = data.account_id;
        formData.value.tanggal_potongan = new Date(data.tanggal_potongan);
        formData.value.jumlah_potongan = Number(data.jumlah_potongan);
        formData.value.keterangan = data.keterangan;

        if (data.invoice) {
            selectedInvoice.value = data.invoice;
            invoiceName.value = `${data.invoice.no_invoice} (Current: ${data.invoice.status})`;
        }

        if (data.account) {
            selectedCoa.value = data.account;
            coaName.value = `${data.account.code} - ${data.account.name}`;
            formData.value.account_id = data.account.id;
        }

        if (data.bukti_potongan) {
            try {
                const prevRes = await apiClient.get(`/pajak-potongan/${id}/preview-bukti`);
                const fileUrl = prevRes.data.url;
                const isPdf = data.bukti_potongan.toLowerCase().endsWith('.pdf');

                filePreview.value = {
                    type: isPdf ? 'pdf' : 'image',
                    url: fileUrl,
                    name: 'File Tersimpan',
                    size: 0
                };
            } catch (e) {
                console.error('Gagal load preview image');
            }
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data edit', life: 3000 });
        router.push('/pajak-potongan');
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    if (route.params.id && route.name.includes('edit')) {
        isEdit.value = true;
        loadDataForEdit();
    }
});
</script>
