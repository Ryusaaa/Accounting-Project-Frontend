<template>
    <div class="min-h-screen bg-gray-50 p-4 md:p-6">
        <ConfirmDialog />
        <div class="max-w-6xl mx-auto">
            <!-- Header Section -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 mb-1">Detail Pembayaran</h1>
                        <p class="text-gray-600">Informasi lengkap pembayaran</p>
                    </div>
                    <Tag :value="data?.status?.toUpperCase() || 'UNVALIDATED'" :severity="getStatusSeverity(data?.status)" />
                </div>
            </div>

            <!-- Error Message -->
            <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center">
                <i class="pi pi-exclamation-circle mr-3"></i>
                {{ errorMessage }}
            </div>

            <div v-if="data" class="space-y-6">
                <!-- Basic Information Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Dasar</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">No Transaksi</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.no_transaksi || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">COA</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">
                                <div v-if="data.account" class="flex flex-col">
                                    <span class="font-medium">{{ data.account.name }}</span>
                                    <span class="text-xs text-gray-500">{{ data.account.code }}</span>
                                </div>
                                <span v-else>-</span>
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Tanggal Pembayaran</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ formatDate(data.tanggal_pembayaran) }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Jumlah Pembayaran</label>
                            <div class="bg-primary-50 p-3 rounded-md border border-primary-200 font-semibold text-primary-700">
                                {{ formatCurrency(data.jumlah_pembayaran) }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Status</label>
                            <div class="flex items-center">
                                <Tag :value="data.status?.toUpperCase() || 'UNVALIDATED'" :severity="getStatusSeverity(data.status)" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bukti Pembayaran Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Bukti Pembayaran</h2>

                    <div v-if="data.bukti_pembayaran" class="space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">File Bukti Pembayaran</label>
                            <div class="bg-gray-50 p-4 rounded-md border border-gray-200">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center space-x-3">
                                        <i :class="getFileIcon(data.bukti_pembayaran)" class="text-2xl text-gray-400"></i>
                                        <div>
                                            <p class="text-sm font-medium text-gray-900">{{ getFileName(data.bukti_pembayaran) }}</p>
                                            <p class="text-xs text-gray-500">{{ getFileType(data.bukti_pembayaran) }}</p>
                                        </div>
                                    </div>
                                    <div class="flex space-x-2">
                                        <Button type="button" icon="pi pi-download" label="Download" size="small" @click="downloadFile(data.id, `bukti-pembayaran-${data.no_transaksi}`)" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Image/PDF Preview Section with Slide Animation -->
                        <Transition
                            name="slide-down"
                            enter-active-class="transition-all duration-500 ease-out"
                            leave-active-class="transition-all duration-300 ease-in"
                            enter-from-class="opacity-0 transform -translate-y-4 max-h-0"
                            enter-to-class="opacity-100 transform translate-y-0 max-h-screen"
                            leave-from-class="opacity-100 transform translate-y-0 max-h-screen"
                            leave-to-class="opacity-0 transform -translate-y-4 max-h-0"
                        >
                            <div v-if="showPreview && selectedImage" class="mt-4 overflow-hidden">
                                <div class="bg-gray-100 p-4 rounded-lg border-2 border-dashed border-gray-300">
                                    <div class="flex justify-between items-center mb-3">
                                        <h3 class="text-sm font-medium text-gray-700">Preview Bukti Pembayaran</h3>
                                    </div>

                                    <!-- Image Preview -->
                                    <div v-if="isImageFile(data.bukti_pembayaran)" class="flex justify-center bg-white rounded-lg p-4 shadow-inner">
                                        <img
                                            :src="selectedImage"
                                            :alt="'Bukti pembayaran ' + data?.no_transaksi"
                                            class="max-w-full max-h-96 object-contain rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300"
                                            @error="imageError = true"
                                            @load="imageLoaded = true"
                                        />
                                    </div>

                                    <!-- PDF Preview -->
                                    <div v-else-if="isPdfFile(data.bukti_pembayaran)" class="bg-white rounded-lg shadow-inner">
                                        <iframe :src="selectedImage" class="w-full h-[600px] rounded-lg border-0" @error="imageError = true" @load="imageLoaded = true" />
                                    </div>

                                    <div class="mt-3 text-center">
                                        <p class="text-xs text-gray-500">{{ getFileName(data.bukti_pembayaran) }}</p>
                                    </div>
                                </div>
                            </div>
                        </Transition>

                        <!-- Loading state -->
                        <div v-if="showPreview && !selectedImage && !imageError" class="mt-4 text-center py-8">
                            <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                            <p class="text-sm text-gray-500">Memuat preview...</p>
                        </div>

                        <!-- Error state -->
                        <div v-if="showPreview && imageError" class="mt-4 text-center py-8 bg-red-50 rounded-lg border border-red-200">
                            <i class="pi pi-exclamation-triangle text-2xl text-red-400 mb-2"></i>
                            <p class="text-sm text-red-600">Gagal memuat preview file</p>
                        </div>
                    </div>

                    <div v-else class="text-center py-8 text-gray-500">
                        <i class="pi pi-file text-3xl mb-2"></i>
                        <p>Belum ada bukti pembayaran</p>
                    </div>
                </div>

                <!-- Related Invoice Information (if available) -->
                <div v-if="invoiceData" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Invoice Terkait</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">No Invoice</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ invoiceData.no_invoice || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Client</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ invoiceData.client_name || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Total Invoice</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ formatCurrency(invoiceData.grand_total) }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Sudah Dibayar</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">
                                {{ formatCurrency(validatedPaidAmount) }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Sisa Pembayaran</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">
                                {{ formatCurrency(actualRemaining) }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Status Invoice</label>
                            <div class="flex items-center">
                                <Tag :value="invoiceData.status?.toUpperCase()" :severity="getInvoiceStatusSeverity(invoiceData.status)" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Keterangan Card -->
                <div v-if="data.keterangan" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Keterangan</h2>
                    <div class="bg-gray-50 p-4 rounded-md border text-gray-700">
                        {{ data.keterangan }}
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div class="flex flex-col sm:flex-row justify-between gap-3">
                        <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'pembayaran_list' })" />

                        <div class="flex flex-col sm:flex-row gap-3">
                            <Button v-if="canValidate" type="button" icon="pi pi-check" label="Validasi" severity="success" @click="validatePayment" />
                            <Button v-if="canEdit" type="button" icon="pi pi-pencil" label="Edit" @click="router.push({ name: 'pembayaran_edit', params: { id: data.id } })" />
                            <Button v-if="canDelete" type="button" icon="pi pi-trash" label="Nonaktifkan" severity="danger" @click="confirmDelete" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loading State -->
            <div v-else-if="!errorMessage" class="flex items-center justify-center py-20">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-4xl text-primary-500 mb-3"></i>
                    <p class="text-gray-600">Memuat data pembayaran...</p>
                </div>
            </div>
        </div>

        <!-- Delete Confirmation Dialog -->
        <Dialog v-model:visible="showDeleteDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" :closable="false">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span>
                    Apakah anda yakin ingin menghapus pembayaran <b>{{ data?.no_transaksi }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showDeleteDialog = false" />
                <Button label="Ya, Nonaktifkan" icon="pi pi-check" severity="danger" @click="handleDelete" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import axios from '@/axios';
import Button from 'primevue/button';
import ConfirmDialog from 'primevue/confirmdialog';
import Dialog from 'primevue/dialog';
import Tag from 'primevue/tag';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const confirm = useConfirm();
const toast = useToast();

const id = route.params?.id;
const errorMessage = ref('');
const data = ref(null);
const invoiceData = ref(null);
const imageError = ref(false);
const imageLoaded = ref(false);
const showPreview = ref(false);
const selectedImage = ref(null);

// Update preview URL when data changes
watch(
    () => data.value?.id,
    async (newId) => {
        if (newId && data.value.bukti_pembayaran) {
            selectedImage.value = await getFileUrl(newId);
            showPreview.value = true;
        }
    }
);

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0,00';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};

const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
};

const getStatusSeverity = (status) => {
    switch (status) {
        case 'validated':
            return 'success';
        case 'unvalidated':
            return 'info';
        case 'rejected':
            return 'danger';
        default:
            return 'secondary';
    }
};

const getInvoiceStatusSeverity = (status) => {
    switch (status) {
        case 'paid':
            return 'success';
        case 'unpaid':
            return 'warning';
        case 'overdue':
            return 'danger';
        case 'void':
            return 'danger';
        case 'draft':
        default:
            return 'secondary';
    }
};

const getFileName = (filePath) => {
    if (!filePath) return '';
    return filePath.split('/').pop() || filePath;
};

const getFileUrl = async (id) => {
    if (!id) return '';
    try {
        const response = await axios.get(`/pembayaran/${id}/preview-bukti`);
        return response.data.url || response.data;
    } catch (error) {
        console.error('Error getting preview URL:', error);
        return '';
    }
};

const togglePreview = async () => {
    if (showPreview.value) {
        closePreview();
    } else {
        showPreview.value = true;
        imageError.value = false;
        imageLoaded.value = false;

        if (!selectedImage.value) {
            selectedImage.value = await getFileUrl(data.value.id);
        }

        if (!selectedImage.value) {
            toast.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Gagal memuat preview bukti pembayaran',
                life: 3000
            });
            showPreview.value = false;
        }
    }
};

const closePreview = () => {
    showPreview.value = false;
};

const downloadFile = async (id, filename) => {
    try {
        const token = localStorage.getItem('access_token');
        const response = await axios.get(`/pembayaran/${id}/download-bukti`, {
            responseType: 'blob',
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/octet-stream'
            }
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;

        // Get file extension from Content-Type header
        const contentType = response.headers['content-type'];
        let extension = '.pdf'; // default extension

        if (contentType) {
            if (contentType.includes('image/jpeg')) extension = '.jpg';
            else if (contentType.includes('image/png')) extension = '.png';
            else if (contentType.includes('image/gif')) extension = '.gif';
            else if (contentType.includes('application/pdf')) extension = '.pdf';
        }

        link.download = `${filename}${extension}`;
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

const canValidate = computed(() => {
    if (!data.value) return false;
    return data.value.status === 'unvalidated';
});

const canEdit = computed(() => {
    if (!data.value) return false;
    return data.value.status !== 'validated';
});

const canDelete = computed(() => {
    if (!data.value) return false;
    return data.value.status === 'unvalidated';
});

const validatePayment = async () => {
    try {
        const token = localStorage.getItem('access_token');
        await axios.patch(`/pembayaran/${data.value.id}/validate`, null, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        });
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Pembayaran berhasil divalidasi',
            life: 3000
        });
        await loadData(); // Refresh data
    } catch (error) {
        console.error('Error validating payment:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memvalidasi pembayaran',
            life: 3000
        });
    }
};

const showDeleteDialog = ref(false);

const confirmDelete = () => {
    showDeleteDialog.value = true;
};

const handleDelete = async () => {
    try {
        const token = localStorage.getItem('access_token');
        await axios.delete(`/pembayaran/${data.value.id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        });
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Pembayaran berhasil dihapus',
            life: 3000
        });
        router.push({ name: 'pembayaran_list' });
    } catch (error) {
        console.error('Error deleting payment:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menghapus pembayaran',
            life: 3000
        });
    } finally {
        showDeleteDialog.value = false;
    }
};

// Add new helper functions
const getFileIcon = (filePath) => {
    if (!filePath) return 'pi pi-file';
    const ext = filePath.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        return 'pi pi-image';
    } else if (ext === 'pdf') {
        return 'pi pi-file-pdf';
    }
    return 'pi pi-file';
};

const getFileType = (filePath) => {
    if (!filePath) return '';
    const ext = filePath.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        return 'Gambar';
    } else if (ext === 'pdf') {
        return 'Dokumen PDF';
    }
    return 'File';
};

const isImageFile = (filePath) => {
    if (!filePath) return false;
    const ext = filePath.split('.').pop().toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
};

const isPdfFile = (filePath) => {
    if (!filePath) return false;
    const ext = filePath.split('.').pop().toLowerCase();
    return ext === 'pdf';
};

// Update the watch to automatically show preview
watch(
    () => data.value?.id,
    async (newId) => {
        if (newId && data.value.bukti_pembayaran) {
            selectedImage.value = await getFileUrl(newId);
            showPreview.value = true;
        }
    }
);

const loadData = async () => {
    if (!id) return;
    try {
        const response = await axios.get(`/pembayaran/${id}`);
        data.value = response.data;

        // Load related invoice data if invoice_id exists
        if (data.value.invoice_id) {
            try {
                // ✅ PERUBAHAN: Load invoice dengan pembayaran DAN pajakPotongan
                const invoiceResponse = await axios.get(`/invoices/${data.value.invoice_id}`, {
                    params: { with: ['pembayaran', 'pajakPotongan'] }
                });
                invoiceData.value = invoiceResponse.data.data || invoiceResponse.data;

                // Jika tidak ada field pembayaran, fetch manual
                if (!invoiceData.value.pembayaran) {
                    const pembayaranResponse = await axios.get('/pembayaran', {
                        params: {
                            invoice_id: data.value.invoice_id,
                            status: 'validated',
                            per_page: 100
                        }
                    });
                    invoiceData.value.pembayaran = pembayaranResponse.data.data || [];
                }

                // ✅ TAMBAHAN: Jika tidak ada field pajak_potongan, fetch manual
                if (!invoiceData.value.pajak_potongan) {
                    const potonganResponse = await axios.get('/pajak-potongan', {
                        params: {
                            invoice_id: data.value.invoice_id,
                            status: 'validated',
                            per_page: 100
                        }
                    });
                    invoiceData.value.pajak_potongan = potonganResponse.data.data || [];
                }

                console.log('Invoice data loaded:', {
                    invoice_id: invoiceData.value.id,
                    pembayaran_count: invoiceData.value.pembayaran?.length || 0,
                    potongan_count: invoiceData.value.pajak_potongan?.length || 0
                });
            } catch (invoiceError) {
                console.warn('Could not load invoice data:', invoiceError);
            }
        }
    } catch (error) {
        console.error('Error loading payment:', error);
        errorMessage.value = 'Gagal memuat data pembayaran';
    }
};

const validatedPaidAmount = computed(() => {
    if (!invoiceData.value || !invoiceData.value.pembayaran) return 0;

    return invoiceData.value.pembayaran.filter((p) => p.invoice_id === invoiceData.value.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0);
});

const validatedPotonganAmount = computed(() => {
    if (!invoiceData.value || !invoiceData.value.pajak_potongan) return 0;

    return invoiceData.value.pajak_potongan.filter((p) => p.invoice_id === invoiceData.value.id && p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_potongan) || 0), 0);
});

const actualRemaining = computed(() => {
    if (!invoiceData.value) return 0;
    const total = Number(invoiceData.value.grand_total) || 0;
    const totalPaid = validatedPaidAmount.value + validatedPotonganAmount.value;
    return Math.max(total - totalPaid, 0);
});
onMounted(() => {
    loadData();
});
</script>

<style scoped>
/* Slide down animation */
.slide-down-enter-active,
.slide-down-leave-active {
    transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    transform-origin: top;
}

.slide-down-enter-from {
    opacity: 0;
    transform: translateY(-20px) scaleY(0.8);
    max-height: 0;
}

.slide-down-enter-to {
    opacity: 1;
    transform: translateY(0) scaleY(1);
    max-height: 1000px;
}

.slide-down-leave-from {
    opacity: 1;
    transform: translateY(0) scaleY(1);
    max-height: 1000px;
}

.slide-down-leave-to {
    opacity: 0;
    transform: translateY(-20px) scaleY(0.8);
    max-height: 0;
}

/* Clean hover effects */
.hover\:bg-gray-50:hover {
    background-color: #f9fafb;
}

/* Image preview styles */
img {
    transition: all 0.3s ease-in-out;
}

img:hover {
    transform: scale(1.02);
}

/* Print optimization */
@media print {
    .bg-gray-50 {
        background: white !important;
    }

    .shadow-sm {
        box-shadow: none !important;
        border: 1px solid #e5e7eb !important;
    }

    /* Hide action buttons when printing */
    .bg-white.rounded-lg.shadow-sm.border.border-gray-200.p-6:last-child {
        display: none !important;
    }
}

/* Loading animation */
@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

.animate-fade-in {
    animation: fadeIn 0.3s ease-in-out;
}
</style>
