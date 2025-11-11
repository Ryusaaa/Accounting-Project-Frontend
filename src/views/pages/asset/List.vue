<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import FileUpload from 'primevue/fileupload';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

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

// Golongan Asset Modal states
const showGolonganModal = ref(false);
const golonganSearch = ref('');
const golonganAssetList = ref([]);
const golonganTotal = ref(0);
const loadingGolongan = ref(false);
const golonganPage = ref(0);
const selectedGolonganName = ref('');
const selectedGolonganModal = ref(null);
const golonganSortField = ref('kode');
const golonganSortOrder = ref(1);
const golonganRowsPerPage = ref(5);

// Sorting variables
const sortField = ref('kode_asset');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

const photoCache = ref({});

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

const fetchGolonganList = async (page = 0, search = '') => {
    loadingGolongan.value = true;
    try {
        const params = {
            search: search,
            page: page + 1,
            rows: golonganRowsPerPage.value,
            sortBy: golonganSortField.value,
            sortDesc: golonganSortOrder.value === -1
        };

        console.log('Fetching golongan assets with params:', params);
        const response = await apiClient.get('/golongan-assets', { params });
        golonganAssetList.value = response?.data?.data || [];
        golonganTotal.value = response?.data?.total || golonganAssetList.value.length;
    } catch (error) {
        console.error('Error loading golongan asset:', error);
        golonganAssetList.value = [];
        golonganTotal.value = 0;
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar golongan asset',
            life: 3000
        });
    } finally {
        loadingGolongan.value = false;
    }
};

const onGolonganPage = (event) => {
    golonganPage.value = event.page;
    golonganRowsPerPage.value = event.rows;
    fetchGolonganList(golonganPage.value, golonganSearch.value);
};

const onGolonganSort = (event) => {
    golonganSortField.value = event.sortField;
    golonganSortOrder.value = event.sortOrder;
    fetchGolonganList(golonganPage.value, golonganSearch.value);
};

const onGolonganRowSelect = (event) => {
    selectedGolonganModal.value = event.data;
};

const getGolonganRowClass = (data) => {
    return selectedGolonganModal.value && selectedGolonganModal.value.id === data.id ? 'p-highlight' : '';
};

const openGolonganModal = () => {
    selectedGolonganModal.value = filters.value.golonganAsset ? golonganAssetList.value.find((g) => g.id === filters.value.golonganAsset) : null;
    showGolonganModal.value = true;
    fetchGolonganList();
};

const closeGolonganModal = () => {
    showGolonganModal.value = false;
    selectedGolonganModal.value = null;
};

const confirmGolongan = () => {
    if (selectedGolonganModal.value) {
        filters.value.golonganAsset = selectedGolonganModal.value.id;
        selectedGolonganName.value = selectedGolonganModal.value.nama_golongan;
    }
    showGolonganModal.value = false;
    selectedGolonganModal.value = null;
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
        const response = await apiClient.delete(`/assets/${id}`);
        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Asset berhasil dinonaktifkan',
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

const getGolonganAssetName = async (golonganId) => {
    try {
        const response = await apiClient.get(`/golongan-assets/${golonganId}`);
        return response?.data?.data?.nama_golongan || 'Unknown';
    } catch (error) {
        console.error('Error fetching golongan name:', error);
        return 'Unknown';
    }
};

const resetFilters = () => {
    filters.value.search = '';
    filters.value.golonganAsset = null;
    selectedGolonganName.value = '';
    pagination.value.page = 1;
    getData();
};

// Excel Export Function
const exportToExcel = async () => {
    exporting.value = true;
    try {
        const response = await apiClient.get('/assets-export', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'Daftar_Asset.xlsx');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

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

const downloadTemplate = async () => {
    try {
        const response = await apiClient.get('/assets-template', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'template-import-asset.xlsx');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error downloading template:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal mengunduh template',
            life: 3000
        });
    }
};

const importFromExcel = async () => {
    if (!importFile.value) return;

    importing.value = true;
    try {
        const formData = new FormData();
        formData.append('file', importFile.value);

        const response = await apiClient.post('/assets-import', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        if (response.data.success) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: response.data.message,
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

const fetchSelectedGolonganName = async () => {
    if (filters.value.golonganAsset) {
        try {
            const response = await apiClient.get(`/golongan-assets/${filters.value.golonganAsset}`);
            selectedGolonganName.value = response?.data?.data?.nama_golongan || 'Unknown';
        } catch (error) {
            console.error('Error fetching initial golongan name:', error);
            selectedGolonganName.value = 'Unknown';
        }
    }
};
// Photo preview dialog
const showPhotoDialog = ref(false);
const selectedAssetPhotos = ref([]);
const selectedAssetName = ref('');

const viewPhotos = async (asset) => {
    selectedAssetName.value = asset.nama_asset;
    selectedAssetPhotos.value = [];
    
    // Load semua foto sebagai base64
    if (asset.photos && asset.photos.length > 0) {
        for (let i = 0; i < asset.photos.length; i++) {
            const url = await loadPhotoAsBase64(asset.id, i);
            if (url) {
                selectedAssetPhotos.value.push({
                    url: url,
                    index: i,
                    asset_id: asset.id
                });
            }
        }
    }

    showPhotoDialog.value = true;
};

const getPhotoUrl = (path) => {
    // Get base URL - adjust based on your axios config
    const baseUrl = import.meta.env.VITE_API_URL;

    // Remove /api if present at the end
    const cleanBaseUrl = baseUrl.replace(/\/api\/?$/, '');

    const finalUrl = `${cleanBaseUrl}/storage/${path}`;
    console.log('Photo URL:', finalUrl); // Debug

    return `/api/assets/${selectedAssetPhotos.value[0]?.asset_id || 'unknown'}/photo/${selectedAssetPhotos.value.indexOf(path)}`;
};

const loadPhotoAsBase64 = async (assetId, photoIndex) => {
    const cacheKey = `${assetId}-${photoIndex}`;
    
    if (photoCache.value[cacheKey]) {
        return photoCache.value[cacheKey];
    }

    try {
        const response = await apiClient.get(`/assets/${assetId}/photo-url/${photoIndex}`);
        if (response.data.success) {
            photoCache.value[cacheKey] = response.data.data;
            return response.data.data;
        }
    } catch (error) {
        console.error('Error loading photo:', error);
    }
    
    return null;
};

const openImageInNewTab = (url) => {
    window.open(url, '_blank');
};

// Watch untuk search golongan
watch(golonganSearch, (val) => {
    golonganPage.value = 0;
    fetchGolonganList(golonganPage.value, val);
});

onMounted(async () => {
    await fetchSelectedGolonganName();
    getData();
    fetchGolonganList();
});
</script>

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
                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data Asset. Mohon tunggu...</p>
                    </div>
                </template>
                <template #header>
                    <!-- Minimal Header -->
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Daftar Asset</h4>

                        <!-- Compact Filter Row -->
                        <div class="flex items-center gap-3">
                            <div class="flex gap-2 items-center">
                                <Button class="w-44 flex justify-between items-center" severity="secondary" outlined @click="openGolonganModal">
                                    <span class="truncate">
                                        <span v-if="filters.golonganAsset && selectedGolonganName">{{ selectedGolonganName }}</span>
                                        <span v-else>Filter Golongan Asset</span>
                                    </span>
                                    <i class="pi pi-chevron-down ml-2" />
                                </Button>
                                <Button
                                    v-if="filters.golonganAsset"
                                    icon="pi pi-times"
                                    text
                                    rounded
                                    size="small"
                                    class="ml-1"
                                    @click="
                                        () => {
                                            filters.value.golonganAsset = null;
                                            selectedGolonganName.value = '';
                                            getData();
                                        }
                                    "
                                    v-tooltip="'Reset filter golongan'"
                                />
                            </div>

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

                <Column header="Foto" style="min-width: 5rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex justify-center">
                            <Button v-if="slotProps.data.photos && slotProps.data.photos.length > 0" outlined rounded size="small" severity="info" @click="viewPhotos(slotProps.data)" v-tooltip="`Lihat ${slotProps.data.photos.length} foto`">
                                <div class="flex items-center gap-1">
                                    <i class="pi pi-images"></i>
                                    <span class="text-xs font-semibold">{{ slotProps.data.photos.length }}</span>
                                </div>
                            </Button>
                            <span v-else class="text-gray-400 text-sm">-</span>
                        </div>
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

            <!-- Golongan Asset Modal -->
            <Dialog v-model:visible="showGolonganModal" :style="{ width: '800px' }" header="Pilih Golongan Asset" :modal="true">
                <div>
                    <div class="flex justify-between items-center mb-4">
                        <div class="w-full md:w-96">
                            <InputText v-model="golonganSearch" placeholder="Cari golongan asset..." class="w-full" />
                        </div>
                    </div>

                    <DataTable
                        :value="golonganAssetList"
                        :totalRecords="golonganTotal"
                        :lazy="true"
                        :loading="loadingGolongan"
                        dataKey="id"
                        :paginator="true"
                        :rows="golonganRowsPerPage"
                        :first="golonganPage * golonganRowsPerPage"
                        :rowsPerPageOptions="[5, 10, 25]"
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} golongan"
                        :sortField="golonganSortField"
                        :sortOrder="golonganSortOrder"
                        @sort="onGolonganSort"
                        @page="onGolonganPage"
                        selectionMode="single"
                        v-model:selection="selectedGolonganModal"
                        :rowClass="getGolonganRowClass"
                        @row-select="onGolonganRowSelect"
                    >
                        <Column field="kode" header="Kode" :sortable="true" style="width: 25%"></Column>
                        <Column field="nama_golongan" header="Nama Golongan" :sortable="true" style="width: 75%"></Column>
                    </DataTable>

                    <div class="flex justify-end gap-2 mt-4">
                        <Button label="Batal" @click="closeGolonganModal" severity="secondary" outlined />
                        <Button label="Pilih" @click="confirmGolongan" :disabled="!selectedGolonganModal" />
                    </div>
                </div>
            </Dialog>

            <!-- Photo Preview Dialog -->
            <Dialog v-model:visible="showPhotoDialog" :style="{ width: '900px', maxWidth: '95vw' }" :header="`Foto Asset: ${selectedAssetName}`" :modal="true">
                <div v-if="selectedAssetPhotos.length > 0">
                    <div class="grid grid-cols-3 gap-4 max-h-96 overflow-y-auto p-2">
                        <div v-for="(photo, index) in selectedAssetPhotos" :key="index" class="relative group">
                            <img
                                :src="photo.url"
                                :alt="`Photo ${index + 1}`"
                                class="w-full h-48 object-cover rounded-lg border-2 border-gray-300 cursor-pointer hover:border-blue-500 transition-all shadow-sm hover:shadow-md"
                                @click="openImageInNewTab(photo.url)"
                                @error="
                                    (e) => {
                                        e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                                    }
                                "
                            />
                            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all rounded-lg flex items-center justify-center">
                                <i class="pi pi-search-plus text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity"></i>
                            </div>
                            <div class="absolute bottom-2 left-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity text-center">Foto {{ index + 1 }}</div>
                        </div>
                    </div>
                </div>
                <div v-else class="text-center py-12 text-gray-500">
                    <i class="pi pi-image text-6xl mb-4 text-gray-300"></i>
                    <p class="text-lg">Tidak ada foto untuk asset ini</p>
                </div>

                <template #footer>
                    <Button label="Tutup" icon="pi pi-times" @click="showPhotoDialog = false" severity="secondary" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

<style scoped>
/* Responsive improvements */
@media (max-width: 768px) {
    .card {
        padding: 1rem;
    }
    .grid-cols-3 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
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

@media (max-width: 480px) {
    .grid-cols-3 {
        grid-template-columns: repeat(1, minmax(0, 1fr));
    }
}

img {
    image-rendering: -webkit-optimize-contrast;
    image-rendering: crisp-edges;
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
