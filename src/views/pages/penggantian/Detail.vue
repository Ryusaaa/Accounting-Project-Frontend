<!-- Detail.vue (Updated for Direct Image Path) -->
<template>
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
        <div class="max-w-6xl mx-auto">
            <!-- Header -->
            <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white mb-1">Detail Penggantian</h1>
                        <p class="text-gray-600 dark:text-gray-300">Informasi lengkap penggantian biaya</p>
                    </div>
                    <Tag :value="String(data?.status || 'DRAFT').toUpperCase()" :severity="getStatusSeverity(data?.status)" />
                </div>
            </div>

            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-200 p-4 rounded-lg mb-6 flex items-center">
                <i class="pi pi-exclamation-circle mr-3"></i>
                {{ errorMessage }}
            </div>

            <div v-if="data" class="space-y-6">
                <!-- Basic Info -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h2 class="text-lg font-medium text-gray-900 dark:text-white mb-6 pb-2 border-b border-gray-100 dark:border-gray-700">Informasi Penggantian</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Nomor Penggantian</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.nomor_penggantian || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Tanggal</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ formatDate(data.tanggal) }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Pemohon</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.nama_karyawan || data.pemohon?.name || data.pemohon || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Departemen</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.nama_departemen || data.departemen?.name || data.departemen || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2 col-span-1 md:col-span-2 lg:col-span-3">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Keterangan Tujuan &amp; Sifat</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.tujuan_pengadaan || data.keterangan_tujuan || data.tujuan || '-' }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Detail table -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 dark:from-gray-800 to-white">
                        <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-100">Detail Pengeluaran Biaya</h2>
                    </div>

                    <div class="overflow-x-auto">
                        <!-- Desktop Header (match Pengadaan colors: green) -->
                        <div class="hidden lg:grid lg:grid-cols-12 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 font-semibold text-sm tracking-wide dark:from-green-700 dark:to-green-800">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-2">Kategori Biaya</div>
                            <div class="col-span-2">Jenis &amp; Deskripsi</div>
                            <div class="col-span-1 text-center">Harga Satuan</div>
                            <div class="col-span-1 text-center">Jumlah</div>
                            <div class="col-span-1 text-center">Satuan</div>
                            <div class="col-span-1 text-center">Tanggal Bon</div>
                            <div class="col-span-1 text-center">Bukti</div>
                            <div class="col-span-1 text-center">Total Biaya</div>
                            <div class="col-span-1 text-center">Validasi</div>
                            <div class="col-span-1 text-center">Status</div>
                        </div>

                        <!-- Table Body -->
                        <div class="divide-y divide-gray-100 dark:divide-gray-700">
                            <div v-for="(item, idx) in data.penggantian_detail || data.details || []" :key="idx" class="transition-all duration-200 hover:bg-green-50 dark:hover:bg-gray-700 group">
                                <!-- Desktop Layout (12 cols: include Bukti, Validasi, Status) -->
                                <div class="hidden lg:grid lg:grid-cols-12 px-6 py-4 items-center">
                                    <div class="col-span-1 text-center font-medium text-gray-700 dark:text-gray-300">
                                        {{ idx + 1 }}
                                    </div>
                                    <div class="col-span-2">
                                        <span class="font-medium text-gray-900 dark:text-gray-100">{{ item.nama_kategori_biaya || item.kategori || item.kategori_biaya || '-' }}</span>
                                    </div>
                                    <div class="col-span-2">
                                        <div class="space-y-1">
                                            <div class="font-semibold text-gray-900 dark:text-gray-100">
                                                {{ item.jenis || item.nama_biaya || item.jenis_deskripsi || '-' }}
                                            </div>
                                            <div class="text-sm text-gray-500 dark:text-gray-400 leading-tight">
                                                {{ item.deskripsi || item.keterangan || '-' }}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="font-medium text-gray-900 dark:text-gray-100">{{ formatCurrency(item.harga_satuan || item.harga || 0) }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="font-medium text-blue-600 dark:text-blue-400">{{ item.jumlah || item.qty || '-' }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="text-gray-600 dark:text-gray-400">{{ item.satuan || '-' }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="text-sm text-gray-600 dark:text-gray-400">{{ formatDate(item.tanggal_bon || item.tgl_bon || item.tanggal) }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <div>
                                            <Button v-if="item.foto_bukti || item.bukti || item.image" icon="pi pi-image" text @click="showImagePreview(formatImageUrl(item.foto_bukti || item.bukti || item.image))" />
                                            <span v-else class="text-sm text-gray-500 dark:text-gray-400">-</span>
                                        </div>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(item.total_biaya || item.total || item.harga_satuan * (item.jumlah || 0) || 0) }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="text-sm text-gray-700 dark:text-gray-300">{{ getValidationLabel(item) }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <Tag :value="String(getStatusValue(item)).toUpperCase()" :severity="getStatusSeverity(getStatusValue(item))" />
                                    </div>
                                </div>

                                <!-- Mobile Layout -->
                                <div class="lg:hidden p-4 space-y-3">
                                    <div class="flex justify-between items-start">
                                        <span class="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">#{{ idx + 1 }}</span>
                                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(item.total_biaya || item.total || item.harga_satuan * (item.jumlah || 0) || 0) }}</span>
                                    </div>

                                    <div class="space-y-2">
                                        <div>
                                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Kategori</span>
                                            <div class="font-medium text-gray-900 dark:text-gray-100">
                                                {{ item.nama_kategori_biaya || item.kategori || '-' }}
                                            </div>
                                        </div>

                                        <div>
                                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Jenis &amp; Deskripsi</span>
                                            <div class="font-semibold text-gray-900 dark:text-gray-100">
                                                {{ item.jenis || item.nama_biaya || '-' }}
                                            </div>
                                            <div class="text-sm text-gray-500 dark:text-gray-400">
                                                {{ item.deskripsi || item.keterangan || '-' }}
                                            </div>
                                        </div>

                                        <div class="grid grid-cols-2 gap-4 pt-2">
                                            <div>
                                                <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Harga Satuan</span>
                                                <div class="font-medium text-gray-900 dark:text-gray-100">
                                                    {{ formatCurrency(item.harga_satuan || item.harga || 0) }}
                                                </div>
                                            </div>
                                            <div>
                                                <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Jumlah</span>
                                                <div class="font-medium text-blue-600 dark:text-blue-400">{{ item.jumlah || item.qty || '-' }} {{ item.satuan || '' }}</div>
                                            </div>
                                        </div>

                                        <div class="pt-2 border-t border-gray-200 dark:border-gray-600">
                                            <div class="flex justify-between items-center">
                                                <div>
                                                    <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Tanggal Bon</span>
                                                    <div class="text-sm text-gray-600 dark:text-gray-400">
                                                        {{ formatDate(item.tanggal_bon || item.tgl_bon || item.tanggal) }}
                                                    </div>
                                                </div>
                                                <div class="text-right">
                                                    <div class="text-xs text-gray-500 dark:text-gray-400">Validasi</div>
                                                    <div class="font-medium">{{ getValidationLabel(item) }}</div>
                                                </div>
                                            </div>
                                            <div class="mt-3 flex items-center justify-between">
                                                <div>
                                                    <Button
                                                        v-if="item.foto_bukti || item.bukti || item.image"
                                                        label="Lihat Foto"
                                                        icon="pi pi-image"
                                                        text
                                                        size="small"
                                                        @click="showImagePreview(formatImageUrl(item.foto_bukti || item.bukti || item.image))"
                                                    />
                                                </div>
                                                <div>
                                                    <Tag :value="String(getStatusValue(item)).toUpperCase()" :severity="getStatusSeverity(getStatusValue(item))" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!(data.penggantian_detail || data.details) || (data.penggantian_detail || data.details).length === 0" class="flex flex-col items-center justify-center py-16 px-6">
                            <div class="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mb-6">
                                <svg class="w-10 h-10 text-gray-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Belum ada detail pengeluaran</h3>
                            <p class="text-gray-500 dark:text-gray-400 text-center">Data detail pengeluaran biaya akan muncul di sini setelah ditambahkan</p>
                        </div>
                    </div>

                    <!-- Summary Section -->
                    <div class="border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
                        <div class="px-6 py-4">
                            <div class="flex justify-between items-center">
                                <div class="flex items-center space-x-2">
                                    <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                        />
                                    </svg>
                                    <span class="text-lg font-semibold text-gray-700 dark:text-gray-300">Total Keseluruhan</span>
                                </div>
                                <div class="text-right">
                                    <div class="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {{ formatCurrency(data.total_keseluruhan || data.total || computeTotal()) }}
                                    </div>
                                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ (data.penggantian_detail || data.details || []).length }} item{{ (data.penggantian_detail || data.details || []).length !== 1 ? 's' : '' }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-center">
                        <div class="mt-3 sm:mt-0">
                            <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.back()" />
                        </div>

                        <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-file-excel" label="Export Excel" severity="success" @click="exportExcel(data.id)" :loading="exportLoading" />
                            <Button type="button" icon="pi pi-file-pdf" label="Export PDF" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="!data && !errorMessage" class="flex items-center justify-center py-20">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-4xl text-primary-500 mb-3"></i>
                    <p class="text-gray-600 dark:text-gray-300">Memuat data penggantian...</p>
                </div>
            </div>
        </div>

        <!-- Image preview dialog -->
        <Dialog header="Preview Bukti" v-model:visible="showImageDialog" :modal="true" :dismissableMask="true" :style="{ width: '50vw' }" :closable="true">
            <div class="flex justify-center">
                <img :src="previewImageUrl" alt="Preview" class="max-h-[60vh] object-contain" />
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { PenggantianService } from '@/service/PenggantianService';
import axios from 'axios';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const id = route.params?.id;

const data = ref(null);
const errorMessage = ref('');
const exportLoading = ref(false);
const showImageDialog = ref(false);
const previewImageUrl = ref('');
const rawResponse = ref(null);

const formatCurrency = (amount) => {
    const n = Number(amount) || 0;
    if (!n) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(n);
};

const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
};

const getStatusSeverity = (status) => {
    if (status === null || status === undefined) return 'secondary';
    const s = String(status).toLowerCase();
    if (s.includes('paid') || s.includes('approve') || s.includes('approved') || s.includes('disetujui') || s === 'true') return 'success';
    if (s.includes('pending') || s.includes('menunggu') || s.includes('waiting')) return 'warn';
    if (s.includes('reject') || s.includes('rejected') || s.includes('ditolak')) return 'danger';
    if (s.includes('transfer') || s.includes('transferred')) return 'info';
    return 'secondary';
};

const computeTotal = () => {
    const items = data.value?.penggantian_detail || data.value?.details || [];
    return items.reduce((s, it) => s + (Number(it.total_biaya) || Number(it.total) || 0), 0);
};

const formatImageUrl = (url) => {
    if (!url) return null;
    const s = String(url).trim();
    if (s.startsWith('http://') || s.startsWith('https://')) return s;

    const assetsUrl = import.meta.env.VITE_API_SYSTEM_ASSETS_URL || '';

    const normalized = s.startsWith('/') ? s.substring(1) : s;
    const encoded = encodeURIComponent(normalized);
    // Use direct path since it works in Postman
    return `${assetsUrl}/administrator/assets/media/penggantian/${encoded}`;
};

const showImagePreview = (url) => {
    if (!url) return;
    try {
        const resolved = formatImageUrl(url);
        previewImageUrl.value = resolved;
        showImageDialog.value = true;
    } catch (e) {
        console.error('Error resolving image URL for preview', e);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal membuka preview gambar',
            life: 4000
        });
    }
};

const coalesce = (...vals) => {
    for (const v of vals) if (v !== undefined && v !== null) return v;
    return null;
};

const capitalize = (s) => {
    if (!s && s !== 0) return s;
    s = String(s);
    return s.charAt(0).toUpperCase() + s.slice(1);
};

const getValidationLabel = (item) => {
    if (!item) return 'Belum';
    if (item.validasi === true || String(item.validasi).toLowerCase() === 'true') return 'Terverifikasi';
    if (item.bod_id || item.bod_status) return item.bod_status ? capitalize(item.bod_status) : 'BOD';
    if (item.finance_id || item.finance_status) return item.finance_status ? capitalize(item.finance_status) : 'FINANCE';
    if (item.pic_id || item.pic_status) return item.pic_status ? capitalize(item.pic_status) : 'PIC';
    return 'Belum';
};
const getStatusValue = (item) => {
    if (!item) return '';
    if (item.pic_status) return item.pic_status;
    if (item.finance_status) return item.finance_status;
    if (item.bod_status) return item.bod_status;
    if (item.status) return item.status;
    return '';
};

const loadData = async () => {
    if (!id) return;
    try {
        const response = await PenggantianService.get(id);
        rawResponse.value = response;

        let payload = response?.data ?? response;
        let header = null;
        let items = [];

        if (payload && payload.data && (payload.data.header || payload.data.items || payload.data.penggantian || payload.data.penggantian_detail)) {
            header = payload.data.header || payload.data;
            items = payload.data.items || payload.data.penggantian || payload.data.penggantian_detail || payload.data.details || [];
        } else if (payload && (payload.header || payload.items || payload.penggantian || payload.penggantian_detail || payload.details)) {
            header = payload.header || payload;
            items = payload.items || payload.penggantian || payload.penggantian_detail || payload.details || [];
        } else if (payload && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
            header = payload.data;
            items = payload.data.penggantian || payload.data.penggantian_detail || payload.data.details || payload.data.items || [];
        } else {
            header = payload;
            items = payload.penggantian || payload.penggantian_detail || payload.details || payload.items || [];
        }

        const mappedItems = (Array.isArray(items) ? items : []).map((it) => {
            const raw = it.raw || it._raw || {};
            const harga_satuan = Number(it.harga ?? raw.harga ?? it.harga_satuan ?? it.price ?? 0) || 0;
            const jumlah = Number(it.jumlah ?? raw.jumlah ?? it.qty ?? it.quantity ?? 0) || 0;
            const total_biaya = Number(it.total_biaya ?? raw.total ?? it.total ?? harga_satuan * jumlah ?? 0) || 0;

            return Object.assign({}, it, {
                nama_kategori_biaya: it.nama_kategori_biaya ?? it.kategori ?? it.kategori_biaya ?? raw.kategori_biaya_name ?? null,
                jenis: it.jenis ?? it.nama_biaya ?? it.jenis_deskripsi ?? raw.jenis_deskripsi ?? null,
                deskripsi: it.deskripsi ?? it.keterangan ?? it.description ?? raw.hasil ?? raw.jenis_deskripsi ?? null,
                harga_satuan,
                jumlah,
                satuan: it.satuan ?? raw.satuan ?? it.unit ?? null,
                tanggal_bon: it.tanggal_bon ?? it.tgl_bon ?? raw.tgl_bon ?? it.tanggal ?? it.bon_date ?? null,
                foto_bukti: it.foto_bukti ?? it.bukti ?? it.image ?? raw.image ?? it.foto ?? null,
                total_biaya,
                validasi: it.validasi ?? raw.validasi ?? it.is_validated ?? false,
                pic_status: it.pic_status ?? raw.pic_status ?? it.status ?? null,
                finance_status: it.finance_status ?? raw.finance_status ?? null,
                bod_status: it.bod_status ?? raw.bod_status ?? null,
                status: it.status ?? raw.status ?? null,
                _raw: it
            });
        });

        const normalizedHeader = Object.assign({}, header || {});
        normalizedHeader.penggantian_detail = mappedItems;
        normalizedHeader.details = mappedItems;
        normalizedHeader.nomor_penggantian = coalesce(normalizedHeader.nomor_penggantian, normalizedHeader.no_penggantian, normalizedHeader.nomor, normalizedHeader.document_no, normalizedHeader.no);
        normalizedHeader.tanggal = coalesce(normalizedHeader.tanggal, normalizedHeader.created_at, normalizedHeader.date);
        normalizedHeader.nama_karyawan = coalesce(
            normalizedHeader.nama_karyawan,
            normalizedHeader.pemohon && (normalizedHeader.pemohon.name || normalizedHeader.pemohon.nama),
            normalizedHeader.karyawan && (normalizedHeader.karyawan.name || normalizedHeader.karyawan.nama)
        );
        normalizedHeader.nama_departemen = coalesce(
            normalizedHeader.nama_departemen,
            normalizedHeader.departemen && (normalizedHeader.departemen.name || normalizedHeader.departemen.nama),
            typeof normalizedHeader.departemen === 'string' ? normalizedHeader.departemen : null
        );
        normalizedHeader.tujuan_pengadaan = coalesce(
            normalizedHeader.tujuan_pengadaan,
            normalizedHeader.tujuan_pengadaan_name,
            normalizedHeader.tujuan,
            normalizedHeader.keterangan_tujuan,
            normalizedHeader.keterangan_tujuan_penggantian,
            normalizedHeader.purpose
        );
        normalizedHeader.total_keseluruhan = coalesce(
            normalizedHeader.total_keseluruhan,
            normalizedHeader.total,
            normalizedHeader.raw && (Number(normalizedHeader.raw.total_keseluruhan || normalizedHeader.raw.total) || null),
            Number(normalizedHeader.total_keseluruhan || normalizedHeader.total || 0)
        );

        if (!normalizedHeader.total_keseluruhan) {
            normalizedHeader.total_keseluruhan = mappedItems.reduce((s, i) => s + (Number(i.total_biaya) || 0), 0);
        }

        data.value = normalizedHeader;

        if ((!Array.isArray(items) || items.length === 0) && Object.keys(normalizedHeader).length === 0) {
            // fallback attempts
            const attempts = [`/public/api/v1/penggantian/${id}`, `/api/v1/penggantian/${id}`, `/penggantian/${id}`];
            let found = false;
            for (const url of attempts) {
                try {
                    const altResp = await axios.get(url, {
                        headers: { Accept: 'application/json' },
                        withCredentials: false
                    });
                    rawResponse.value = altResp;
                    const altPayload = altResp?.data ?? altResp;
                    let altHeader = null;
                    let altItems = [];
                    if (altPayload && altPayload.data && (altPayload.data.header || altPayload.data.items)) {
                        altHeader = altPayload.data.header || altPayload.data;
                        altItems = altPayload.data.items || [];
                    } else if (altPayload && (altPayload.header || altPayload.items)) {
                        altHeader = altPayload.header || altPayload;
                        altItems = altPayload.items || [];
                    } else if (altPayload && altPayload.data && typeof altPayload.data === 'object' && !Array.isArray(altPayload.data)) {
                        altHeader = altPayload.data;
                        altItems = altPayload.data.penggantian_detail || altPayload.data.details || altPayload.data.items || [];
                    } else {
                        altHeader = altPayload;
                        altItems = altPayload.penggantian_detail || altPayload.details || altPayload.items || [];
                    }

                    const altMapped = (Array.isArray(altItems) ? altItems : []).map((it) => ({
                        nama_kategori_biaya: it.nama_kategori_biaya || it.kategori_biaya || null,
                        jenis: it.jenis || it.nama_biaya || it.name || null,
                        deskripsi: it.deskripsi || it.keterangan || it.description || null,
                        harga_satuan: Number(it.harga_satuan ?? it.harga ?? it.price ?? 0) || 0,
                        jumlah: Number(it.jumlah ?? it.qty ?? it.quantity ?? 0) || 0,
                        satuan: it.satuan || it.unit || null,
                        tanggal_bon: it.tanggal_bon || it.tanggal || it.bon_date || null,
                        foto_bukti: it.foto_bukti || it.bukti || it.image || null,
                        total_biaya: Number(it.total_biaya ?? it.total ?? 0) || 0,
                        validasi: it.validasi ?? it.is_validated ?? false,
                        pic_status: it.pic_status || it.status || null,
                        finance_status: it.finance_status || null,
                        bod_status: it.bod_status || null,
                        status: it.status || null,
                        _raw: it
                    }));

                    if (altHeader || (Array.isArray(altMapped) && altMapped.length > 0)) {
                        const norm = Object.assign({}, altHeader || {});
                        norm.penggantian_detail = altMapped;
                        if (!norm.total_keseluruhan) norm.total_keseluruhan = altMapped.reduce((s, i) => s + (Number(i.total_biaya) || 0), 0);
                        data.value = norm;
                        found = true;
                        errorMessage.value = '';
                        break;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!found) {
                errorMessage.value = 'Response tidak berisi data header/items. Cek console network/response untuk detail.';
            }
        } else {
            errorMessage.value = '';
        }
    } catch (error) {
        console.error('Error loading penggantian:', error);
        errorMessage.value = 'Gagal memuat data penggantian';
    }
};

watch(showImageDialog, (val) => {
    if (!val) previewImageUrl.value = '';
});

const exportPDF = async (id) => {
    try {
        exportLoading.value = true;
        const response = await PenggantianService.exportPdf(id);
        const blob = new Blob([response.data || response], { type: 'application/pdf' });
        const fileURL = window.URL.createObjectURL(blob);
        const sanitized = (data.value.nomor_penggantian || `penggantian-${id}`).replace(/[/\\:*?"<>|]/g, '-');
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `penggantian-${sanitized}.pdf`;
        document.body.appendChild(link);
        link.click();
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

const exportExcel = async (id) => {
    try {
        exportLoading.value = true;
        const response = await PenggantianService.exportExcel(id);
        const blob = new Blob([response.data || response], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const fileURL = window.URL.createObjectURL(blob);
        const sanitized = (data.value.nomor_penggantian || `penggantian-${id}`).replace(/[/\\:*?"<>|]/g, '-');
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `penggantian-${sanitized}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(fileURL);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Excel berhasil di-export',
            life: 3000
        });
    } catch (error) {
        console.error('Error exporting Excel:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengexport Excel',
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
.transition-colors {
    transition:
        background-color 0.15s ease-in-out,
        color 0.15s ease-in-out;
}

@media (max-width: 768px) {
    .grid-cols-12 > div {
        font-size: 0.875rem;
        padding: 0.5rem;
    }
}
</style>
