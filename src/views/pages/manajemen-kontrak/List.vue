<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Kontrak" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'manajemen-kontrak_add' })" v-if="hasPermission('manajemen-kontrak.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="contracts"
                :totalRecords="contracts.length"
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
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Kontrak</h4>
                        <div class="flex flex-wrap gap-2 items-center">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters['global'].value" placeholder="Cari..." />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data Kontrak tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>

                <template #loading>
                    <div class="text-center">Memuat Data Kontrak. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="no_kontrak" header="No Kontrak" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ slotProps.data.no_kontrak || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="jenis_kontrak.nama" header="Jenis Kontrak" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ slotProps.data.jenis_kontrak?.nama || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="tgl_awal" header="Tanggal Awal" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ formatDate(slotProps.data.tgl_awal) }}
                        </div>
                    </template>
                </Column>

                <Column field="tgl_akhir" header="Tanggal Akhir" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ formatDate(slotProps.data.tgl_akhir) }}
                        </div>
                    </template>
                </Column>

                <Column field="file_kontrak" header="File Kontrak" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-eye" outlined rounded class="p-button-info p-button-sm" @click="previewFile(slotProps.data)" v-tooltip="'Lihat File'" :disabled="!slotProps.data.file_kontrak" />
                            <Button icon="pi pi-download" outlined rounded class="p-button-success p-button-sm" @click="downloadFile(slotProps.data)" v-tooltip="'Download File'" :disabled="!slotProps.data.file_kontrak" />
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-pencil" outlined rounded class="p-button-warning p-button-sm" @click="editContract(slotProps.data)" v-tooltip="'Edit'" />
                            <Button icon="pi pi-trash" outlined rounded class="p-button-danger p-button-sm" @click="confirmDeleteContract(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<script>
import ManajemenKontrakService from '@/service/ManajemenKontrakService';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

export default {
    components: {
        DataTable,
        Column,
        Toolbar,
        Button,
        InputText,
        IconField,
        InputIcon
    },
    setup() {
        const router = useRouter();
        const toast = useToast();
        const contracts = ref([]);
        const loading = ref(false);
        const kontrakService = new ManajemenKontrakService();

        const pagination = ref({ page: 1, rows: 10 });
        const sortField = ref(null);
        const sortOrder = ref(null);

        const filters = ref({
            global: { value: null, matchMode: 'contains' },
            noKontrak: { value: null, matchMode: 'contains' },
            jenisKontrak: { value: null, matchMode: 'contains' }
        });

        const loadContracts = async () => {
            try {
                loading.value = true;
                const response = await kontrakService.getKontrakList();
                // Pastikan mengambil array data dari response
                contracts.value = Array.isArray(response) ? response : response.data || [];
                console.log('Loaded contracts:', contracts.value); // For debugging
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

        const openNew = () => {
            router.push('/manajemen-kontrak/create');
        };

        const editContract = (data) => {
            router.push(`/manajemen-kontrak/edit/${data.id}`);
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

        const previewFile = async (data) => {
            try {
                const response = await kontrakService.previewKontrak(data.id);
                if (response && response.url) {
                    window.open(response.url, '_blank');
                } else {
                    throw new Error('URL file tidak ditemukan');
                }
            } catch (error) {
                console.error('Error previewing file:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Gagal menampilkan preview file kontrak',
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

        const onSort = (event) => {
            sortField.value = event.sortField;
            sortOrder.value = event.sortOrder;
            loadContracts();
        };

        const onPage = (event) => {
            pagination.value.page = event.page + 1;
            pagination.value.rows = event.rows;
        };

        // debounce search
        let searchTimeout = null;
        watch(
            filters,
            () => {
                if (searchTimeout) clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    pagination.value.page = 1;
                    loadContracts();
                }, 300);
            },
            { deep: true }
        );

        onMounted(() => {
            loadContracts();
        });

        return {
            contracts,
            loading,
            filters,
            pagination,
            sortField,
            sortOrder,
            openNew,
            editContract,
            confirmDeleteContract,
            downloadFile,
            previewFile,
            formatDate,
            onSort,
            onPage,
            router,
            hasPermission
        };
    }
};
</script>
