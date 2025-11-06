<template>
    <div class="flex">
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header dengan spacing yang lebih compact -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ isEdit ? 'Edit' : 'Tambah' }} Pembayaran</div>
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
                                <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">COA</label>
                                <div class="flex gap-2 items-center">
                                    <InputText v-model="coaName" placeholder="Pilih COA" readonly class="flex-1 bg-gray-50 dark:bg-gray-700" />
                                    <Button icon="pi pi-search" size="small" severity="success" @click="openCoaModal" :disabled="submitting" />
                                </div>
                            </div>
                        </div>

                        <!-- Tanggal Pembayaran -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Tanggal Pembayaran</label>
                            <Calendar
                                v-model="formData.tanggal_pembayaran"
                                dateFormat="dd/mm/yy"
                                :showIcon="true"
                                :maxDate="maxDate"
                                :minDate="selectedInvoice?.tanggal_terbit ? new Date(selectedInvoice.tanggal_terbit) : undefined"
                                class="w-full"
                                :disabled="submitting"
                                showButtonBar
                                :manualInput="false"
                            />
                            <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">
                                Tanggal pembayaran harus di antara tanggal terbit ({{ selectedInvoice?.tanggal_terbit ? formatDate(selectedInvoice.tanggal_terbit) : '-' }}) dan jatuh tempo ({{
                                    selectedInvoice?.jatuh_tempo_date ? formatDate(selectedInvoice.jatuh_tempo_date) : '-'
                                }})
                            </small>
                        </div>

                        <!-- Jumlah Pembayaran -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Jumlah Pembayaran</label>
                            <InputNumber v-model="formData.jumlah_pembayaran" :minFractionDigits="0" :maxFractionDigits="0" mode="currency" currency="IDR" locale="id-ID" class="w-full" :disabled="submitting" />
                        </div>
                    </div>
                </div>

                <!-- Detail Invoice Card -->
                <div v-if="selectedInvoice && !loading" class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                        <i class="pi pi-info-circle mr-2"></i>
                        Detail Invoice
                    </h3>

                    <div class="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                        <div class="grid grid-cols-3 gap-4 p-4 text-sm">
                            <div class="text-center">
                                <span class="font-medium text-gray-600 dark:text-gray-400">Total Invoice (Termin):</span>
                                <div class="text-lg font-bold text-gray-800 dark:text-gray-200">{{ formatCurrency(totalTerminAmount) }}</div>
                            </div>
                            <div class="text-center">
                                <span class="font-medium text-gray-600 dark:text-gray-400">Sudah Dibayar:</span>
                                <div class="text-lg font-bold text-blue-600">
                                    {{
                                        formatCurrency(
                                            selectedInvoice.total_paid ||
                                                (selectedInvoice.pembayaran || []).filter((p) => p.invoice_id === selectedInvoice.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0)
                                        )
                                    }}
                                </div>
                            </div>
                            <div class="text-center">
                                <span class="font-medium text-gray-600 dark:text-gray-400">Sisa Pembayaran:</span>
                                <div class="text-lg font-bold text-red-600">
                                    {{
                                        formatCurrency(
                                            selectedInvoice.remaining_payment ||
                                                (selectedInvoice.grand_total || 0) -
                                                    (selectedInvoice.pembayaran || []).filter((p) => p.invoice_id === selectedInvoice.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0)
                                        )
                                    }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bukti Pembayaran Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="space-y-4">
                        <!-- File Upload -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm text-gray-700 dark:text-gray-300 required">Bukti Pembayaran</label>
                            <FileUpload mode="basic" accept="image/*,.pdf" :maxFileSize="2000000" @select="handleFileUpload" chooseLabel="Pilih File" class="w-full" :disabled="submitting" />
                            <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">Format: JPG, JPEG, PNG, PDF. Maksimal 2MB</small>
                            <small v-if="isEdit" class="text-orange-500 dark:text-orange-400 mt-1 text-xs">Upload file baru jika ingin mengganti bukti pembayaran</small>
                            <small v-if="!formData.bukti_pembayaran && !isEdit" class="text-red-500 dark:text-red-400 mt-1 text-xs">* Bukti pembayaran wajib diupload</small>
                        </div>

                        <!-- Preview Area - Full Width -->
                        <div v-if="filePreview" class="w-full border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                            <div class="flex items-center justify-between mb-4">
                                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Preview:</span>
                                <Button icon="pi pi-times" severity="danger" text rounded @click="removePreview" size="small" title="Hapus file" />
                            </div>

                            <!-- Image Preview - Full Width -->
                            <div v-if="filePreview.type === 'image'" class="w-full">
                                <div class="flex justify-center mb-3">
                                    <img :src="filePreview.url" :alt="filePreview.name" class="max-w-full max-h-96 object-contain border border-gray-200 dark:border-gray-600 rounded shadow-sm" />
                                </div>
                                <div class="text-center">
                                    <p class="text-sm text-gray-700 dark:text-gray-300 font-medium">{{ filePreview.name }}</p>
                                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">File gambar siap diupload</p>
                                </div>
                            </div>

                            <!-- PDF Preview - Full Width -->
                            <div v-else-if="filePreview.type === 'pdf'" class="w-full">
                                <!-- PDF Iframe Preview -->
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
                        <Button type="button" label="Kembali" severity="secondary" icon="pi pi-arrow-left" @click="router.push('/pembayaran')" :disabled="submitting || loading" />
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
                headerStyle="white-space: nowrap;"
            >
                <Column field="no" header="No." style="width: 60px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + invoicePage * 5 }}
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

                <Column field="tanggal_invoice" header="Tanggal" :sortable="true" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatDate(slotProps.data.tanggal_invoice || slotProps.data.tanggal_terbit) }}
                    </template>
                </Column>

                <Column field="grand_total" header="Total Invoice" :sortable="true" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        {{
                            (() => {
                                // Ambil grand_total dan termin
                                const grandTotal = Number(slotProps.data.grand_total) || 0;
                                let percent = 100;
                                let termin = slotProps.data.termin;
                                // Jika termin string (JSON), parse
                                if (typeof termin === 'string') {
                                    try {
                                        termin = JSON.parse(termin);
                                    } catch (e) {
                                        termin = null;
                                    }
                                }
                                if (termin && termin.persentase) {
                                    percent = Number(termin.persentase) || 100;
                                }
                                // Hitung total per termin
                                return formatCurrency((grandTotal * percent) / 100);
                            })()
                        }}
                    </template>
                </Column>

                <Column field="termin" header="Termin" :sortable="true" style="width: 100px; white-space: nowrap">
                    <template #body="slotProps">
                        {{ typeof slotProps.data.termin === 'string' ? JSON.parse(slotProps.data.termin).nama_termin : slotProps.data.termin?.nama_termin || '-' }}
                    </template>
                </Column>

                <Column field="total_paid" header="Sudah Dibayar" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        <div>
                            {{
                                formatCurrency(
                                    slotProps.data.total_paid || (slotProps.data.pembayaran || []).filter((p) => p.invoice_id === slotProps.data.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0)
                                )
                            }}
                        </div>
                    </template>
                </Column>

                <Column field="remaining_payment" header="Sisa Pembayaran" style="width: 120px; white-space: nowrap">
                    <template #body="slotProps">
                        <div>
                            {{
                                formatCurrency(
                                    slotProps.data.remaining_payment ||
                                        (slotProps.data.grand_total || 0) -
                                            (slotProps.data.pembayaran || []).filter((p) => p.invoice_id === slotProps.data.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0)
                                )
                            }}
                        </div>
                    </template>
                </Column>

                <Column field="status" header="Status" style="width: 100px; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag
                            :value="getStatusLabel(slotProps.data.status)"
                            :severity="getStatusSeverity(slotProps.data.status)"
                            :style="slotProps.data.status === 'unpaid' ? 'background-color: #fff1a1 ; color: #c2b151; border-color: #eab308;' : ''"
                        />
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
                        {{ slotProps.index + 1 + coaPage * 5 }}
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Import components
import Button from 'primevue/button';
import Calendar from 'primevue/calendar';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import FileUpload from 'primevue/fileupload';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Textarea from 'primevue/textarea';

const router = useRouter();
const route = useRoute();
const toast = useToast();

const loading = ref(false);
const submitting = ref(false);
const isEdit = ref(false);

// Form data
const formData = ref({
    invoice_id: null,
    coa_id: null,
    tanggal_pembayaran: new Date(), // Set to today's date by default
    jumlah_pembayaran: 0,
    bukti_pembayaran: null,
    keterangan: ''
});

// Menggunakan tanggal jatuh tempo invoice sebagai batas maksimum
const maxDate = computed(() => {
    if (!selectedInvoice.value?.jatuh_tempo_date) {
        // Jika tidak ada tanggal jatuh tempo, beri kelonggaran wajar (1 bulan ke depan)
        const futureDate = new Date();
        futureDate.setMonth(futureDate.getMonth() + 1);
        return futureDate;
    }

    // Gunakan tanggal jatuh tempo sebagai batas maksimum
    return new Date(selectedInvoice.value.jatuh_tempo_date);
});

// File preview states
const filePreview = ref(null);
const uploadedFile = ref(null);

// Selected invoice details
const selectedInvoice = ref(null);
const invoiceName = ref('');

// Selected COA details
const selectedCoa = ref(null);
const coaName = ref('');

// Modal states
const showInvoiceModal = ref(false);
const showCoaModal = ref(false);

// === Komputasi total, sudah dibayar, sisa untuk termin ===
const totalTerminAmount = computed(() => {
    if (!selectedInvoice.value) return 0;
    const grandTotal = Number(selectedInvoice.value.grand_total) || 0;
    let percent = 100;
    let termin = selectedInvoice.value.termin;
    if (typeof termin === 'string') {
        try {
            termin = JSON.parse(termin);
        } catch (e) {
            termin = null;
        }
    }
    if (termin && termin.persentase) {
        percent = Number(termin.persentase) || 100;
    }
    return (grandTotal * percent) / 100;
});

const paidTerminAmount = computed(() => {
    if (!selectedInvoice.value || !selectedInvoice.value.pembayaran) return 0;
    const validatedPayments = selectedInvoice.value.pembayaran.filter((pembayaran) => pembayaran.invoice_id === selectedInvoice.value.id && pembayaran.status === 'validated');
    return validatedPayments.reduce((sum, pembayaran) => sum + (Number(pembayaran.jumlah_pembayaran) || 0), 0);
});

const sisaTerminAmount = computed(() => {
    return Math.max(totalTerminAmount.value - paidTerminAmount.value, 0);
});

// COA modal states
const coaSearch = ref('');
const coaList = ref([]);
const coaTotal = ref(0);
const coaLoading = ref(false);
const coaPage = ref(0);
const selectedCoaModal = ref(null);
const coaSortField = ref('code');
const coaSortOrder = ref(1);
const invoiceSearch = ref('');
const invoiceList = ref([]);
const invoiceTotal = ref(0);
const invoiceLoading = ref(false);
const invoicePage = ref(0);
const selectedInvoiceModal = ref(null);

// Sorting variables for modal
const sortField = ref('tanggal_invoice');
const sortOrder = ref(-1); // -1 for desc, 1 for asc

// Rows per page options and states
const rowsPerPageOptions = ref([5, 10, 25, 50]);
const invoiceRowsPerPage = ref(5);
const coaRowsPerPage = ref(5);

// === Computed untuk perhitungan otomatis ===
const totalInvoiceAmount = computed(() => {
    if (!selectedInvoice.value) return 0;
    return selectedInvoice.value.grand_total || selectedInvoice.value.total_amount || 0;
});

const basePaidAmount = computed(() => {
    if (!selectedInvoice.value || !selectedInvoice.value.pembayaran) return 0;
    const validatedPayments = selectedInvoice.value.pembayaran.filter((pembayaran) => pembayaran.invoice_id === selectedInvoice.value.id && pembayaran.status === 'validated');
    return validatedPayments.reduce((sum, pembayaran) => sum + (Number(pembayaran.jumlah_pembayaran) || 0), 0);
});

const currentPaidAmount = computed(() => {
    return basePaidAmount.value + (formData.value.jumlah_pembayaran || 0);
});

const remainingAmount = computed(() => {
    return totalInvoiceAmount.value - currentPaidAmount.value;
});

// Add helper function for file size formatting
const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// Update handleFileUpload function to support PDF
const handleFileUpload = (event) => {
    const file = event.files[0];
    if (!file) return;

    // Clean up previous preview
    if (filePreview.value && filePreview.value.url) {
        URL.revokeObjectURL(filePreview.value.url);
    }

    uploadedFile.value = file;
    formData.value.bukti_pembayaran = file;

    // Create preview based on file type
    if (file.type.startsWith('image/')) {
        // Preview for images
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
        // Preview for PDF using URL.createObjectURL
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
    // Clean up object URL if it exists
    if (filePreview.value && filePreview.value.url) {
        URL.revokeObjectURL(filePreview.value.url);
    }

    filePreview.value = null;
    uploadedFile.value = null;
    formData.value.bukti_pembayaran = null;
};


// === Modal Invoice Functions ===
const onInvoiceRowsPerPageChange = () => {
    invoicePage.value = 0; // Reset to first page
    fetchInvoiceList(0, invoiceSearch.value);
};

const fetchInvoiceList = async (page = 0, search = '') => {
    invoiceLoading.value = true;
    try {
        const endpoint = '/invoices';
        const params = {
            search: search,
            page: page + 1,
            per_page: invoiceRowsPerPage.value,
            sort: sortField.value,
            order: sortOrder.value === 1 ? 'asc' : 'desc',
            with: ['pembayaran'],
            status: 'unpaid'
        };

        console.log('Fetching invoices with params:', params);

        const response = await apiClient.get(endpoint, { params });

        // Pastikan response memiliki struktur yang benar
        if (response.data && response.data.data) {
            invoiceList.value = response.data.data;
            // Gunakan total dari meta response untuk pagination
            invoiceTotal.value = response.data.meta?.total || response.data.total || invoiceList.value.length;
        } else {
            console.error('Unexpected response structure:', response);
            invoiceList.value = [];
            invoiceTotal.value = 0;
        }
    } catch (error) {
        console.error('Error fetching invoices:', error);
        invoiceList.value = [];
        invoiceTotal.value = 0;
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar invoice',
            life: 3000
        });
    } finally {
        invoiceLoading.value = false;
    }
};

const onInvoicePage = (event) => {
    invoicePage.value = event.page;
    fetchInvoiceList(invoicePage.value, invoiceSearch.value);
};

const onInvoiceSort = (event) => {
    console.log('Sort event:', event);
    // Ensure we're getting valid sort parameters
    if (!event.sortField) {
        console.warn('No sort field received');
        return;
    }

    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;

    console.log('Sorting with:', {
        field: sortField.value,
        order: sortOrder.value,
        page: 0,
        search: invoiceSearch.value
    });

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
        toast.add({
            severity: 'warn',
            summary: 'Peringatan',
            detail: 'Invoice tidak dapat diubah saat edit',
            life: 3000
        });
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

        // Set the payment amount to the remaining_payment from the invoice
        formData.value.jumlah_pembayaran = Number(selectedInvoiceModal.value.remaining_payment) || 0;

        // Hitung total per termin
        let grandTotal = Number(selectedInvoiceModal.value.grand_total) || 0;
        let percent = 100;
        let termin = selectedInvoiceModal.value.termin;
        if (typeof termin === 'string') {
            try {
                termin = JSON.parse(termin);
            } catch (e) {
                termin = null;
            }
        }
        if (termin && termin.persentase) {
            percent = Number(termin.persentase) || 100;
        }
        const totalPerTermin = (grandTotal * percent) / 100;

        invoiceName.value = `${selectedInvoiceModal.value.no_invoice} - ${clientName} (${formatCurrency(totalPerTermin)})`;

        showInvoiceModal.value = false;
        selectedInvoiceModal.value = null;

        await onInvoiceChange();
    }
};

// Watch untuk search invoice
watch(invoiceSearch, (val) => {
    invoicePage.value = 0;
    fetchInvoiceList(invoicePage.value, val);
});

// === Ambil detail invoice berdasarkan pilihan ===
const onInvoiceChange = async () => {
    if (!formData.value.invoice_id) {
        selectedInvoice.value = null;
        return;
    }

    try {
        const [invoiceResponse, pembayaranResponse] = await Promise.all([
            apiClient.get(`/invoices/${formData.value.invoice_id}`),
            apiClient.get('/pembayaran', {
                params: {
                    invoice_id: formData.value.invoice_id,
                    status: 'validated',
                    per_page: 100
                }
            })
        ]);

        const invoice = invoiceResponse.data.data || invoiceResponse.data;
        const pembayaranList = pembayaranResponse.data.data || [];

        const paidAmount = pembayaranList
            .filter((pembayaran) => pembayaran.invoice_id === formData.value.invoice_id && pembayaran.status === 'validated')
            .reduce((sum, pembayaran) => {
                const amount = Number(pembayaran.jumlah_pembayaran);
                if (isNaN(amount)) {
                    console.warn('Invalid payment amount:', pembayaran.jumlah_pembayaran);
                    return sum;
                }
                return sum + amount;
            }, 0);

        const totalAmount = invoice.grand_total || invoice.total_amount || 0;
        const remaining = totalAmount - paidAmount;

        selectedInvoice.value = {
            ...invoice,
            total_paid: paidAmount,
            total_amount: totalAmount
        };

        // We don't need to set jumlah_pembayaran here since it's already set in confirmInvoice
        // if (!isEdit.value) {
        //     formData.value.jumlah_pembayaran = remaining;
        // }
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

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const getStatusSeverity = (status) => {
    switch (status?.toLowerCase()) {
        case 'paid':
            return 'success';
        case 'unpaid':
            return 'warning';
        case 'partial':
            return 'info';
        default:
            return 'secondary';
    }
};

const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
        case 'paid':
            return 'PAID';
        case 'unpaid':
            return 'UNPAID';
        case 'partial':
            return 'PARTIAL';
        default:
            return status?.toUpperCase() || 'UNKNOWN';
    }
};

// === Ambil data pembayaran saat edit ===
const getPaymentDetails = async (id) => {
    try {
        loading.value = true;
        const response = await apiClient.get(`/pembayaran/${id}`);
        const payment = response.data;

        formData.value = {
            invoice_id: payment.invoice_id,
            coa_id: payment.coa_id || payment.account_id,
            tanggal_pembayaran: payment.tanggal_pembayaran ? new Date(payment.tanggal_pembayaran) : null,
            jumlah_pembayaran: payment.jumlah_pembayaran || 0,
            bukti_pembayaran: null,
            keterangan: payment.keterangan || ''
        };

        // Load invoice details
        if (formData.value.invoice_id) {
            const invoiceResponse = await apiClient.get(`/invoices/${formData.value.invoice_id}`);
            const invoice = invoiceResponse.data.data || invoiceResponse.data;
            const clientName = invoice.client_name || 'Unknown Client';
            // Hitung total per termin
            let grandTotal = Number(invoice.grand_total) || 0;
            let percent = 100;
            let termin = invoice.termin;
            if (typeof termin === 'string') {
                try {
                    termin = JSON.parse(termin);
                } catch (e) {
                    termin = null;
                }
            }
            if (termin && termin.persentase) {
                percent = Number(termin.persentase) || 100;
            }
            const totalPerTermin = (grandTotal * percent) / 100;
            invoiceName.value = `${invoice.no_invoice} - ${clientName} (${formatCurrency(totalPerTermin)})`;

            await onInvoiceChange();
        }

        // Load COA details
        if (formData.value.coa_id) {
            const coaResponse = await apiClient.get(`/accounts/${formData.value.coa_id}`);
            const coa = coaResponse.data.data || coaResponse.data;
            coaName.value = `${coa.code} - ${coa.name}`;
        }
    } catch (error) {
        console.error('Error fetching payment:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data pembayaran',
            life: 3000
        });
        router.push('/pembayaran');
    } finally {
        loading.value = false;
    }
};

// === Submit form ===
const submitForm = async () => {
    try {
        submitting.value = true;

        // Kumpulkan error untuk setiap field
        const errors = [];
        if (!formData.value.invoice_id) {
            errors.push('Invoice harus dipilih');
        }
        if (!formData.value.coa_id) {
            errors.push('COA harus dipilih');
        }
        if (!formData.value.bukti_pembayaran && !isEdit.value) {
            errors.push('Bukti pembayaran harus diupload');
        }
        if (!formData.value.tanggal_pembayaran) {
            errors.push('Tanggal pembayaran harus diisi');
        }
        if (!formData.value.jumlah_pembayaran || formData.value.jumlah_pembayaran <= 0) {
            errors.push('Jumlah pembayaran harus lebih dari 0');
        }

        // Validasi tanggal pembayaran
        if (selectedInvoice.value) {
            const paymentDate = new Date(formData.value.tanggal_pembayaran);
            const invoiceDate = new Date(selectedInvoice.value.tanggal_terbit);
            const dueDate = selectedInvoice.value.jatuh_tempo_date ? new Date(selectedInvoice.value.jatuh_tempo_date) : null;

            if (paymentDate < invoiceDate) {
                errors.push('Tanggal pembayaran tidak boleh lebih awal dari tanggal terbit invoice');
            }
            if (dueDate && paymentDate > dueDate) {
                errors.push('Tanggal pembayaran tidak boleh melewati tanggal jatuh tempo');
            }
        }

        // Jika ada error, tampilkan semua toast dan hentikan submit
        if (errors.length > 0) {
            errors.forEach((msg) => {
                toast.add({ severity: 'warn', summary: 'Peringatan', detail: msg, life: 3000 });
            });
            submitting.value = false;
            return;
        }

        // Validasi jumlah pembayaran tidak boleh melebihi sisa pembayaran PER TERMIN
        if (selectedInvoice.value) {
            // Hitung total termin dan pembayaran valid per termin
            let grandTotal = Number(selectedInvoice.value.grand_total) || 0;
            let percent = 100;
            let termin = selectedInvoice.value.termin;
            if (typeof termin === 'string') {
                try {
                    termin = JSON.parse(termin);
                } catch (e) {
                    termin = null;
                }
            }
            if (termin && termin.persentase) {
                percent = Number(termin.persentase) || 100;
            }
            const totalPerTermin = (grandTotal * percent) / 100;
            // Sudah dibayar untuk termin ini
            const paidPerTermin = (selectedInvoice.value.pembayaran || []).filter((p) => p.invoice_id === selectedInvoice.value.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0);
            const sisaPerTermin = Math.max(totalPerTermin - paidPerTermin, 0);
            if (formData.value.jumlah_pembayaran > sisaPerTermin) {
                toast.add({
                    severity: 'warn',
                    summary: 'Peringatan',
                    detail: `Jumlah pembayaran tidak boleh melebihi sisa pembayaran (${formatCurrency(sisaPerTermin)})`,
                    life: 4000
                });
                submitting.value = false;
                return;
            }
        }

        const formPayload = new FormData();
        formPayload.append('invoice_id', formData.value.invoice_id);
        formPayload.append('account_id', formData.value.coa_id);
        if (formData.value.tanggal_pembayaran instanceof Date) {
            const date = formData.value.tanggal_pembayaran;
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            formPayload.append('tanggal_pembayaran', `${year}-${month}-${day}`);
        }
        const jumlahPembayaran = formData.value.jumlah_pembayaran ? String(formData.value.jumlah_pembayaran).replace(/[^\d.-]/g, '') : '0';
        formPayload.append('jumlah_pembayaran', jumlahPembayaran);
        if (formData.value.bukti_pembayaran) {
            formPayload.append('bukti_pembayaran', formData.value.bukti_pembayaran);
        }
        if (formData.value.keterangan) {
            formPayload.append('keterangan', formData.value.keterangan);
        }
        if (isEdit.value) {
            formPayload.append('_method', 'PUT');
        }
        const url = isEdit.value ? `/pembayaran/${route.params.id}` : '/pembayaran';
        const response = await apiClient.post(url, formPayload, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: `Pembayaran berhasil ${isEdit.value ? 'diperbarui' : 'ditambahkan'}`,
            life: 3000
        });
        router.push('/pembayaran');
    } catch (error) {
        console.error('Error submitting form:', error);
        let errorMessage = `Gagal ${isEdit.value ? 'memperbarui' : 'menambahkan'} pembayaran`;
        if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error.response?.data?.errors) {
            errorMessage = Object.values(error.response.data.errors).flat().join(', ');
        }
        toast.add({ severity: 'error', summary: 'Error', detail: errorMessage, life: 5000 });
    } finally {
        submitting.value = false;
    }
};

// === COA Modal Functions ===
const onCoaRowsPerPageChange = () => {
    coaPage.value = 0; // Reset to first page
    fetchCoaList(0, coaSearch.value);
};

const fetchCoaList = async (page = 0, search = '') => {
    coaLoading.value = true;
    try {
        const params = {
            search,
            page: page + 1,
            rows: coaRowsPerPage.value,
            sortBy: coaSortField.value,
            sortDesc: coaSortOrder.value === -1,
            active: true // Only show active accounts
        };

        const response = await apiClient.get('/accounts', { params });
        const coaData = response.data.data || [];

        if (!Array.isArray(coaData)) {
            console.error('Expected array of COA but got:', typeof coaData);
            return;
        }

        coaList.value = coaData;
        coaTotal.value = response.data.total || coaData.length;
    } catch (error) {
        console.error('Error fetching COA:', error);
        coaList.value = [];
        coaTotal.value = 0;
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar COA',
            life: 3000
        });
    } finally {
        coaLoading.value = false;
    }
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
        formData.value.coa_id = selectedCoaModal.value.id;
        coaName.value = `${selectedCoaModal.value.code} - ${selectedCoaModal.value.name}`;
        showCoaModal.value = false;
        selectedCoaModal.value = null;
    }
};

// Watch untuk search COA
watch(coaSearch, (val) => {
    coaPage.value = 0;
    fetchCoaList(coaPage.value, val);
});

// === Cleanup on component unmount ===
onBeforeUnmount(() => {
    // Clean up any object URLs to prevent memory leaks
    if (filePreview.value && filePreview.value.type === 'image' && filePreview.value.url) {
        URL.revokeObjectURL(filePreview.value.url);
    }
});

// === Lifecycle ===
onMounted(async () => {
    if (route.params.id) {
        isEdit.value = true;
        await getPaymentDetails(route.params.id);
    }
});
</script>
