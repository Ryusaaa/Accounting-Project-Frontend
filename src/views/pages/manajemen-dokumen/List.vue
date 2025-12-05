<script>
import JenisArsipService from '@/service/JenisArsipService';
import ManajemenDokumenService from '@/service/ManajemenDokumenService';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import MonthRangePicker from './MonthRangePicker.vue';

export default {
    components: {
        DataTable,
        Column,
        Toolbar,
        Button,
        InputText,
        IconField,
        InputIcon,
        Dropdown,
        Tag,
        MonthRangePicker
    },
    setup() {
        const router = useRouter();
        const toast = useToast();
        const dokumens = ref([]);
        const loading = ref(false);
        const dokumenService = new ManajemenDokumenService();

        const pagination = ref({ page: 1, rows: 10 });
        const sortField = ref('created_at');
        const sortOrder = ref(-1);

        const filters = ref({
            global: { value: null, matchMode: 'contains' },
            jenisArsip: { value: null, matchMode: 'equals' }
        });

        const dateRangeFilter = ref(null);
        const jenisArsipOptions = ref([]);

        const hasActiveFilters = computed(() => {
            return !!(filters.value.global.value || filters.value.jenisArsip.value || dateRangeFilter.value);
        });

        const getActiveFilterCount = () => {
            let count = 0;
            if (filters.value.global.value) count++;
            if (filters.value.jenisArsip.value) count++;
            if (dateRangeFilter.value) count++;
            return count;
        };

        const filteredDokumens = computed(() => {
            let filtered = [...dokumens.value];

            if (filters.value.global.value) {
                const searchTerm = filters.value.global.value.toLowerCase();
                filtered = filtered.filter((dokumen) => dokumen.no_dokumen?.toLowerCase().includes(searchTerm) || dokumen.jenis_arsip?.nama?.toLowerCase().includes(searchTerm) || dokumen.keterangan?.toLowerCase().includes(searchTerm));
            }

            if (filters.value.jenisArsip.value) {
                filtered = filtered.filter((dokumen) => dokumen.jenis_arsip?.id == filters.value.jenisArsip.value);
            }

            if (dateRangeFilter.value && dateRangeFilter.value.length === 2) {
                const [startDate, endDate] = dateRangeFilter.value;
                filtered = filtered.filter((dokumen) => {
                    if (!dokumen.created_at) return false;
                    const dokumenDate = new Date(dokumen.created_at);
                    return dokumenDate >= startDate && dokumenDate <= endDate;
                });
            }

            return filtered;
        });

        const loadDokumens = async () => {
            try {
                loading.value = true;
                const response = await dokumenService.getDokumenList();
                dokumens.value = Array.isArray(response) ? response : response.data || [];
            } catch (error) {
                console.error('Error loading dokumens:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Gagal memuat data dokumen: ${error.response?.data?.message || error.message}`,
                    life: 3000
                });
                dokumens.value = [];
            } finally {
                loading.value = false;
            }
        };

        const loadJenisArsip = async () => {
            try {
                const jenisArsipService = new JenisArsipService();
                const response = await jenisArsipService.getJenisArsips({
                    page: 1,
                    rows: 100,
                    search: '',
                    sortBy: 'nama',
                    sortDesc: false,
                    filter: {
                        status: 'active'
                    }
                });

                jenisArsipOptions.value = response.data
                    .filter((item) => item.status === 'active')
                    .map((item) => ({
                        id: item.id,
                        nama: item.nama
                    }));
            } catch (error) {
                console.error('Error loading jenis arsip:', error);
                jenisArsipOptions.value = [];
            }
        };

        const viewDetail = (data) => {
            router.push({ name: 'manajemen-dokumen_detail', params: { id: data.id } });
        };

        const editDokumen = (data) => {
            router.push({ name: 'manajemen-dokumen_edit', params: { id: data.id } });
        };

        const confirmDeleteDokumen = async (data) => {
            try {
                await dokumenService.deleteDokumen(data.id);
                toast.add({
                    severity: 'success',
                    summary: 'Berhasil',
                    detail: 'Dokumen berhasil dihapus',
                    life: 3000
                });
                await loadDokumens();
            } catch (error) {
                console.error('Error deleting dokumen:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Gagal menghapus dokumen: ${error.response?.data?.message || error.message}`,
                    life: 3000
                });
            }
        };

        const downloadFile = async (data) => {
            try {
                const blob = await dokumenService.downloadDokumen(data.id);
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = data.fileName || 'document-file';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
                toast.add({
                    severity: 'success',
                    summary: 'Berhasil',
                    detail: 'File dokumen berhasil diunduh',
                    life: 3000
                });
            } catch (error) {
                console.error('Error downloading file:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Gagal mengunduh file dokumen',
                    life: 3000
                });
            }
        };

        const formatDate = (date) => {
            if (!date) return '-';
            return new Date(date).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };

        const resetFilters = () => {
            filters.value.global.value = null;
            filters.value.jenisArsip.value = null;
            dateRangeFilter.value = null;
            pagination.value.page = 1;
        };

        const onDateRangeChange = (range) => {
            dateRangeFilter.value = range;
            pagination.value.page = 1;
        };

        const onSort = (event) => {
            sortField.value = event.sortField;
            sortOrder.value = event.sortOrder;
        };

        const onPage = (event) => {
            pagination.value.page = event.page + 1;
            pagination.value.rows = event.rows;
        };

        watch(
            () => [filters.value.global.value, filters.value.jenisArsip.value],
            () => {
                pagination.value.page = 1;
            }
        );

        onMounted(() => {
            loadDokumens();
            loadJenisArsip();
        });

        return {
            dokumens,
            filteredDokumens,
            loading,
            filters,
            dateRangeFilter,
            jenisArsipOptions,
            pagination,
            sortField,
            sortOrder,
            hasActiveFilters,
            getActiveFilterCount,
            editDokumen,
            viewDetail,
            confirmDeleteDokumen,
            downloadFile,
            formatDate,
            resetFilters,
            onDateRangeChange,
            onSort,
            onPage,
            router,
            hasPermission
        };
    }
};
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Dokumen" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'manajemen-dokumen_add' })" v-if="hasPermission('manajemen-dokumen.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="filteredDokumens"
                :totalRecords="filteredDokumens.length"
                :lazy="false"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} baris"
                responsiveLayout="scroll"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data Manajemen Dokumen. Mohon tunggu...</p>
                    </div>
                </template>
                <template #header>
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Daftar Dokumen</h4>

                        <div class="flex items-center gap-3">
                            <MonthRangePicker v-model="dateRangeFilter" placeholder="Pilih Rentang Bulan" class="w-44" @change="onDateRangeChange" />
                            <Dropdown v-model="filters.jenisArsip.value" :options="jenisArsipOptions" optionLabel="nama" optionValue="id" placeholder="Semua Jenis" :showClear="true" class="w-40" />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters.global.value" placeholder="Cari dokumen..." class="w-48" />
                            </IconField>
                        </div>
                    </div>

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
                            {{ hasActiveFilters ? 'Tidak ada dokumen yang sesuai dengan filter' : 'Data Dokumen tidak ditemukan' }}
                        </h5>
                        <p class="text-sm text-gray-400 mb-4">
                            {{ hasActiveFilters ? 'Coba ubah atau reset filter untuk melihat lebih banyak data' : 'Belum ada dokumen yang ditambahkan ke sistem' }}
                        </p>
                        <Button v-if="hasActiveFilters" label="Reset Filter" outlined severity="secondary" @click="resetFilters" />
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="no_dokumen" header="No Dokumen" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-medium">
                            {{ slotProps.data.no_dokumen || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="jenis_arsip.nama" header="Jenis Arsip" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span v-if="slotProps.data.jenis_arsip" class="font-medium">
                                {{ slotProps.data.jenis_arsip.nama }}
                            </span>
                            <span v-else class="text-gray-400">-</span>
                        </div>
                    </template>
                </Column>

                <Column field="keterangan" header="Keterangan" style="min-width: 15rem">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="text-sm">{{ slotProps.data.keterangan || '-' }}</span>
                        </div>
                    </template>
                </Column>

                <Column field="created_at" header="Tanggal Upload" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-medium">{{ formatDate(slotProps.data.created_at) }}</span>
                        </div>
                    </template>
                </Column>

                <Column field="file_dokumen" header="File Dokumen" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-download" outlined rounded size="small" severity="success" @click="downloadFile(slotProps.data)" v-tooltip="'Download File'" :disabled="!slotProps.data.file_dokumen" />
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-eye" outlined rounded size="small" severity="info" @click="viewDetail(slotProps.data)" v-tooltip="'Lihat Detail'" />
                            <Button icon="pi pi-pencil" outlined rounded size="small" severity="warning" @click="editDokumen(slotProps.data)" v-tooltip="'Edit'" />
                            <Button icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDeleteDokumen(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<style scoped>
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

:deep(.p-datatable .p-datatable-header) {
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 1rem;
}

.text-blue-600 {
    color: #2563eb !important;
}
</style>