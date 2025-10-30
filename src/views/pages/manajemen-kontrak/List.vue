<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Kontrak" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'manajemen-kontrak_add' })" v-if="hasPermission('manajemen-kontrak.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="filteredContracts"
                :totalRecords="filteredContracts.length"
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
                        <p>Memuat Data Manajemen Kontrak. Mohon tunggu...</p>
                    </div>
                </template>
                <template #header>
                    <!-- Minimal Header -->
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Daftar Kontrak</h4>

                        <!-- Compact Filter Row -->
                        <div class="flex items-center gap-3">
                            <MonthRangePicker v-model="dateRangeFilter" placeholder="Pilih Rentang Bulan" class="w-44" @change="onDateRangeChange" />
                            <Dropdown v-model="filters.jenisKontrak.value" :options="jenisKontrakOptions" optionLabel="nama" optionValue="id" placeholder="Semua Jenis" :showClear="true" class="w-40" />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters.global.value" placeholder="Cari kontrak..." class="w-48" />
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
                            {{ hasActiveFilters ? 'Tidak ada kontrak yang sesuai dengan filter' : 'Data Kontrak tidak ditemukan' }}
                        </h5>
                        <p class="text-sm text-gray-400 mb-4">
                            {{ hasActiveFilters ? 'Coba ubah atau reset filter untuk melihat lebih banyak data' : 'Belum ada kontrak yang ditambahkan ke sistem' }}
                        </p>
                        <Button v-if="hasActiveFilters" label="Reset Filter" outlined severity="secondary" @click="resetFilters" />
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="no_kontrak" header="No Kontrak" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-medium">
                            {{ slotProps.data.no_kontrak || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="jenis_kontrak.nama" header="Jenis Kontrak" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span v-if="slotProps.data.jenis_kontrak" class="font-medium">
                                {{ slotProps.data.jenis_kontrak.nama }}
                            </span>
                            <span v-else class="text-gray-400">-</span>
                        </div>
                    </template>
                </Column>

                <Column field="tgl_awal" header="Tanggal Awal" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-medium">{{ formatDate(slotProps.data.tgl_awal) }}</span>
                        </div>
                    </template>
                </Column>

                <Column field="tgl_akhir" header="Tanggal Akhir" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-medium">{{ formatDate(slotProps.data.tgl_akhir) }}</span>
                        </div>
                    </template>
                </Column>

                <Column field="file_kontrak" header="File Kontrak" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <!-- <Button icon="pi pi-eye" outlined rounded size="small" severity="info" @click="previewFile(slotProps.data)" v-tooltip="'Lihat File'" :disabled="!slotProps.data.file_kontrak" /> -->
                            <Button icon="pi pi-download" style="center" outlined rounded size="small" severity="success" @click="downloadFile(slotProps.data)" v-tooltip="'Download File'" :disabled="!slotProps.data.file_kontrak" />
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-eye" outlined rounded size="small" severity="info" @click="viewDetail(slotProps.data)" v-tooltip="'Lihat Detail'" />
                            <Button icon="pi pi-pencil" outlined rounded size="small" severity="warning" @click="editContract(slotProps.data)" v-tooltip="'Edit'" />
                            <Button icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDeleteContract(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<script>
import JenisKontrakService from '@/service/JenisKontrakService';
import ManajemenKontrakService from '@/service/ManajemenKontrakService';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import ProgressSpinner from 'primevue/progressspinner';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import MonthRangePicker from './MonthRangePicker.vue'; // Adjust the import path as needed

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
        ProgressSpinner,
        MonthRangePicker
    },
    setup() {
        const router = useRouter();
        const toast = useToast();
        const contracts = ref([]);
        const loading = ref(false);
        const kontrakService = new ManajemenKontrakService();

        const pagination = ref({ page: 1, rows: 10 });
        const sortField = ref('created_at');
        const sortOrder = ref(-1);

        // Filter states
        const filters = ref({
            global: { value: null, matchMode: 'contains' },
            jenisKontrak: { value: null, matchMode: 'equals' }
        });

        const dateRangeFilter = ref(null);
        const jenisKontrakOptions = ref([]);

        // Computed properties
        const hasActiveFilters = computed(() => {
            return !!(filters.value.global.value || filters.value.jenisKontrak.value || dateRangeFilter.value);
        });

        const getActiveFilterCount = () => {
            let count = 0;
            if (filters.value.global.value) count++;
            if (filters.value.jenisKontrak.value) count++;
            if (dateRangeFilter.value) count++;
            return count;
        };

        const filteredContracts = computed(() => {
            let filtered = [...contracts.value];

            // Global search filter
            if (filters.value.global.value) {
                const searchTerm = filters.value.global.value.toLowerCase();
                filtered = filtered.filter((contract) => contract.no_kontrak?.toLowerCase().includes(searchTerm) || contract.jenis_kontrak?.nama?.toLowerCase().includes(searchTerm) || contract.deskripsi?.toLowerCase().includes(searchTerm));
            }

            // Jenis kontrak filter
            if (filters.value.jenisKontrak.value) {
                filtered = filtered.filter((contract) => contract.jenis_kontrak?.id == filters.value.jenisKontrak.value);
            }

            // Date range filter
            if (dateRangeFilter.value && dateRangeFilter.value.length === 2) {
                const [startDate, endDate] = dateRangeFilter.value;
                filtered = filtered.filter((contract) => {
                    if (!contract.tgl_awal && !contract.tgl_akhir) return false;

                    const contractStart = contract.tgl_awal ? new Date(contract.tgl_awal) : null;
                    const contractEnd = contract.tgl_akhir ? new Date(contract.tgl_akhir) : contractStart;

                    if (!contractStart) return false;

                    // Check if contract period overlaps with filter range
                    return contractStart <= endDate && contractEnd >= startDate;
                });
            }

            return filtered;
        });

        const loadContracts = async () => {
            try {
                loading.value = true;
                const response = await kontrakService.getKontrakList();
                contracts.value = Array.isArray(response) ? response : response.data || [];
                console.log('Loaded contracts:', contracts.value);
            } catch (error) {
                console.error('Error loading contracts:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Gagal memuat data kontrak: ${error.response?.data?.message || error.message}`,
                    life: 3000
                });
                contracts.value = [];
            } finally {
                loading.value = false;
            }
        };

        const loadJenisKontrak = async () => {
            try {
                const jenisKontrakService = new JenisKontrakService();

                const response = await jenisKontrakService.getJenisKontraks({
                    page: 1,
                    rows: 100, // Ambil banyak data untuk dropdown
                    search: '',
                    sortBy: 'nama',
                    sortDesc: false,
                    filter: {
                        status: 'active'
                    }
                });

                // Filter hanya yang aktif
                jenisKontrakOptions.value = response.data
                    .filter((item) => item.status === 'active')
                    .map((item) => ({
                        id: item.id,
                        nama: item.nama
                    }));
            } catch (error) {
                console.error('Error loading jenis kontrak:', error);
                jenisKontrakOptions.value = [];
            }
        };

        const viewDetail = (data) => {
            router.push({ name: 'manajemen-kontrak_detail', params: { id: data.id } });
        };

        const editContract = (data) => {
            router.push({ name: 'manajemen-kontrak_edit', params: { id: data.id } });
        };

        const confirmDeleteContract = async (data) => {
            try {
                await kontrakService.deleteKontrak(data.id);
                toast.add({
                    severity: 'success',
                    summary: 'Berhasil',
                    detail: 'Kontrak berhasil dihapus',
                    life: 3000
                });
                await loadContracts();
            } catch (error) {
                console.error('Error deleting contract:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Gagal menghapus kontrak: ${error.response?.data?.message || error.message}`,
                    life: 3000
                });
            }
        };

        const downloadFile = async (data) => {
            try {
                const blob = await kontrakService.downloadKontrak(data.id);
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = data.fileName || 'contract-document';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
                toast.add({
                    severity: 'success',
                    summary: 'Berhasil',
                    detail: 'File kontrak berhasil diunduh',
                    life: 3000
                });
            } catch (error) {
                console.error('Error downloading file:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Gagal mengunduh file kontrak',
                    life: 3000
                });
            }
        };

        // const previewFile = async (data) => {
        //     try {
        //         const response = await kontrakService.previewKontrak(data.id);
        //         if (response && response.url) {
        //             window.open(response.url, '_blank');
        //         } else {
        //             throw new Error('URL file tidak ditemukan');
        //         }
        //     } catch (error) {
        //         console.error('Error previewing file:', error);
        //         toast.add({
        //             severity: 'error',
        //             summary: 'Error',
        //             detail: 'Gagal menampilkan preview file kontrak',
        //             life: 3000
        //         });
        //     }
        // };

        const formatDate = (date) => {
            if (!date) return '-';
            return new Date(date).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };

        const formatDateRangeDisplay = (range) => {
            if (!range || range.length !== 2) return '';
            const start = new Date(range[0]);
            const end = new Date(range[1]);

            const startStr = start.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
            const endStr = end.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });

            return startStr === endStr ? startStr : `${startStr} - ${endStr}`;
        };

        const getContractStatus = (contract) => {
            if (!contract.tgl_awal || !contract.tgl_akhir) return 'Draft';

            const now = new Date();
            const startDate = new Date(contract.tgl_awal);
            const endDate = new Date(contract.tgl_akhir);

            if (now < startDate) return 'Belum Mulai';
            if (now >= startDate && now <= endDate) return 'Aktif';
            if (now > endDate) return 'Berakhir';

            return 'Draft';
        };

        const getStatusSeverity = (contract) => {
            const status = getContractStatus(contract);
            switch (status) {
                case 'Aktif':
                    return 'success';
                case 'Belum Mulai':
                    return 'info';
                case 'Berakhir':
                    return 'danger';
                default:
                    return 'secondary';
            }
        };

        const getJenisKontrakName = (jenisId) => {
            const jenis = jenisKontrakOptions.value.find((j) => j.id == jenisId);
            return jenis ? jenis.nama : 'Unknown';
        };

        const resetFilters = () => {
            filters.value.global.value = null;
            filters.value.jenisKontrak.value = null;
            dateRangeFilter.value = null;
            pagination.value.page = 1;
        };

        const onDateRangeChange = (range) => {
            dateRangeFilter.value = range;
            pagination.value.page = 1; // Reset to first page when filter changes
        };

        const onSort = (event) => {
            sortField.value = event.sortField;
            sortOrder.value = event.sortOrder;
        };

        const onPage = (event) => {
            pagination.value.page = event.page + 1;
            pagination.value.rows = event.rows;
        };

        // Watchers
        watch(
            () => [filters.value.global.value, filters.value.jenisKontrak.value],
            () => {
                pagination.value.page = 1; // Reset to first page when filters change
            }
        );

        onMounted(() => {
            loadContracts();
            loadJenisKontrak();
        });

        return {
            contracts,
            filteredContracts,
            loading,
            filters,
            dateRangeFilter,
            jenisKontrakOptions,
            pagination,
            sortField,
            sortOrder,
            hasActiveFilters,
            getActiveFilterCount,
            editContract,
            viewDetail,
            confirmDeleteContract,
            downloadFile,
            // previewFile,
            formatDate,
            formatDateRangeDisplay,
            getContractStatus,
            getStatusSeverity,
            getJenisKontrakName,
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
</style>
