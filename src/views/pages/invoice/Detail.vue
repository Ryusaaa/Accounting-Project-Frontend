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
                        <!-- Nama Client -->
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Client</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_name || '-' }}</div>
                        </div>

                        <!-- Perusahaan -->
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Perusahaan</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_pic || '-' }}</div>
                        </div>

                        <!-- Domisili (BARU) -->
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Domisili</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_domisili || '-' }}</div>
                        </div>
                    </div>

                    <!-- Alamat Client (full width) -->
                    <div class="mt-6 space-y-2">
                        <label class="text-sm font-medium text-gray-600">Alamat Client</label>
                        <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_address || '-' }}</div>
                    </div>
                </div>

                <!-- Detail Items Card -->
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <!-- Card Header -->
                    <div class="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                        <h2 class="text-xl font-semibold text-gray-800">Detail Faktur Kerja</h2>
                    </div>

                    <!-- Table Container -->
                    <div class="overflow-x-auto">
                        <!-- Table Header -->
                        <div class="grid grid-cols-12 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 font-semibold text-sm tracking-wide">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-5">Produk & Layanan</div>
                            <div class="col-span-2 text-center">Qty</div>
                            <div class="col-span-2 text-center">Harga Satuan</div>
                            <div class="col-span-2 text-center">Total Harga</div>
                        </div>

                        <!-- Table Body -->
                        <div class="divide-y divide-gray-100">
                            <div v-for="(item, idx) in data.details" :key="idx" class="grid grid-cols-12 px-6 py-4 hover:bg-blue-50 transition-all duration-200 group">
                                <!-- Number -->
                                <div class="col-span-1 flex items-center justify-center">
                                    <span class="w-7 h-7 bg-gray-100 group-hover:bg-blue-100 text-gray-600 group-hover:text-green-600 rounded-full flex items-center justify-center text-sm font-medium transition-colors">
                                        {{ idx + 1 }}
                                    </span>
                                </div>

                                <!-- Product & Service -->
                                <div class="col-span-5 flex items-center">
                                    <span class="text-gray-800 font-medium">{{ item.modul }}</span>
                                </div>

                                <!-- Quantity -->
                                <div class="col-span-2 flex items-center justify-center">
                                    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 group-hover:bg-green-200 transition-colors">
                                        {{ formatQty(item.qty) }}
                                    </span>
                                </div>

                                <!-- Unit/Harga Satuan -->
                                <div class="col-span-2 flex items-center justify-center">
                                    <span class="text-gray-900 font-semibold">{{ formatCurrencyDecimal(calculateUnitPrice(item)) }}</span>
                                </div>

                                <!-- Price -->
                                <div class="col-span-2 flex items-center justify-end">
                                    <span class="text-gray-900 font-semibold">{{ formatCurrencyDecimal(item.total) }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!data.details || data.details.length === 0" class="flex flex-col items-center justify-center py-16 px-6">
                            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                                    />
                                </svg>
                            </div>
                            <p class="text-gray-500 font-medium">Belum ada item ditambahkan</p>
                            <p class="text-gray-400 text-sm mt-1">Tambahkan item untuk melihat detail</p>
                        </div>
                    </div>

                    <!-- Summary Section -->
                    <div class="border-t border-gray-200 bg-gray-50">
                        <!-- Subtotal -->
                        <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                            <span class="text-gray-700 font-medium">DPP</span>
                            <span class="text-gray-900 font-semibold text-lg">{{ formatCurrencyDecimal(data.subtotal) }}</span>
                        </div>

                        <!-- Discount - hanya tampil jika ada diskon -->
                        <div v-if="data.discount_amount && data.discount_amount > 0" class="flex justify-between items-center px-6 py-3 border-b border-gray-200 bg-yellow-50">
                            <span class="text-gray-700 font-medium">
                                Diskon
                                <span v-if="data.discount_type === 'percentage'">({{ data.discount_value }}%)</span>
                            </span>
                            <span class="text-red-600 font-semibold text-lg">- {{ formatCurrencyDecimal(data.discount_amount) }}</span>
                        </div>

                        <!-- Subtotal After Discount -->
                        <div v-if="data.discount_amount && data.discount_amount > 0" class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                            <span class="text-gray-700 font-medium">DPP Setelah Diskon</span>
                            <span class="text-gray-900 font-semibold text-lg">{{ formatCurrencyDecimal(data.subtotal_after_discount) }}</span>
                        </div>

                        <!-- PPN -->
                        <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                            <span class="text-gray-700 font-medium">PPN ({{ data.ppn_percent }}%)</span>
                            <span class="text-gray-900 font-semibold text-lg">{{ formatCurrencyDecimal(data.ppn_amount) }}</span>
                        </div>

                        <!-- Grand Total -->
                        <div class="flex justify-between items-center px-6 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white">
                            <span class="font-semibold text-lg">Grand Total</span>
                            <span class="font-bold text-xl">{{ formatCurrencyDecimal(data.grand_total) }}</span>
                        </div>

                        <!-- Informasi Split Pembayaran -->
                        <div class="border-t border-gray-200 bg-blue-50 dark:bg-blue-900">
                            <!-- <div class="flex justify-between items-center px-6 py-3">
                                <span class="text-sm font-medium text-blue-700 dark:text-blue-200"> Pembayaran Pokok (Tanpa PPN) </span>
                                <span class="text-blue-900 dark:text-blue-100 font-semibold">
                                    {{ formatCurrencyDecimal(data.subtotal_after_discount) }}
                                </span>
                            </div> -->
                            <!-- <div class="flex justify-between items-center px-6 py-3 border-t border-blue-200">
                                <span class="text-sm font-medium text-orange-700 dark:text-orange-200"> PPN untuk Potongan Pajak </span>
                                <span class="text-orange-900 dark:text-orange-100 font-semibold">
                                    {{ formatCurrencyDecimal(data.ppn_amount) }}
                                </span>
                            </div> -->
                        </div>

                        <!-- Total per Termin - hanya tampil jika ada termin -->
                        <div v-if="data.termin && data.termin.persentase" class="flex justify-between items-center px-6 py-3 bg-blue-50 text-blue-900 border-t border-blue-100">
                            <span class="font-medium">Total per Termin ({{ data.termin.persentase }}%)</span>
                            <span class="font-bold text-lg">
                                {{ formatCurrencyDecimal((Number(data.grand_total) * Number(data.termin.persentase)) / 100) }}
                            </span>
                        </div>

                        <!-- Total Invoice Penuh - tampil jika TIDAK ada termin
                        <div v-else class="flex justify-between items-center px-6 py-3 bg-gray-100 text-gray-900 border-t border-gray-200">
                            <span class="font-medium">Total Invoice (Tanpa Termin)</span>
                            <span class="font-bold text-lg">
                                {{ formatCurrencyDecimal(data.grand_total) }}
                            </span>
                        </div> -->
                    </div>

                    <!-- Info Pembayaran Card -->
                    <div v-if="data.status !== 'draft'" class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                        <!-- Card Header -->
                        <div class="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
                            <h2 class="text-xl font-semibold text-gray-800">Status Pembayaran Invoice</h2>
                        </div>

                        <!-- Info Content -->
                        <div class="p-6">
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <!-- Total Invoice -->
                                <div class="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div class="text-sm font-medium text-gray-600 mb-2">Total Invoice</div>
                                    <div class="text-2xl font-bold text-gray-900">
                                        {{ formatCurrencyDecimal(data.grand_total) }}
                                    </div>
                                </div>

                                <!-- Sudah Dibayar -->
                                <div class="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                                    <div class="text-sm font-medium text-green-700 mb-2">Sudah Dibayar</div>
                                    <div class="text-2xl font-bold text-green-600">
                                        {{ formatCurrencyDecimal(totalPaidAmount) }}
                                    </div>
                                    <div class="text-xs text-gray-500 mt-1">(Pembayaran + Potongan)</div>
                                </div>

                                <!-- Sisa Pembayaran -->
                                <div class="text-center p-4 rounded-lg border" :class="remainingPaymentAmount > 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'">
                                    <div class="text-sm font-medium mb-2" :class="remainingPaymentAmount > 0 ? 'text-red-700' : 'text-gray-600'">Sisa Pembayaran</div>
                                    <div class="text-2xl font-bold" :class="remainingPaymentAmount > 0 ? 'text-red-600' : 'text-gray-900'">
                                        {{ formatCurrencyDecimal(remainingPaymentAmount) }}
                                    </div>
                                </div>
                            </div>

                            <!-- Detail Breakdown -->
                            <div class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <div class="text-sm font-medium text-blue-800 mb-3">Detail Pembayaran:</div>
                                <div class="space-y-2">
                                    <!-- Pembayaran Validated -->
                                    <div class="flex justify-between text-sm">
                                        <span class="text-gray-700">Pembayaran Validated:</span>
                                        <span class="font-semibold text-gray-900">
                                            {{ formatCurrencyDecimal((data.pembayaran || []).filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0)) }}
                                        </span>
                                    </div>

                                    <!-- Pajak Potongan Validated -->
                                    <div class="flex justify-between text-sm">
                                        <span class="text-gray-700">Pajak Potongan Validated:</span>
                                        <span class="font-semibold text-gray-900">
                                            {{ formatCurrencyDecimal((data.pajak_potongan || []).filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_potongan) || 0), 0)) }}
                                        </span>
                                    </div>

                                    <!-- Divider -->
                                    <div class="border-t border-blue-300 my-2"></div>

                                    <!-- Total -->
                                    <div class="flex justify-between text-sm font-bold">
                                        <span class="text-blue-800">Total Terbayar:</span>
                                        <span class="text-blue-900">
                                            {{ formatCurrencyDecimal(totalPaidAmount) }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <!-- Status Badge -->
                            <div class="mt-4 flex items-center justify-center">
                                <Tag
                                    :value="data.status.toUpperCase()"
                                    :severity="getStatusSeverity(data.status)"
                                    :style="data.status === 'unpaid' ? 'background-color: #fff1a1; color: #c2b151; border-color: #eab308;' : ''"
                                    class="text-lg px-6 py-2"
                                />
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
                            <!-- Export PDF - untuk draft tampil "Export PDF Draft", untuk released tampil "Preview PDF" -->
                            <Button v-if="data.status === 'draft'" type="button" icon="pi pi-file-pdf" label="Export PDF Draft" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />

                            <Button v-else type="button" icon="pi pi-eye" label="Preview PDF Bertanda Tangan" severity="warning" @click="previewSignedPdf" />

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

const formatCurrencyDecimal = (amount) => {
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
    // Hanya bisa edit jika status draft
    return data.value.status === 'draft';
});

const previewSignedPdf = async () => {
    if (!data.value?.id) return;

    try {
        const response = await axios.get(`/invoices/${data.value.id}/export-pdf`, {
            responseType: 'blob'
        });

        // Create blob URL and open in new window
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        // Open in new window for preview
        window.open(url, '_blank');

        // Cleanup after some delay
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
    }
};

const formatQty = (qty) => {
    if (!qty) return '0';
    // Mengubah ke integer/angka bulat
    return Math.floor(Number(qty)).toString();
};

const calculateUnitPrice = (item) => {
    if (!item || !item.qty || item.qty === 0) return 0;
    // Hitung harga satuan dari total / qty
    return Number(item.total) / Number(item.qty);
};

const loadData = async () => {
    if (!id) return;
    try {
        // ✅ PERUBAHAN: Load invoice dengan pembayaran DAN pajakPotongan
        const response = await axios.get(`/invoices/${id}`, {
            params: {
                with: ['pembayaran', 'pajakPotongan']
            }
        });
        data.value = response.data;

        // Debug log untuk memastikan data terload
        console.log('Invoice data loaded:', {
            id: data.value.id,
            status: data.value.status,
            grand_total: data.value.grand_total,
            pembayaran_count: data.value.pembayaran?.length || 0,
            potongan_count: data.value.pajak_potongan?.length || 0,
            total_paid_computed: totalPaidAmount.value,
            remaining_computed: remainingPaymentAmount.value
        });
    } catch (error) {
        console.error('Error loading invoice:', error);
        errorMessage.value = 'Gagal memuat data invoice';
    }
};

const downloadSignedPdf = async () => {
    if (!data.value?.id) return;

    try {
        // Gunakan endpoint khusus untuk download
        const response = await axios.get(`/invoices/${data.value.id}/download-signed-pdf`, {
            responseType: 'blob' // Penting untuk file download
        });

        // Create blob dan download
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `invoice-signed-${data.value.no_invoice}.pdf`;
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'File PDF bertanda tangan berhasil didownload',
            life: 2000
        });
    } catch (error) {
        console.error('Error downloading signed PDF:', error);

        let errorMsg = 'Gagal mengunduh file';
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
    }
};

const totalPaidAmount = computed(() => {
    if (!data.value) return 0;

    // Hitung pembayaran validated
    const payments = data.value.pembayaran || [];
    const totalPayments = payments.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_pembayaran) || 0), 0);

    // Hitung potongan validated
    const potongans = data.value.pajak_potongan || [];
    const totalPotongans = potongans.filter((p) => p.status === 'validated').reduce((sum, p) => sum + (Number(p.jumlah_potongan) || 0), 0);

    return totalPayments + totalPotongans;
});

const remainingPaymentAmount = computed(() => {
    if (!data.value) return 0;
    const grandTotal = Number(data.value.grand_total) || 0;
    return Math.max(grandTotal - totalPaidAmount.value, 0);
});

const exportPDF = async (id) => {
    try {
        exportLoading.value = true;
        const response = await axios.get(`/invoices/${id}/export-pdf`, {
            responseType: 'blob',
            timeout: 30000
        });

        // Create blob
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const fileURL = window.URL.createObjectURL(blob);

        // Jika draft, download. Jika released, buka di tab baru
        if (data.value.status === 'draft') {
            // Download untuk draft
            const sanitizedFilename = data.value.no_invoice.replace(/[/\\:*?"<>|]/g, '-');
            const link = document.createElement('a');
            link.href = fileURL;
            link.download = `invoice-draft-${sanitizedFilename}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.add({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'PDF draft berhasil di-export',
                life: 3000
            });
        } else {
            // Preview untuk released (buka di tab baru)
            window.open(fileURL, '_blank');

            toast.add({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'PDF bertanda tangan dibuka di tab baru',
                life: 2000
            });
        }

        // Cleanup
        setTimeout(() => {
            window.URL.revokeObjectURL(fileURL);
        }, 100);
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
