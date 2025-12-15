<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ isEdit ? 'Edit' : 'Tambah' }} Pajak Keluaran</div>
            </header>

            <div v-if="loading" class="flex justify-center items-center py-8">
                <i class="pi pi-spinner pi-spin text-2xl text-blue-600"></i>
                <div class="ml-2 text-gray-600">Memuat data...</div>
            </div>

            <div v-else class="space-y-4">
                <!-- Info Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Tanggal -->
                        <div class="flex flex-col gap-1">
                            <label for="tanggal" class="font-medium">Tanggal <span class="text-red-500">*</span></label>
                            <Calendar id="tanggal" v-model="pajakKeluaran.tanggal" dateFormat="dd/mm/yy" :showIcon="true" :class="{ 'p-invalid': submitted && !pajakKeluaran.tanggal }" />
                            <small class="p-error" v-if="submitted && !pajakKeluaran.tanggal">Tanggal harus diisi.</small>
                        </div>

                        <!-- Invoice -->
                        <div class="flex flex-col gap-1">
                            <label for="invoice" class="font-medium">No Invoice <span class="text-red-500">*</span></label>
                            <div class="flex gap-2">
                                <InputText id="invoice" v-model="pajakKeluaran.invoiceName" readonly :class="['flex-1', { 'p-invalid': submitted && !pajakKeluaran.invoiceId }]" placeholder="Pilih Invoice" />
                                <Button icon="pi pi-search" @click="openInvoiceModal" :disabled="isEdit" />
                            </div>
                            <small class="p-error" v-if="submitted && !pajakKeluaran.invoiceId">Invoice harus dipilih.</small>
                            <small v-if="isEdit" class="text-gray-500">Invoice tidak dapat diubah saat edit.</small>
                        </div>

                        <!-- No Faktur Pajak -->
                        <div class="flex flex-col gap-1">
                            <label for="noFakturPajak" class="font-medium">No Faktur Pajak <span class="text-red-500">*</span></label>
                            <InputText id="noFakturPajak" v-model="pajakKeluaran.noFakturPajak" :class="{ 'p-invalid': submitted && !pajakKeluaran.noFakturPajak }" placeholder="Contoh: 010.000-24.00000001" />
                            <small class="p-error" v-if="submitted && !pajakKeluaran.noFakturPajak">No Faktur Pajak harus diisi.</small>
                        </div>

                        <!-- Nama Klien -->
                        <div class="flex flex-col gap-1">
                            <label for="namaKlien" class="font-medium">Nama Klien <span class="text-red-500">*</span></label>
                            <InputText id="namaKlien" v-model="pajakKeluaran.namaKlien" :class="{ 'p-invalid': submitted && !pajakKeluaran.namaKlien }" />
                            <small class="p-error" v-if="submitted && !pajakKeluaran.namaKlien">Nama Klien harus diisi.</small>
                        </div>

                        <!-- NPWP Klien -->
                        <div class="flex flex-col gap-1">
                            <label for="npwpKlien" class="font-medium">NPWP Klien</label>
                            <InputText id="npwpKlien" v-model="pajakKeluaran.npwpKlien" placeholder="Opsional" />
                        </div>

                        <!-- DPP -->
                        <div class="flex flex-col gap-1">
                            <label for="dpp" class="font-medium">DPP <span class="text-red-500">*</span></label>
                            <InputNumber id="dpp" v-model="pajakKeluaran.dpp" mode="currency" currency="IDR" locale="id-ID" :minFractionDigits="2" :class="{ 'p-invalid': submitted && !pajakKeluaran.dpp }" :disabled="true" />
                            <small class="p-error" v-if="submitted && !pajakKeluaran.dpp">DPP harus diisi.</small>
                        </div>

                        <!-- PPN -->
                        <div class="flex flex-col gap-1">
                            <label for="ppn" class="font-medium">PPN (11%) <span class="text-red-500">*</span></label>
                            <InputNumber id="ppn" v-model="pajakKeluaran.ppn" mode="currency" currency="IDR" locale="id-ID" :minFractionDigits="2" :class="{ 'p-invalid': submitted && !pajakKeluaran.ppn }" :disabled="true" />
                            <small class="p-error" v-if="submitted && !pajakKeluaran.ppn">PPN harus diisi.</small>
                        </div>

                        <!-- Total -->
                        <div class="flex flex-col gap-1">
                            <label for="total" class="font-medium">Total <span class="text-red-500">*</span></label>
                            <InputNumber id="total" v-model="pajakKeluaran.total" mode="currency" currency="IDR" locale="id-ID" :minFractionDigits="2" :class="{ 'p-invalid': submitted && !pajakKeluaran.total }" :disabled="true" />
                            <small class="p-error" v-if="submitted && !pajakKeluaran.total">Total harus diisi.</small>
                        </div>
                    </div>
                </div>

                <!-- File Upload Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex flex-col gap-2">
                        <label for="dokumenPajak" class="font-medium mb-1">Dokumen Pajak (PDF) <span class="text-red-500">*</span></label>
                        <FileUpload
                            mode="basic"
                            :auto="true"
                            accept="application/pdf"
                            :maxFileSize="5000000"
                            @select="onFileSelect"
                            :class="['w-full', { 'p-invalid': submitted && !pajakKeluaran.dokumenPajak && !isEdit }]"
                            chooseLabel="Pilih File PDF"
                            class="mb-2"
                        />
                        <div v-if="pajakKeluaran.fileName" class="text-center text-lg font-medium mt-2">{{ pajakKeluaran.fileName }}</div>
                        <small class="block text-gray-500 mt-1">Format: PDF. Maksimal 5MB</small>
                        <small class="p-error" v-if="submitted && !pajakKeluaran.dokumenPajak && !isEdit">Dokumen Pajak harus diupload.</small>

                        <!-- Preview Card -->
                        <div v-if="previewUrl" class="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl mt-4 p-4">
                            <div class="flex justify-between items-center mb-2">
                                <div class="font-medium p-1">Preview:</div>
                            </div>
                            <object :data="previewUrl" type="application/pdf" width="100%" height="600" class="border rounded">
                                <div class="text-center p-8">
                                    <i class="pi pi-file-pdf text-4xl text-red-600 mb-3"></i>
                                    <p class="mb-3">PDF tidak dapat ditampilkan di browser ini</p>
                                    <Button label="Download untuk Lihat" icon="pi pi-download" @click="downloadFile" class="p-button-outlined" />
                                </div>
                            </object>
                        </div>
                    </div>
                </div>

                <!-- Sticky Form Actions -->
                <div class="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-3 -mx-3 -mb-3 flex gap-2 justify-end">
                    <Button type="button" label="Batal" class="p-button-secondary" icon="pi pi-times" @click="goBack" :disabled="loading" />
                    <Button type="submit" :label="isEdit ? 'Update' : 'Simpan'" icon="pi pi-check" class="p-button-success" :loading="loading" @click="savePajakKeluaran" />
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Invoice -->
    <Dialog v-model:visible="showInvoiceModal" :style="{ width: '1000px' }" header="Daftar Invoice (Status: UNPAID & PAID)" :modal="true">
        <div>
            <div class="flex justify-between items-center mb-4">
                <div class="flex items-center gap-2">
                    <span>Show</span>
                    <Dropdown v-model="rows" :options="[5, 10, 25, 50]" class="w-16" @change="fetchInvoiceList(0, invoiceSearch)" />
                    <span>entries</span>
                </div>
                <div>
                    <InputText v-model="invoiceSearch" placeholder="Search..." class="w-60" />
                </div>
            </div>

            <DataTable
                :value="invoiceList"
                :paginator="true"
                :rows="rows"
                :totalRecords="invoiceTotal"
                :loading="invoiceLoading"
                dataKey="id"
                :lazy="true"
                selectionMode="single"
                v-model:selection="selectedInvoice"
                :rowClass="getInvoiceRowClass"
                @rowSelect="onInvoiceRowSelect"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
                @page="onInvoicePage"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
            >
                <template #empty>
                    <div class="text-center py-4">
                        <p>Tidak ada invoice dengan status UNPAID atau PAID yang tersedia.</p>
                    </div>
                </template>

                <Column header="No." style="width: 80px">
                    <template #body="{ index }">
                        {{ index + 1 }}
                    </template>
                </Column>

                <Column field="no_invoice" header="No Invoice" :sortable="true">
                    <template #body="slotProps">
                        {{ slotProps.data.no_invoice }}
                    </template>
                </Column>

                <Column field="client_name" header="Klien" :sortable="true">
                    <template #body="slotProps">
                        {{ slotProps.data.client_name }}
                    </template>
                </Column>

                <Column field="tanggal_terbit" header="Tanggal" :sortable="true">
                    <template #body="slotProps">
                        {{ formatDate(slotProps.data.tanggal_terbit) }}
                    </template>
                </Column>

                <Column field="grand_total" header="Total" :sortable="true">
                    <template #body="slotProps">
                        {{ formatCurrency(slotProps.data.grand_total) }}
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
                <Button label="Pilih Invoice" @click="confirmInvoice" :disabled="!selectedInvoice" />
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import PajakKeluaranService from '@/service/PajakKeluaranService';
import Button from 'primevue/button';
import Calendar from 'primevue/calendar';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import FileUpload from 'primevue/fileupload';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Column from 'primevue/column';
import Toast from 'primevue/toast';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const pajakKeluaranService = new PajakKeluaranService();

const pajakKeluaran = ref({
    tanggal: new Date(),
    invoiceId: null,
    invoiceName: '',
    noFakturPajak: '',
    namaKlien: '',
    npwpKlien: '',
    dpp: 0,
    ppn: 0,
    total: 0,
    dokumenPajak: null,
    fileName: '',
    fileUrl: null
});

const loading = ref(false);
const submitted = ref(false);
const isEdit = ref(false);
const previewUrl = ref(null);

// Invoice Modal
const showInvoiceModal = ref(false);
const invoiceSearch = ref('');
const invoiceList = ref([]);
const invoiceTotal = ref(0);
const invoiceLoading = ref(false);
const invoicePage = ref(0);
const selectedInvoice = ref(null);
const rows = ref(5);
const sortField = ref('tanggal_terbit');
const sortOrder = ref(-1);

const fetchInvoiceList = async (page = 0, search = '') => {
    invoiceLoading.value = true;
    try {
        const response = await pajakKeluaranService.getPaidInvoices({
            page: page + 1,
            per_page: rows.value,
            search: search || '',
            sort_by: sortField.value,
            sort_order: sortOrder.value === 1 ? 'asc' : 'desc'
        });

        if (response.data) {
            invoiceList.value = response.data;
            invoiceTotal.value = response.total || response.data.length;
        }
    } catch (e) {
        console.error('Error fetching invoices:', e);
        invoiceList.value = [];
        invoiceTotal.value = 0;
    } finally {
        invoiceLoading.value = false;
    }
};

const onInvoicePage = (event) => {
    invoicePage.value = event.page;
    fetchInvoiceList(invoicePage.value, invoiceSearch.value);
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    fetchInvoiceList(invoicePage.value, invoiceSearch.value);
};

const onInvoiceRowSelect = (event) => {
    selectedInvoice.value = event.data;
};

const getInvoiceRowClass = (data) => {
    return selectedInvoice.value && selectedInvoice.value.id === data.id ? 'p-highlight' : '';
};

const openInvoiceModal = () => {
    if (isEdit.value) return;
    selectedInvoice.value = null;
    showInvoiceModal.value = true;
    fetchInvoiceList();
};

const closeInvoiceModal = () => {
    showInvoiceModal.value = false;
    selectedInvoice.value = null;
};

const confirmInvoice = () => {
    if (selectedInvoice.value) {
        pajakKeluaran.value.invoiceId = selectedInvoice.value.id;
        pajakKeluaran.value.invoiceName = selectedInvoice.value.no_invoice;
        pajakKeluaran.value.namaKlien = selectedInvoice.value.client_name || '';

        // Calculate DPP (subtotal after discount)
        pajakKeluaran.value.dpp = selectedInvoice.value.subtotal_after_discount || 0;

        // Get PPN amount
        pajakKeluaran.value.ppn = selectedInvoice.value.ppn_amount || 0;

        // Calculate total
        pajakKeluaran.value.total = pajakKeluaran.value.dpp + pajakKeluaran.value.ppn;

        showInvoiceModal.value = false;
        selectedInvoice.value = null;
    }
};

watch(invoiceSearch, (val) => {
    invoicePage.value = 0;
    fetchInvoiceList(invoicePage.value, val);
});

const loadPajakKeluaran = async (id) => {
    try {
        loading.value = true;
        const data = await pajakKeluaranService.getPajakKeluaranById(id);

        pajakKeluaran.value = {
            tanggal: data.tanggal ? new Date(data.tanggal) : new Date(),
            invoiceId: data.invoice_id,
            invoiceName: data.no_invoice || '',
            noFakturPajak: data.no_faktur_pajak,
            namaKlien: data.nama_klien,
            npwpKlien: data.npwp_klien || '',
            dpp: parseFloat(data.dpp) || 0,
            ppn: parseFloat(data.ppn) || 0,
            total: parseFloat(data.total) || 0,
            dokumenPajak: null,
            fileName: data.dokumen_pajak ? data.dokumen_pajak.split('/').pop() : '',
            fileUrl: data.dokumen_pajak
        };

        // Load preview if file exists
        if (data.dokumen_pajak) {
            try {
                const response = await pajakKeluaranService.previewDokumen(id);
                previewUrl.value = response.url;
            } catch (err) {
                console.error('Error loading preview:', err);
            }
        }
    } catch (error) {
        console.error('Error loading pajak keluaran:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data pajak keluaran',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const onFileSelect = async (event) => {
    if (event.files && event.files[0]) {
        const file = event.files[0];
        pajakKeluaran.value.dokumenPajak = file;
        pajakKeluaran.value.fileName = file.name;

        // Clean up previous preview
        if (previewUrl.value) {
            URL.revokeObjectURL(previewUrl.value);
        }

        if (file.type === 'application/pdf') {
            previewUrl.value = URL.createObjectURL(file);
        }
    }
};

const getStatusSeverity = (status) => {
    switch (status) {
        case 'paid':
            return 'success';
        case 'unpaid':
            return 'danger';
        case 'partial':
            return 'warning';
        case 'draft':
            return 'info';
        case 'void':
            return 'secondary';
        default:
            return 'info';
    }
};

const downloadFile = () => {
    if (previewUrl.value) {
        const a = document.createElement('a');
        a.href = previewUrl.value;
        a.download = pajakKeluaran.value.fileName || 'dokumen-pajak.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
};

const savePajakKeluaran = async () => {
    submitted.value = true;

    let hasError = false;

    if (!pajakKeluaran.value.tanggal) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Tanggal harus diisi', life: 3000 });
        hasError = true;
    }

    if (!pajakKeluaran.value.invoiceId) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Invoice harus dipilih', life: 3000 });
        hasError = true;
    }

    if (!pajakKeluaran.value.noFakturPajak) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'No Faktur Pajak harus diisi', life: 3000 });
        hasError = true;
    }

    if (!pajakKeluaran.value.namaKlien) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Nama Klien harus diisi', life: 3000 });
        hasError = true;
    }

    if (!isEdit.value && !pajakKeluaran.value.dokumenPajak) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Dokumen Pajak harus diupload', life: 3000 });
        hasError = true;
    }

    if (hasError) return;

    try {
        loading.value = true;

        const formData = new FormData();
        formData.append('invoice_id', pajakKeluaran.value.invoiceId);

        // Format tanggal ke YYYY-MM-DD
        if (pajakKeluaran.value.tanggal) {
            const tgl = new Date(pajakKeluaran.value.tanggal);
            const year = tgl.getFullYear();
            const month = String(tgl.getMonth() + 1).padStart(2, '0');
            const day = String(tgl.getDate()).padStart(2, '0');
            formData.append('tanggal', `${year}-${month}-${day}`);
        }

        formData.append('no_faktur_pajak', pajakKeluaran.value.noFakturPajak);
        formData.append('nama_klien', pajakKeluaran.value.namaKlien);
        formData.append('npwp_klien', pajakKeluaran.value.npwpKlien || '');
        formData.append('dpp', pajakKeluaran.value.dpp);
        formData.append('ppn', pajakKeluaran.value.ppn);
        formData.append('total', pajakKeluaran.value.total);

        if (pajakKeluaran.value.dokumenPajak) {
            formData.append('dokumen_pajak', pajakKeluaran.value.dokumenPajak);
        }

        if (isEdit.value) {
            formData.append('_method', 'PUT');
            await pajakKeluaranService.updatePajakKeluaran(route.params.id, formData);
            toast.add({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Pajak Keluaran berhasil diperbarui',
                life: 3000
            });
        } else {
            await pajakKeluaranService.createPajakKeluaran(formData);
            toast.add({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Pajak Keluaran berhasil ditambahkan',
                life: 3000
            });
        }
        goBack();
    } catch (error) {
        console.error('Error saving pajak keluaran:', error);
        let errorMessage = `Gagal ${isEdit.value ? 'memperbarui' : 'menambahkan'} pajak keluaran`;
        if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error.response?.data?.errors) {
            errorMessage = Object.values(error.response.data.errors).flat().join(', ');
        }
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
            life: 5000
        });
    } finally {
        loading.value = false;
    }
};

const goBack = () => {
    router.push('/pajak-keluaran');
};

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR'
    }).format(value || 0);
};

onMounted(() => {
    if (route.params.id) {
        isEdit.value = true;
        loadPajakKeluaran(route.params.id);
    }
});
</script>

<style scoped>
.card {
    background: var(--surface-card);
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
