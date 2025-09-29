<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" @click="router.push({ name: 'config-jurnal-per-modul_add' })" v-if="hasPermission('config-jurnal-per-modul.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="configData"
                :totalRecords="configTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} konfigurasi"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <!-- Minimal Header -->
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Config Jurnal Per Modul</h4>

                        <!-- Compact Filter Row -->
                        <div class="flex items-center gap-3">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari nama/kode modul..." class="w-64" />
                            </IconField>
                        </div>
                    </div>

                    <!-- Active Filters Indicator (Compact) -->
                    <div v-if="hasActiveFilters" class="mb-3 flex items-center gap-2 text-sm text-gray-600">
                        <i class="pi pi-filter text-xs"></i>
                        <span>Filter aktif</span>
                        <Button label="Reset" text size="small" class="p-0 h-auto text-xs underline" @click="resetFilters" />
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <h5 class="text-gray-600 mb-2">
                            {{ hasActiveFilters ? 'Tidak ada konfigurasi yang sesuai dengan filter' : 'Data konfigurasi tidak ditemukan' }}
                        </h5>
                        <p class="text-sm text-gray-400 mb-4">
                            {{ hasActiveFilters ? 'Coba ubah atau reset filter untuk melihat lebih banyak data' : 'Belum ada konfigurasi jurnal yang ditambahkan ke sistem' }}
                        </p>
                        <Button v-if="hasActiveFilters" label="Reset Filter" outlined severity="secondary" @click="resetFilters" />
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="nama" header="Nama Modul" :sortable="true" style="min-width: 16rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium">{{ slotProps.data.nama }}</div>
                    </template>
                </Column>

                <Column field="kode" header="Kode Modul" :sortable="true" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium text-center">{{ slotProps.data.kode }}</div>
                    </template>
                </Column>

                <Column field="url" header="URL" :sortable="true" style="min-width: 20rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium text-blue-600 hover:text-blue-800 cursor-pointer" @click="openUrl(slotProps.data.url)">
                            {{ slotProps.data.url }}
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button
                                v-if="hasPermission('config_jurnal.edit')"
                                icon="pi pi-pencil"
                                outlined
                                rounded
                                size="small"
                                severity="warning"
                                @click="router.push({ name: 'config_jurnal_edit', params: { id: slotProps.data.id } })"
                                v-tooltip="'Edit'"
                            />
                            <Button v-if="hasPermission('config_jurnal.delete')" icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <!-- Import Dialog -->
            <Dialog v-model:visible="showImportDialog" :style="{ width: '500px' }" header="Import Config Jurnal dari Excel" :modal="true">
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
                            <li>Nama Modul</li>
                            <li>Kode Modul</li>
                            <li>URL</li>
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
            <Dialog v-model:visible="deleteConfigDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="config">
                        Apakah anda yakin ingin menghapus konfigurasi <b>{{ config.nama }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteConfigDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Hapus'" icon="pi pi-check" @click="deleteConfig(config.id)" :disabled="deleting" severity="danger" />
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
const filters = ref('');
const configData = ref([]);
const configTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const config = ref({});
const deleteConfigDialog = ref(false);

// Excel Import/Export states
const showImportDialog = ref(false);
const importFile = ref(null);
const importing = ref(false);
const exporting = ref(false);

// Sorting variables
const sortField = ref('nama');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

// Computed properties
const hasActiveFilters = computed(() => {
    return !!filters.value;
});

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            active: true,
            page: pagination.value.page,
            rows: pagination.value.rows
        };

        // Tambahkan parameter sorting jika ada
        if (sortField.value) {
            params.sortBy = sortField.value;
            params.sortDesc = sortOrder.value === -1;
        }

        const response = await apiClient.get('/config-jurnal-per-modul', { params });
        configData.value = response?.data?.data || [];
        configTotal.value = response?.data?.total || 0;
    } catch (error) {
        console.error('Error loading config jurnal:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data konfigurasi jurnal',
            life: 3000
        });
        configData.value = [];
        configTotal.value = 0;
    } finally {
        loading.value = false;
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
    config.value = selected;
    deleteConfigDialog.value = true;
};

const deleteConfig = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/config-jurnal-per-modul/${id}`);
        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Konfigurasi jurnal berhasil dihapus!',
                life: 3000
            });
            deleteConfigDialog.value = false;
            config.value = {};
            getData();
        }
    } catch (error) {
        console.error('Error deleting config jurnal:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menghapus konfigurasi jurnal',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

const openUrl = (url) => {
    if (url) {
        window.open(url, '_blank');
    }
};

const resetFilters = () => {
    filters.value = '';
    pagination.value.page = 1;
    getData();
};

// Excel Export Function
const exportToExcel = async () => {
    exporting.value = true;
    try {
        // Get all data for export
        const response = await apiClient.get('/config-jurnal-per-modul', {
            params: {
                active: true,
                rows: 10000, // Get all data
                export: true
            }
        });

        const exportData = response.data.data.map((item, index) => ({
            No: index + 1,
            'Nama Modul': item.nama,
            'Kode Modul': item.kode,
            URL: item.url
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Config Jurnal Per Modul');

        // Auto-size columns
        const colWidths = Object.keys(exportData[0] || {}).map((key) => ({
            wch: Math.max(key.length, 15)
        }));
        worksheet['!cols'] = colWidths;

        const fileName = `Config_Jurnal_Per_Modul_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(workbook, fileName);

        toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Data konfigurasi jurnal berhasil diexport!',
            life: 3000
        });
    } catch (error) {
        console.error('Error exporting data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal export data konfigurasi jurnal',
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
            'Nama Modul': 'Penjualan',
            'Kode Modul': 'SALES',
            URL: 'https://example.com/sales'
        }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Config Jurnal');

    XLSX.writeFile(workbook, 'Template_Import_Config_Jurnal_Per_Modul.xlsx');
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
            nama: row['Nama Modul'],
            kode: row['Kode Modul'],
            url: row['URL']
        }));

        // Send to backend
        const response = await apiClient.post('/config-jurnal-per-modul/import', {
            data: transformedData
        });

        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: `${transformedData.length} konfigurasi jurnal berhasil diimport!`,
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
            detail: error.response?.data?.message || 'Gagal import data konfigurasi jurnal',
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

// Watchers
watch(filters, () => {
    pagination.value.page = 1;
    getData();
});

onMounted(() => {
    getData();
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

/* Custom button styling */
:deep(.p-button.bg-sky-500) {
    background-color: #0ea5e9 !important;
    border-color: #0ea5e9 !important;
}

:deep(.p-button.bg-sky-500:hover) {
    background-color: #0284c7 !important;
    border-color: #0284c7 !important;
}

:deep(.p-button.bg-green-500) {
    background-color: #22c55e !important;
    border-color: #22c55e !important;
}

:deep(.p-button.bg-green-500:hover) {
    background-color: #16a34a !important;
    border-color: #16a34a !important;
}

/* URL link styling */
.text-blue-600:hover {
    text-decoration: underline;
}
</style>
