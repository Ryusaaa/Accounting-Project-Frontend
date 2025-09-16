<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Penawaran" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'penawaran_add' })" v-if="hasPermission('penawaran.add')" />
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
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} penawaran"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Penawaran</h4>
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
                        <p class="text-gray-600">Data Penawaran tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Penawaran. Mohon tunggu...</div>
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

                <Column field="no_surat" header="No. Surat" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="perihal" header="Perihal" sortable style="min-width: 12rem; white-space: nowrap" />

                <Column field="client" header="Client" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="pic" header="PIC" sortable style="min-width: 8rem; white-space: nowrap" />

                <Column field="status" header="Status" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag :value="formatStatus(slotProps.data.status)" :severity="getStatusSeverity(slotProps.data.status)" class="text-xs" />
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 10rem; text-align: left; white-space: nowrap">
                    <template #body="slotProps">
                        <Button icon="pi pi-eye" outlined rounded severity="info" class="p-button-sm mr-2" title="Lihat" @click="router.push({ name: 'penawaran_detail', params: { id: slotProps.data.id } })" v-if="hasPermission('penawaran.detail')" />
                        <Button
                            icon="pi pi-pencil"
                            outlined
                            rounded
                            severity="success"
                            class="p-button-sm mr-2"
                            title="Edit"
                            @click="router.push({ name: 'penawaran_edit', params: { id: slotProps.data.id } })"
                            v-if="hasPermission('penawaran.edit') && slotProps.data.is_active && slotProps.data.status !== 'release'"
                        />
                        <Button
                            icon="pi pi-check"
                            outlined
                            rounded
                            severity="help"
                            class="p-button-sm mr-2"
                            title="Release"
                            @click="confirmRelease(slotProps.data)"
                            v-if="hasPermission('penawaran.release') && slotProps.data.status === 'draft' && slotProps.data.is_active"
                        />
                        <Button icon="pi pi-file-pdf" outlined rounded severity="secondary" size="small" title="Export PDF" @click="exportPDF(slotProps.data.id)" v-if="hasPermission('penawaran.print') && slotProps.data.status === 'release'" />
                        <Button
                            icon="pi pi-trash"
                            outlined
                            rounded
                            severity="danger"
                            class="p-button-sm mr-2"
                            title="Hapus"
                            @click="confirmDelete(slotProps.data)"
                            v-if="hasPermission('penawaran.delete') && slotProps.data.is_active && slotProps.data.status !== 'release'"
                        />
                        <Button
                            icon="pi pi-times-circle"
                            outlined
                            rounded
                            severity="danger"
                            class="p-button-sm"
                            title="Void"
                            @click="confirmVoid(slotProps.data)"
                            v-if="hasPermission('penawaran.void') && slotProps.data.status === 'release' && !slotProps.data.has_invoice"
                        />
                        <span v-if="!slotProps.data.is_active" class="text-xs text-red-500">Nonaktif</span>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal Konfirmasi Hapus -->
        <Dialog v-model:visible="showConfirm" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="penawaranToDelete">
                    Apakah anda yakin ingin menghapus penawaran <b>{{ penawaranToDelete.no_surat }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button label="Ya, Hapus" icon="pi pi-check" @click="onDelete" :disabled="loading" />
            </template>
        </Dialog>

        <!-- Modal Konfirmasi Release -->
        <Dialog v-model:visible="showConfirmRelease" :style="{ width: '450px' }" header="Konfirmasi Release" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-check-circle !text-3xl text-green-500" />
                <span v-if="penawaranToRelease">
                    Apakah anda yakin ingin merelease penawaran <b>{{ penawaranToRelease.no_surat }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirmRelease = false" />
                <Button label="Ya, Release" icon="pi pi-check" @click="onRelease" :disabled="loading" />
            </template>
        </Dialog>

        <!-- Modal Konfirmasi Void -->
        <Dialog v-model:visible="showConfirmVoid" :style="{ width: '450px' }" header="Konfirmasi Void" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-circle !text-3xl text-red-500" />
                <span v-if="penawaranToVoid">
                    Apakah anda yakin ingin void penawaran <b>{{ penawaranToVoid.no_surat }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirmVoid = false" />
                <Button label="Ya, Void" icon="pi pi-check" severity="danger" @click="onVoid" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';

import axios from '@/axios';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref(null);
const penawaranData = ref([]);
const penawaranTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables
const sortField = ref(null);
const sortOrder = ref(null);

const statusOptions = [
    { label: 'Semua', value: null },
    { label: 'Release', value: 'release' },
    { label: 'Draft', value: 'draft' },
    { label: 'Void', value: 'void' }
];

// Computed untuk data yang akan ditampilkan di DataTable
// Filter berdasarkan is_active dan sebagai fallback juga filter status di frontend
const displayedData = computed(() => {
    // Tampilkan semua penawaran yang is_active !== 0 atau status void
    let filtered = penawaranData.value.filter((item) => item.is_active !== 0 || item.status === 'void');

    // Fallback filter status di frontend jika backend belum handle
    if (statusFilter.value) {
        filtered = filtered.filter((item) => item.status === statusFilter.value);
    }

    // Fallback filter search di frontend jika backend belum handle
    if (filters.value) {
        const searchLower = filters.value.toLowerCase();
        filtered = filtered.filter(
            (item) => item.no_surat?.toLowerCase().includes(searchLower) || item.perihal?.toLowerCase().includes(searchLower) || item.client?.toLowerCase().includes(searchLower) || item.pic?.toLowerCase().includes(searchLower)
        );
    }

    // Sort: draft first, then release, then void, lalu lainnya
    const statusOrder = {
        draft: 0,
        release: 1,
        void: 2
    };
    filtered.sort((a, b) => {
        const getOrder = (status) => (statusOrder[status] !== undefined ? statusOrder[status] : 3);
        const orderA = getOrder(a.status);
        const orderB = getOrder(b.status);
        if (orderA !== orderB) {
            return orderA - orderB;
        }
        return 0;
    });

    return filtered;
});

// Total yang sebenarnya untuk pagination
const actualTotal = computed(() => displayedData.value.length);

const loadData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            status: statusFilter.value, // Kirim filter status ke backend
            type: null,
            per_page: 1000, // Ambil semua data untuk sementara
            page: 1
        };

        // Debug: Log parameter yang dikirim
        console.log('API Parameters:', params);

        const res = await axios.get('/penawarans', { params });

        // Debug: Log response dari backend
        console.log('API Response:', res.data);
        console.log('Status filter value:', statusFilter.value);

        // Response Laravel pagination: { data, total, ... }
        penawaranData.value = res.data.data.map((item) => ({
            id: item.id,
            tanggal: item.tanggal_terbit,
            no_surat: item.no_surat,
            perihal: item.perihal,
            client: item.client?.name || '-',
            pic: item.pic_name,
            status: item.status,
            is_active: item.status !== 'void' ? 1 : 0, // Pastikan is_active adalah number
            has_invoice: item.has_invoice || false // Add flag for invoice existence
        }));

        // Debug: Log mapped data
        console.log('Mapped data:', penawaranData.value);
        console.log('Displayed data after filter:', displayedData.value);

        penawaranTotal.value = res.data.total;
    } catch (err) {
        console.error('Error loading data:', err);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data penawaran',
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
    loadData();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    loadData();
};

// Debounce watch for search and filter
let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1; // Reset ke halaman 1 ketika filter berubah
        loadData();
    }, 300);
});

onMounted(() => {
    loadData();
});

// State modal confirm delete
const showConfirm = ref(false);
const penawaranToDelete = ref(null);

// State modal confirm release
const showConfirmRelease = ref(false);
const penawaranToRelease = ref(null);

// State modal confirm void
const showConfirmVoid = ref(false);
const penawaranToVoid = ref(null);

const confirmDelete = (item) => {
    penawaranToDelete.value = item;
    showConfirm.value = true;
};

const confirmVoid = (item) => {
    penawaranToVoid.value = item;
    showConfirmVoid.value = true;
};

const confirmRelease = (item) => {
    penawaranToRelease.value = item;
    showConfirmRelease.value = true;
};

const onDelete = async () => {
    if (!penawaranToDelete.value?.id) return;
    loading.value = true;
    try {
        await axios.delete(`/penawarans/${penawaranToDelete.value.id}`);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Penawaran berhasil dihapus',
            life: 2000
        });
        loadData();
    } catch (error) {
        console.error('Error deleting:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal menghapus penawaran',
            life: 3000
        });
    } finally {
        showConfirm.value = false;
        penawaranToDelete.value = null;
        loading.value = false;
    }
};

const onRelease = async () => {
    if (!penawaranToRelease.value?.id) return;
    loading.value = true;
    try {
        // Cari data penawaran yang akan direlease
        const penawaran = penawaranData.value.find((item) => item.id === penawaranToRelease.value.id);
        if (!penawaran) throw new Error('Data penawaran tidak ditemukan');

        // Ambil data detail dari backend (karena field details, dll tidak ada di list)
        const res = await axios.get(`/penawarans/${penawaranToRelease.value.id}`);
        const data = res.data;

        // Siapkan payload lengkap sesuai kebutuhan backend
        const payload = {
            type: data.type,
            perihal: data.perihal,
            tanggal_terbit: data.tanggal_terbit,
            client_id: data.client_id,
            pic_name: data.pic_name,
            pic_phone: data.pic_phone,
            project_name: data.project_name,
            subtotal: data.subtotal,
            ppn_percent: data.ppn_percent,
            ppn_amount: data.ppn_amount,
            grand_total: data.grand_total,
            besaran_biaya: data.besaran_biaya,
            terbilang: data.terbilang,
            lampiran: data.lampiran,
            status: 'release',
            details: data.details,
            tasks: data.tasks,
            termins: data.termins
        };

        await axios.patch(`/penawarans/${penawaranToRelease.value.id}`, payload);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Penawaran berhasil direlease',
            life: 2000
        });
        loadData();
    } catch (error) {
        console.error('Error releasing:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.response?.data?.message || 'Gagal release penawaran',
            life: 3000
        });
    } finally {
        showConfirmRelease.value = false;
        penawaranToRelease.value = null;
        loading.value = false;
    }
};

const getStatusSeverity = (status) => {
    switch (status) {
        case 'release':
            return 'success';
        case 'draft':
            return 'secondary';
        case 'void':
            return 'danger';
        default:
            return 'info';
    }
};

// Function to format status with proper capitalization
const formatStatus = (status) => {
    if (!status) return '';
    return status.charAt(0).toUpperCase() + status.slice(1);
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID');
};

const exportPDF = async (id) => {
    try {
        loading.value = true;

        const token = localStorage.getItem('token');

        // Gunakan axios untuk request dengan proper headers
        const response = await axios.get(`/penawarans/${id}/export-pdf`, {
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
        link.setAttribute('download', `penawaran-${id}.pdf`);
        document.body.appendChild(link);

        // Trigger download
        link.click();

        // Cleanup
        link.remove();
        window.URL.revokeObjectURL(url);

        toast.add({
            severity: 'success',
            summary: 'Success',
            detail: 'PDF berhasil diunduh',
            life: 2000
        });
    } catch (err) {
        console.error('Error generating PDF:', err);

        let errorMessage = 'Gagal mengexport PDF';

        // Handle different error types
        if (err.response?.status === 401) {
            errorMessage = 'Sesi login telah berakhir. Silakan login ulang.';
            // Optional: redirect to login
            // router.push({ name: 'login' });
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
        loading.value = false;
    }
};

// Fungsi untuk release penawaran (deprecated - diganti dengan confirmRelease)
async function releasePenawaran(id) {
    const penawaran = penawaranData.value.find((item) => item.id === id);
    if (penawaran) {
        confirmRelease(penawaran);
    }
}

const onVoid = async () => {
    if (!penawaranToVoid.value?.id) return;
    loading.value = true;
    try {
        await axios.patch(`/penawarans/${penawaranToVoid.value.id}/void`);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Penawaran berhasil divoid',
            life: 2000
        });
        loadData();
    } catch (error) {
        console.error('Error voiding:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.response?.data?.message || 'Gagal void penawaran',
            life: 3000
        });
    } finally {
        showConfirmVoid.value = false;
        penawaranToVoid.value = null;
        loading.value = false;
    }
};
</script>
