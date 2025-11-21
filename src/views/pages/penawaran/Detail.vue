<template>
    <div class="min-h-screen bg-gray-50 p-4 md:p-6">
        <div class="max-w-6xl mx-auto">
            <!-- Header Section -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 mb-1">Detail Penawaran</h1>
                        <p class="text-gray-600">Informasi lengkap penawaran proyek</p>
                    </div>
                    <div class="bg-primary-50 text-primary-700 px-3 py-1 rounded-md text-sm font-medium">
                        {{ data?.type || 'Penawaran' }}
                    </div>
                </div>
            </div>

            <!-- Error Message -->
            <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center">
                <svg class="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                        fill-rule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clip-rule="evenodd"
                    />
                </svg>
                {{ errorMessage }}
            </div>

            <div v-if="data" class="space-y-6">
                <!-- Basic Information Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Dasar</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">No Surat</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.no_surat || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Tanggal Terbit</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ formatDate(data.tanggal_terbit) }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Lampiran</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.lampiran || '-' }}</div>
                        </div>
                    </div>

                    <div class="mt-6 space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Perihal</label>
                            <div class="text-gray-900 bg-gray-50 p-4 rounded-md border border-l-4 border-l-blue-500">{{ data.perihal }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Project</label>
                            <div class="text-gray-900 font-medium bg-primary-50 p-4 rounded-md border border-primary-200">{{ data.project_name }}</div>
                        </div>
                    </div>
                </div>

                <!-- Client Information Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Informasi Client</h2>

                    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.client_name || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">PIC</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.pic_name || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Nama Klien</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.nama_klien || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">Perusahaan</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.perusahaan_klien || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600">No HP</label>
                            <div class="text-gray-900 bg-gray-50 p-3 rounded-md border">{{ data.pic_phone || '-' }}</div>
                        </div>
                    </div>
                </div>

                <!-- Tasks Card - Only show if tasks exist -->
                <div v-if="data.tasks && data.tasks.length > 0" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Daftar Task</h2>

                    <div class="overflow-hidden border border-gray-200 rounded-md">
                        <div class="grid grid-cols-12 bg-gray-50 text-gray-700 p-3 font-medium text-sm border-b border-gray-200">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-8">Task</div>
                            <div class="col-span-3 text-center">Estimasi Waktu</div>
                        </div>

                        <div v-for="(task, idx) in data.tasks" :key="idx" class="grid grid-cols-12 p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <div class="col-span-1 text-center text-gray-600 font-medium">{{ idx + 1 }}</div>
                            <div class="col-span-8 text-gray-900">{{ task.task }}</div>
                            <div class="col-span-3 text-center">
                                <span class="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                                    {{ task.estimasi_waktu }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Detail Pekerjaan Card -->
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <!-- Card Header -->
                    <div class="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                        <h2 class="text-xl font-semibold text-gray-800">Detail Pekerjaan</h2>
                    </div>

                    <!-- Notes Card - Only show if notes exist -->
                    <div v-if="data.notes && data.notes.trim()" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 class="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-100">Catatan</h2>
                        <div class="text-gray-700 bg-gray-50 p-4 rounded-md border whitespace-pre-wrap">
                            {{ data.notes }}
                        </div>
                    </div>

                    <!-- Table Container -->
                    <div class="overflow-x-auto">
                        <!-- Table Header -->
                        <div class="grid grid-cols-12 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 font-semibold text-sm tracking-wide">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-5">Rincian</div>
                            <div class="col-span-2 text-center">Jumlah</div>
                            <div class="col-span-2 text-center">Harga Satuan</div>
                            <div class="col-span-2 text-right">Harga Total</div>
                        </div>

                        <!-- Table Body -->
                        <div class="divide-y divide-gray-100">
                            <div v-for="(job, idx) in data.details" :key="idx" class="grid grid-cols-12 px-6 py-4 hover:bg-blue-50 transition-all duration-200 group">
                                <!-- Number -->
                                <div class="col-span-1 flex items-center justify-center">
                                    <span class="w-7 h-7 bg-gray-100 group-hover:bg-blue-100 text-gray-600 group-hover:text-green-600 rounded-full flex items-center justify-center text-sm font-medium transition-colors">
                                        {{ idx + 1 }}
                                    </span>
                                </div>

                                <!-- Module -->
                                <div class="col-span-5 flex items-center">
                                    <span class="text-gray-800 font-medium">{{ job.modul }}</span>
                                </div>

                                <!-- Quantity -->
                                <div class="col-span-2 flex items-center justify-center">
                                    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 group-hover:bg-green-200 transition-colors">
                                        {{ job.qty }}
                                    </span>
                                </div>

                                <!-- Unit -->
                                <div class="col-span-2 flex items-center justify-center">
                                    <span class="text-gray-600 font-medium">{{ formatCurrencyDecimal(job.satuan || 0) }}</span>
                                </div>

                                <!-- Total -->
                                <div class="col-span-2 flex items-center justify-end">
                                    <span class="text-gray-900 font-semibold">{{ formatCurrencyDecimal(job.total || 0) }}</span>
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
                            <p class="text-gray-500 font-medium">Belum ada pekerjaan ditambahkan</p>
                            <p class="text-gray-400 text-sm mt-1">Tambahkan pekerjaan untuk melihat detail</p>
                        </div>
                    </div>

                    <!-- Summary Section -->
                    <div class="border-t border-gray-200 bg-gray-50">
                        <!-- Subtotal -->
                        <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                            <span class="text-gray-700 font-medium">DPP</span>
                            <span class="text-gray-900 font-semibold text-lg">{{ formatCurrency(totalJob) }}</span>
                        </div>

                        <!-- Discount Section -->
                        <template v-if="data.discount_type && data.discount_value">
                            <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                                <span class="text-gray-700 font-medium">
                                    Diskon
                                    <span v-if="data.discount_type === 'percentage'" class="text-red-600 font-semibold"> ({{ data.discount_value }}%) </span>
                                </span>
                                <span class="text-red-600 font-semibold text-lg">-{{ formatCurrency(discountAmount) }}</span>
                            </div>
                            <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                                <span class="text-gray-700 font-medium">Subtotal Setelah Diskon</span>
                                <span class="text-gray-900 font-semibold text-lg">{{ formatCurrency(subtotalAfterDiscount) }}</span>
                            </div>
                        </template>

                        <!-- PPN -->
                        <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200">
                            <span class="text-gray-700 font-medium">PPN ({{ data.ppn_percent }}%)</span>
                            <span class="text-gray-900 font-semibold text-lg">{{ formatCurrency(ppnValue) }}</span>
                        </div>

                        <!-- Grand Total -->
                        <div class="flex justify-between items-center px-6 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white">
                            <span class="font-semibold text-lg">Grand Total</span>
                            <span class="font-bold text-xl">{{ formatCurrency(grandTotal) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Financial Summary Card -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h3 class="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-100">Besaran Biaya</h3>
                        <div class="text-2xl font-bold text-primary-600 bg-primary-50 p-4 rounded-md border border-primary-200">
                            {{ formatCurrency(data.besaran_biaya) }}
                        </div>
                    </div>

                    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h3 class="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-100">Terbilang</h3>
                        <div class="text-gray-700 bg-gray-50 p-4 rounded-md border italic">
                            {{ data.terbilang }}
                        </div>
                    </div>
                </div>

                <!-- Payment Terms Card - Only show if termins exist -->
                <div v-if="data.termins && data.termins.length > 0" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-6 pb-2 border-b border-gray-100">Pengajuan Termin Pembayaran</h2>

                    <div class="overflow-hidden border border-gray-200 rounded-md">
                        <div class="grid grid-cols-12 bg-gray-50 text-gray-700 p-3 font-medium text-sm border-b border-gray-200">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-3">Termin</div>
                            <div class="col-span-2 text-center">Persentase</div>
                            <div class="col-span-6">Keterangan</div>
                        </div>

                        <div v-for="(term, idx) in data.termins" :key="idx" class="grid grid-cols-12 p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <div class="col-span-1 text-center text-gray-600 font-medium">{{ idx + 1 }}</div>
                            <div class="col-span-3 text-gray-900 font-medium flex items-center">{{ term.nama_termin }}</div>
                            <div class="col-span-2 text-center flex items-center justify-center">
                                <span class="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs font-medium"> {{ term.persentase }}% </span>
                            </div>
                            <div class="col-span-6 text-gray-700 flex items-center">{{ term.keterangan }}</div>
                        </div>
                    </div>
                </div>

                <!-- Syarat & Ketentuan Card - Only show if exists -->
                <div v-if="data.syarat_ketentuan && data.syarat_ketentuan.trim()" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-100">Syarat & Ketentuan</h2>
                    <div class="text-gray-700 bg-gray-50 p-4 rounded-md border whitespace-pre-wrap">
                        {{ data.syarat_ketentuan }}
                    </div>
                </div>

                <!-- Action Buttons - UPDATED WITH PDF EXPORT -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <!-- Left side - Create Invoice and Export PDF buttons -->
                        <div class="flex flex-col sm:flex-row justify-start gap-3">
                            <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'penawaran_list' })" />
                        </div>

                        <!-- Right side - Edit and Back buttons -->
                        <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-file-pdf" label="Export PDF" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />
                            <button
                                v-if="data?.status === 'release'"
                                @click="createInvoice"
                                :disabled="isCreatingInvoice"
                                class="inline-flex items-center gap-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
                            >
                                <i class="pi pi-file-edit text-sm"></i>
                                <span v-if="isCreatingInvoice">Memproses...</span>
                                <span v-else>Buat Invoice</span>
                            </button>

                            <Button type="button" icon="pi pi-pencil" label="Edit" @click="router.push({ name: 'penawaran_edit', params: { id: data.id } })" v-if="data?.status !== 'release'" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loading State -->
            <div v-else-if="!errorMessage" class="flex items-center justify-center py-20">
                <div class="text-center">
                    <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                    <p class="text-gray-600">Memuat data penawaran...</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const toast = useToast();
const id = route.params?.id;
const errorMessage = ref('');
const data = ref(null);
const isCreatingInvoice = ref(false);
const isExportingPdf = ref(false);

// Format currency tanpa desimal (gunakan untuk Grand Total & Besaran Biaya - harus konsisten)
const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0';

    const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/[^\d.-]/g, '')) : parseFloat(amount) || 0;

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(numAmount);
};

// Format currency dengan 2 desimal untuk detail pekerjaan (qty, satuan)
const formatCurrencyDecimal = (amount) => {
    // Handle null, undefined, empty string
    if (amount === null || amount === undefined || amount === '') return 'Rp 0,00';

    // Convert to number if string
    const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/[^\d.-]/g, '')) : amount;

    // Check if valid number
    if (isNaN(numAmount)) return 'Rp 0,00';

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(numAmount);
};

const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
};

// Helper function untuk parsing numeric
const parseNumericValue = (val) => {
    if (val === null || val === undefined || val === '') return 0;
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
        const num = parseFloat(val.replace(/[^\d.-]/g, ''));
        return isNaN(num) ? 0 : num;
    }
    return 0;
};

const totalJob = computed(() => {
    if (!data.value || !data.value.details) return 0;
    return data.value.details.reduce((sum, job) => {
        const total = parseNumericValue(job.total);
        return sum + total;
    }, 0);
});

const discountAmount = computed(() => {
    if (!data.value || !data.value.discount_type || !data.value.discount_value) return 0;

    if (data.value.discount_type === 'percentage') {
        const discountVal = parseNumericValue(data.value.discount_value);
        return Math.round((totalJob.value * discountVal) / 100);
    } else {
        return parseNumericValue(data.value.discount_value);
    }
});

const subtotalAfterDiscount = computed(() => {
    return totalJob.value - discountAmount.value;
});

const ppnValue = computed(() => {
    if (!data.value) return 0;
    const ppnPercent = parseNumericValue(data.value.ppn_percent) || 0;
    return Math.round((subtotalAfterDiscount.value * ppnPercent) / 100);
});

const grandTotal = computed(() => {
    // Gunakan besaran_biaya dari database jika tersedia
    if (data.value?.besaran_biaya) {
        return Math.round(parseFloat(data.value.besaran_biaya));
    }
    // Fallback ke kalkulasi manual dengan pembulatan konsisten
    return Math.round(subtotalAfterDiscount.value + ppnValue.value);
});

const createInvoice = async () => {
    if (!data.value) return;
    isCreatingInvoice.value = true;

    let clientAddress = data.value.client_address;

    // If we don't have address but have client ID, try to fetch it
    if (!clientAddress && data.value.client?.id) {
        try {
            const clientResponse = await apiClient.get(`/clients/${data.value.client.id}`);
            clientAddress = clientResponse.data.domisili || clientResponse.data.address || '';
        } catch (err) {
            console.error('Error fetching client details:', err);
        }
    }

    // Prepare query parameters with full detail information
    const queryParams = {
        penawaran_id: data.value.id,
        from: 'penawaran_detail',
        client_address: clientAddress || data.value.client_address || data.value.client?.address || '',
        termins: JSON.stringify(data.value.termins || []),
        // Add details with their IDs
        details: JSON.stringify(
            data.value.details.map((detail) => ({
                id: detail.id,
                penawaran_id: data.value.id,
                modul: detail.modul || detail.nama,
                qty: detail.qty,
                satuan: detail.satuan,
                total: detail.total,
                jenis_produk_id: detail.jenis_produk_id
            }))
        )
    };

    // Navigate to invoice creation
    router.push({
        name: 'invoice_add',
        query: queryParams
    });
};

const exportPDF = async () => {
    if (!data.value?.id) return;

    try {
        isExportingPdf.value = true;

        const token = localStorage.getItem('token');

        // Gunakan axios untuk request dengan proper headers
        const response = await apiClient.get(`/penawarans/${data.value.id}/export-pdf`, {
            responseType: 'blob', // Penting untuk PDF
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/pdf'
            }
        });

        // Buat blob URL untuk PDF
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        // Buat link untuk download
        const link = document.createElement('a');
        link.href = url;

        // Generate filename berdasarkan no_surat atau ID
        const filename = data.value.no_surat ? `penawaran-${data.value.no_surat.replace(/[/\\:*?"<>|]/g, '-')}.pdf` : `penawaran-${data.value.id}.pdf`;

        link.setAttribute('download', filename);
        document.body.appendChild(link);

        // Trigger download
        link.click();

        // Cleanup
        link.remove();
        window.URL.revokeObjectURL(url);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'PDF berhasil diunduh',
            life: 3000
        });
    } catch (err) {
        console.error('Error generating PDF:', err);

        let errorMessage = 'Gagal mengexport PDF';

        // Handle different error types
        if (err.response?.status === 401) {
            errorMessage = 'Sesi login telah berakhir. Silakan login ulang.';
        } else if (err.response?.status === 404) {
            errorMessage = 'Data penawaran tidak ditemukan';
        } else if (err.response?.status === 500) {
            errorMessage = 'Terjadi kesalahan server. Silakan coba lagi.';
        } else if (err.response?.data) {
            // Try to parse error message from response
            if (typeof err.response.data === 'string') {
                errorMessage = err.response.data;
            } else if (err.response.data.message) {
                errorMessage = err.response.data.message;
            }
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
            life: 5000
        });
    } finally {
        isExportingPdf.value = false;
    }
};

const loadData = async () => {
    if (!id) return;

    try {
        const response = await apiClient.get(`/penawarans/${id}`);
        const resData = response.data;

        // Get client address
        let clientAddress = '';
        if (resData.client?.id) {
            try {
                const clientResponse = await apiClient.get(`/clients/${resData.client.id}`);
                clientAddress = clientResponse.data.domisili || clientResponse.data.address || '';
            } catch (err) {
                console.error('Error fetching client details:', err);
            }
        }

        data.value = {
            ...resData,
            client_name: resData.client?.name || resData.client_name || '-',
            client_address: clientAddress || resData.client?.address || resData.client_address || '',
            notes: resData.notes || '',
            tasks: resData.tasks || [],
            details: (resData.details || []).map((d) => ({
                id: d.id,
                modul: d.modul || '',
                qty: parseNumericValue(d.qty),
                satuan: parseNumericValue(d.satuan),
                total: parseNumericValue(d.total),
                jenis_produk_id: d.jenis_produk_id
            })),
            termins: resData.termins || [],
            discount_type: resData.discount_type || null,
            discount_value: parseNumericValue(resData.discount_value),
            ppn_percent: parseNumericValue(resData.ppn_percent) || 11,
            besaran_biaya: parseNumericValue(resData.besaran_biaya || resData.biaya),
            terbilang: resData.terbilang || ''
        };

        // Debug logging untuk memastikan data konsisten
        console.log('📊 Detail Penawaran Loaded:', {
            totalJob: totalJob.value,
            discount: discountAmount.value,
            ppn: ppnValue.value,
            grandTotal: grandTotal.value,
            besaran_biaya: data.value.besaran_biaya,
            match: Math.abs(grandTotal.value - data.value.besaran_biaya) < 1
        });
    } catch (error) {
        console.error('Error loading penawaran:', error);
        errorMessage.value = 'Gagal memload data penawaran';
        router.push({ name: 'penawaran_list' });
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

.hover\:bg-gray-50:hover {
    background-color: #f9fafb;
}

/* Subtle loading animation */
@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* Button hover effects */
.bg-green-600:hover {
    background-color: #059669;
}

.bg-green-700:hover {
    background-color: #047857;
}

.hover\:bg-gray-50:hover {
    background-color: #f9fafb;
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

/* PDF Export button specific styles */
.hover\:bg-gray-50:hover {
    background-color: #f9fafb;
    border-color: #d1d5db;
}

.focus\:ring-red-500:focus {
    --tw-ring-color: #ef4444;
}

/* Loading state for buttons */
button[disabled] {
    cursor: not-allowed;
    opacity: 0.6;
}

/* Improve button spacing on mobile */
@media (max-width: 640px) {
    .flex.gap-3 {
        flex-direction: column;
        gap: 0.75rem;
    }

    .flex.gap-3 button {
        width: 100%;
        justify-content: center;
    }
}
</style>
