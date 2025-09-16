<template>
    <div class="min-h-screen bg-gray-50 p-4 md:p-6">
        <div class="max-w-6xl mx-auto">
            <!-- Header Section -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 mb-1">Detail Invoice</h1>
                        <p class="text-gray-600">Informasi lengkap invoice</p>
                    </div>
                    <Tag :value="data?.status?.toUpperCase() || 'DRAFT'" :severity="getStatusSeverity(data?.status)" :style="data?.status === 'unpaid' ? 'background-color: #fff1a1; color: #c2b151; border-color: #eab308;' : ''" />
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
                            <label class="text-sm font-medium text-gray-600">No Invoice</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.no_invoice || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Tanggal Terbit</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ formatDate(data.tanggal_terbit) }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Faktur Pajak</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.faktur_pajak || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">No Penawaran</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.penawaran?.no_surat || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Jenis Invoice</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.type || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Termin</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.termin?.nama_termin || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Jatuh Tempo</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">
                                {{ data.tipe_jatuh_tempo === 'hari' ? (data.jatuh_tempo_days ? `${data.jatuh_tempo_days} Hari` : '-') : data.jatuh_tempo_date ? formatDate(data.jatuh_tempo_date) : '-' }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Client Information Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Client</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Client</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_name || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">PIC</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_pic || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">No HP</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_phone || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Alamat</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_address || '-' }}</div>
                        </div>
                    </div>
                </div>

                <!-- Detail Items Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Detail Faktur Kerja</h2>

                    <div class="overflow-hidden border border-gray-200 rounded-md">
                        <!-- Table Header -->
                        <div class="grid grid-cols-12 bg-primary-600 text-white p-3 font-medium text-sm">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-4">Produk & Layanan</div>
                            <div class="col-span-2 text-center">Qty</div>
                            <div class="col-span-2 text-center">Satuan</div>
                            <div class="col-span-3 text-right">Harga</div>
                        </div>

                        <!-- Table Body -->
                        <div v-for="(item, idx) in data.details" :key="idx" class="grid grid-cols-12 p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <div class="col-span-1 text-center text-gray-600">{{ idx + 1 }}</div>
                            <div class="col-span-4">{{ item.nama }}</div>
                            <div class="col-span-2 text-center">{{ item.qty }}</div>
                            <div class="col-span-2 text-center">{{ item.satuan }}</div>
                            <div class="col-span-3 text-right">{{ formatCurrency(item.harga_satuan) }}</div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!data.details || data.details.length === 0" class="p-8 text-center text-gray-500">
                            <i class="pi pi-file text-3xl mb-2"></i>
                            <p>Belum ada item ditambahkan</p>
                        </div>
                    </div>

                    <!-- Summary Section -->
                    <div class="mt-6 bg-gray-50 rounded-md border border-gray-200 overflow-hidden">
                        <div class="grid grid-cols-12 p-4 border-b border-gray-200">
                            <div class="col-span-9 text-right font-medium">Total</div>
                            <div class="col-span-3 text-right">{{ formatCurrency(data.subtotal) }}</div>
                        </div>

                        <div class="grid grid-cols-12 p-4 border-b border-gray-200">
                            <div class="col-span-9 text-right font-medium">PPN ({{ data.ppn_percent }}%)</div>
                            <div class="col-span-3 text-right">{{ formatCurrency(data.ppn_amount) }}</div>
                        </div>

                        <div class="grid grid-cols-12 p-4 bg-primary-600 text-white">
                            <div class="col-span-9 text-right font-medium">Grand Total</div>
                            <div class="col-span-3 text-right font-medium">{{ formatCurrency(data.grand_total) }}</div>
                        </div>
                        <div class="grid grid-cols-12 p-4 bg-blue-50 text-blue-900 border-t border-blue-100">
                            <div class="col-span-9 text-right font-medium">Total per Termin</div>
                            <div class="col-span-3 text-right font-semibold">
                                {{
                                    (() => {
                                        const grandTotal = Number(data.grand_total) || 0;
                                        let percent = 100;
                                        let termin = data.termin;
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
                                        return formatCurrency((grandTotal * percent) / 100);
                                    })()
                                }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-center">
                        <!-- Left side - Action buttons -->
                        <div class="mt-3 sm:mt-0">
                            <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'invoice_list' })" />
                        </div>
                        <!-- Right side - Back button -->
                        <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-file-pdf" label="Export PDF" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />
                            <Button v-if="canEdit" type="button" icon="pi pi-pencil" label="Edit" severity="success" @click="router.push({ name: 'invoice_edit', params: { id: data.id } })" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loading State -->
            <div v-else-if="!errorMessage" class="flex items-center justify-center py-20">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-4xl text-primary-500 mb-3"></i>
                    <p class="text-gray-600">Memuat data invoice...</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import axios from '@/axios';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const toast = useToast();
const id = route.params?.id;
const errorMessage = ref('');
const data = ref(null);
const exportLoading = ref(false);

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
};

const getStatusSeverity = (status) => {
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

const canEdit = computed(() => {
    if (!data.value) return false;
    return data.value.status !== 'paid' && data.value.status !== 'void';
});

const loadData = async () => {
    if (!id) return;
    try {
        const response = await axios.get(`/invoices/${id}`);
        data.value = response.data;
    } catch (error) {
        console.error('Error loading invoice:', error);
        errorMessage.value = 'Gagal memuat data invoice';
    }
};

const exportPDF = async (id) => {
    try {
        exportLoading.value = true;
        const response = await axios.get(`/invoices/${id}/export-pdf`, {
            responseType: 'blob',
            timeout: 30000 // 30 seconds timeout for PDF generation
        });

        // Create blob and download link
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const fileURL = window.URL.createObjectURL(blob);

        // Create sanitized filename using invoice number
        const sanitizedFilename = data.value.no_invoice.replace(/[/\\:*?"<>|]/g, '-');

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
            summary: 'Berhasil',
            detail: 'PDF berhasil di-export',
            life: 3000
        });
    } catch (error) {
        console.error('Error exporting PDF:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengexport PDF',
            life: 5000
        });
    } finally {
        exportLoading.value = false;
    }
};

onMounted(() => {
    loadData();
});
</script>

<style scoped>
/* Minimal animations */
.transition-colors {
    transition:
        background-color 0.15s ease-in-out,
        color 0.15s ease-in-out;
}

/* Focus states for accessibility */
button:focus,
.btn:focus {
    outline: 2px solid var(--color-primary, #3b82f6);
    outline-offset: 2px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
    .grid-cols-12 > div {
        font-size: 0.875rem;
        padding: 0.5rem;
    }
}

@media (max-width: 640px) {
    .p-6 {
        padding: 1rem;
    }

    .text-2xl {
        font-size: 1.25rem;
    }

    .flex.gap-3 {
        flex-direction: column;
        gap: 0.75rem;
    }

    .flex.gap-3 button {
        width: 100%;
        justify-content: center;
    }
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

/* Clean hover effects */
.hover\:bg-gray-50:hover {
    background-color: #f9fafb;
}

/* Button styles */
button[disabled] {
    cursor: not-allowed;
    opacity: 0.6;
}

.bg-green-600:hover {
    background-color: #059669;
}

.bg-green-700:hover {
    background-color: #047857;
}

.disabled\:bg-gray-400:disabled {
    background-color: #9ca3af;
    cursor: not-allowed;
}

.disabled\:bg-gray-100:disabled {
    background-color: #f3f4f6;
    cursor: not-allowed;
}

.disabled\:text-gray-400:disabled {
    color: #9ca3af;
}
</style>
