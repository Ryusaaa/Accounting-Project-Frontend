<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <div class="flex gap-2">
                        <Button label="Import Excel" icon="pi pi-upload" severity="info" @click="showImportDialog = true" v-if="hasPermission('asset.import')" />
                        <Button label="Export Excel" icon="pi pi-download" severity="success" @click="exportToExcel" :loading="exporting" v-if="hasPermission('asset.export')" />
                    </div>
                </template>
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" @click="router.push({ name: 'asset_add' })" v-if="hasPermission('asset.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="assetData"
                :totalRecords="assetTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} asset"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <!-- Minimal Header -->
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Daftar Asset</h4>

                        <!-- Compact Filter Row -->
                        <div class="flex items-center gap-3">
                            <Dropdown v-model="filters.golonganAsset" :options="golonganAssetOptions" optionLabel="nama_golongan" optionValue="id" placeholder="Semua Golongan" :showClear="true" :loading="loadingGolongan" class="w-44" />

                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters.search" placeholder="Cari asset..." class="w-48" />
                            </IconField>
                        </div>
                    </div>

                    <!-- Active Filters Indicator (Compact) -->
                    <div v-if="hasActiveFilters" class="mb-3 flex items-center gap-2 text-sm text-gray-600">
                        <i class="pi pi-filter text-xs"></i>
                        <span>Filter aktif ({{ getActiveFilterCount() }})</span>
                        <Button label="Reset" text size="small" class="p-0 h-auto text-xs underline" @click="resetFilters" />
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <h5 class="text-gray-600 mb-2">
                            {{ hasActiveFilters ? 'Tidak ada asset yang sesuai dengan filter' : 'Data asset tidak ditemukan' }}
                        </h5>
                        <p class="text-sm text-gray-400 mb-4">
                            {{ hasActiveFilters ? 'Coba ubah atau reset filter untuk melihat lebih banyak data' : 'Belum ada asset yang ditambahkan ke sistem' }}
                        </p>
                        <Button v-if="hasActiveFilters" label="Reset Filter" outlined severity="secondary" @click="resetFilters" />
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="golongan_asset.nama_golongan" header="Golongan" :sortable="true" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span v-if="slotProps.data.golongan_asset" class="font-medium">
                                {{ slotProps.data.golongan_asset.nama_golongan }}
                            </span>
                            <span v-else class="text-gray-400">-</span>
                        </div>
                    </template>
                </Column>

                <Column field="kode_asset" header="Kode" :sortable="true" style="min-width: 5rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-center font-medium">{{ slotProps.data.kode_asset }}</div>
                    </template>
                </Column>

                <Column field="nama_asset" header="Nama Asset" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium">{{ slotProps.data.nama_asset }}</div>
                    </template>
                </Column>

                <Column field="tanggal_perolehan" header="Tgl Perolehan" :sortable="true" style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium">{{ formatDate(slotProps.data.tanggal_perolehan) }}</div>
                    </template>
                </Column>

                <Column field="umur_asset" header="Umur" :sortable="true" style="min-width: 4rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-center">
                            <span class="font-medium">{{ slotProps.data.umur_asset }}</span>
                        </div>
                    </template>
                </Column>

                <Column field="nilai_perolehan" header="Nilai Perolehan" :sortable="true" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-right font-medium">{{ formatCurrency(slotProps.data.nilai_perolehan) }}</div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button v-if="hasPermission('asset.edit')" icon="pi pi-pencil" outlined rounded size="small" severity="warning" @click="router.push({ name: 'asset_edit', params: { id: slotProps.data.id } })" v-tooltip="'Edit'" />
                            <Button v-if="hasPermission('asset.delete')" icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <!-- Import Dialog -->
            <Dialog v-model:visible="showImportDialog" :style="{ width: '500px' }" header="Import Asset dari Excel" :modal="true">
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium mb-2">Upload File Excel</label>
                        <FileUpload mode="basic" accept=".xlsx,.xls" :maxFileSize="10000000" @select="onImportFileSelect" :auto="false" chooseLabel="Pilih File Excel" class="w-full" />
                        <small class="text-gray-500">Format: .xlsx atau .xls, maksimal 10MB</small>
                    </div>

                    <div v-if="importFile">
                        <p class="text-sm">
                            <strong>File:</strong> {{ importFile.name }}
                            <br />
                            <strong>Ukuran:</strong> {{ (importFile.size / 1024 / 1024).toFixed(2) }} MB
                        </p>
                    </div>

                    <div class="p-3 bg-blue-50 border border-blue-200 rounded">
                        <h6 class="font-medium mb-2">Template Excel:</h6>
                        <p class="text-sm text-gray-600 mb-2">Pastikan file Excel memiliki kolom berikut:</p>
                        <ul class="text-sm text-gray-600 list-disc list-inside space-y-1">
                            <li>Kode Asset</li>
                            <li>Nama Asset</li>
                            <li>Golongan Asset ID</li>
                            <li>Tanggal Perolehan (DD/MM/YYYY)</li>
                            <li>Umur Asset</li>
                            <li>Nilai Perolehan</li>
                        </ul>
                        <Button label="Download Template" icon="pi pi-download" size="small" outlined class="mt-2" @click="downloadTemplate" />
                    </div>
                </div>

                <template #footer>
                    <Button label="Batal" @click="closeImportDialog" severity="secondary" />
                    <Button label="Import" @click="importFromExcel" :disabled="!importFile" :loading="importing" />
                </template>
            </Dialog>

            <!-- Delete Confirmation Dialog -->
            <Dialog v-model:visible="deleteAssetDialog" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="asset">
                        Apakah anda yakin ingin menonaktifkan asset <b>{{ asset.nama_asset }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteAssetDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Nonaktifkan'" icon="pi pi-check" @click="deleteAsset(asset.id)" :disabled="deleting" severity="danger" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import FileUpload from 'primevue/fileupload';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import * as XLSX from 'xlsx';

const pagination = ref({ page: 1, rows: 10 });

// Filter states
const filters = ref({
    search: '',
    golonganAsset: null
});

const assetData = ref([]);
const assetTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const asset = ref({});
const deleteAssetDialog = ref(false);

// Excel Import/Export states
const showImportDialog = ref(false);
const importFile = ref(null);
const importing = ref(false);
const exporting = ref(false);

// Golongan Asset options
const golonganAssetOptions = ref([]);
const loadingGolongan = ref(false);

// Sorting variables
const sortField = ref('kode_asset');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

// Computed properties
const hasActiveFilters = computed(() => {
    return !!(filters.value.search || filters.value.golonganAsset);
});

const getActiveFilterCount = () => {
    let count = 0;
    if (filters.value.search) count++;
    if (filters.value.golonganAsset) count++;
    return count;
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value.search,
            golongan_asset_id: filters.value.golonganAsset,
            active: true,
            page: pagination.value.page,
            rows: pagination.value.rows
        };

        // Tambahkan parameter sorting jika ada
        if (sortField.value) {
            params.sortBy = sortField.value;
            params.sortDesc = sortOrder.value === -1;
        }

        const response = await apiClient.get('/assets', { params });
        assetData.value = response?.data?.data || [];
        assetTotal.value = response?.data?.total || 0;
    } catch (error) {
        console.error('Error loading assets:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data Asset',
            life: 3000
        });
        assetData.value = [];
        assetTotal.value = 0;
    } finally {
        loading.value = false;
    }
};

const loadGolonganAsset = async () => {
    loadingGolongan.value = true;
    try {
        const response = await apiClient.get('/golongan-assets', {
            params: {
                active: 1,
                rows: 1000, // Get all golongan asset
                sortBy: 'nama_golongan',
                sortDesc: false
            }
        });
        golonganAssetOptions.value = response?.data?.data || [];
    } catch (error) {
        console.error('Error loading golongan asset:', error);
        golonganAssetOptions.value = [];
    } finally {
        loadingGolongan.value = false;
    }
};

// Handler untuk event sorting
const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1; // Reset ke halaman pertama saat sorting
    getData();
};

// Handler untuk event pagination
const onPage = (event) => {
    pagination.value.page = event.page + 1; // PrimeVue menggunakan 0-based index
    pagination.value.rows = event.rows;
    getData();
};

const confirmDelete = (selected) => {
    asset.value = selected;
    deleteAssetDialog.value = true;
};

const deleteAsset = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.put(`/assets/${id}`, { is_active: false });
        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Asset berhasil dinonaktifkan!',
                life: 3000
            });
            deleteAssetDialog.value = false;
            asset.value = {};
            getData();
        }
    } catch (error) {
        console.error('Error deleting asset:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menonaktifkan Asset',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

const getGolonganAssetName = (golonganId) => {
    const golongan = golonganAssetOptions.value.find((g) => g.id == golonganId);
    return golongan ? golongan.nama_golongan : 'Unknown';
};

const resetFilters = () => {
    filters.value.search = '';
    filters.value.golonganAsset = null;
    pagination.value.page = 1;
    getData();
};

// Excel Export Function
const exportToExcel = async () => {
    exporting.value = true;
    try {
        // Get all data for export
        const response = await apiClient.get('/assets', {
            params: {
                active: true,
                rows: 10000, // Get all data
                export: true
            }
        });

        const exportData = response.data.data.map((item, index) => ({
            No: index + 1,
            'Kode Asset': item.kode_asset,
            'Nama Asset': item.nama_asset,
            'Golongan Asset': item.golongan_asset?.nama_golongan || '-',
            'Tanggal Perolehan': formatDate(item.tanggal_perolehan),
            'Umur Asset': item.umur_asset,
            'Nilai Perolehan': item.nilai_perolehan
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Asset');

        // Auto-size columns
        const colWidths = Object.keys(exportData[0] || {}).map((key) => ({
            wch: Math.max(key.length, 15)
        }));
        worksheet['!cols'] = colWidths;

        const fileName = `Data_Asset_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(workbook, fileName);

        toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Data Asset berhasil diexport!',
            life: 3000
        });
    } catch (error) {
        console.error('Error exporting data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal export data Asset',
            life: 3000
        });
    } finally {
        exporting.value = false;
    }
};

// Excel Import Functions
const onImportFileSelect = (event) => {
    importFile.value = event.files[0];
};

const downloadTemplate = () => {
    const templateData = [
        {
            'Kode Asset': 'AST001',
            'Nama Asset': 'Contoh Asset',
            'Golongan Asset ID': '1',
            'Tanggal Perolehan': '01/01/2023',
            'Umur Asset': '5',
            'Nilai Perolehan': '1000000'
        }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Asset');

    XLSX.writeFile(workbook, 'Template_Import_Asset.xlsx');
};

const importFromExcel = async () => {
    if (!importFile.value) return;

    importing.value = true;
    try {
        const data = await importFile.value.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Validate and transform data
        const transformedData = jsonData.map((row) => ({
            kode_asset: row['Kode Asset'],
            nama_asset: row['Nama Asset'],
            golongan_asset_id: parseInt(row['Golongan Asset ID']),
            tanggal_perolehan: row['Tanggal Perolehan'], // Backend should handle date parsing
            umur_asset: parseInt(row['Umur Asset']),
            nilai_perolehan: parseFloat(row['Nilai Perolehan'])
        }));

        // Send to backend
        const response = await apiClient.post('/assets/import', {
            data: transformedData
        });

        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: `${transformedData.length} asset berhasil diimport!`,
                life: 3000
            });
            closeImportDialog();
            getData();
        }
    } catch (error) {
        console.error('Error importing data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal import data Asset',
            life: 5000
        });
    } finally {
        importing.value = false;
    }
};

const closeImportDialog = () => {
    showImportDialog.value = false;
    importFile.value = null;
};

// Format currency
const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
};

// Format date
const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

// Watchers
watch(
    () => [filters.value.search, filters.value.golonganAsset],
    () => {
        pagination.value.page = 1; // Reset to first page when filters change
        getData();
    }
);

onMounted(() => {
    getData();
    loadGolonganAsset();
});
</script>

<style scoped>
/* Responsive improvements */
@media (max-width: 768px) {
    .card {
        padding: 1rem;
    }

    :deep(.p-datatable .p-datatable-header) {
        padding: 0.75rem;
    }

    .flex.items-center.gap-3 {
        flex-direction: column;
        align-items: stretch;
        gap: 0.75rem;
    }

    .flex.items-center.gap-3 > * {
        width: 100%;
    }

    .flex.items-center.justify-between {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }
}

/* Clean minimalist styling */
:deep(.p-datatable .p-datatable-header) {
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 1rem;
}

/* Active filter button styling */
.text-blue-600 {
    color: #2563eb !important;
}

/* Card styling */
.card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
}
</style>
