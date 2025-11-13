<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" @click="router.push({ name: 'kategori_biaya_add' })" v-if="hasPermission('kategori-biaya.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="kategoriBiayaData"
                :totalRecords="kategoriBiayaTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} kategori biaya"
                sortMode="single"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
                removableSort
            >
                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data. Mohon tunggu...</p>
                    </div>
                </template>
                <template #header>
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Daftar Kategori Biaya</h4>
                        <div class="flex items-center gap-3">
                            <Button icon="pi pi-refresh" outlined @click="refreshData" :loading="refreshing" v-tooltip="'Refresh Data'" />
                            <!-- ✅ ADDED: Status Filter Dropdown -->
                            <Dropdown v-model="statusFilter" :options="statusOptions" optionLabel="label" optionValue="value" placeholder="Filter Status" class="w-40" showClear />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari kategori biaya..." class="w-64" />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <h5 class="text-gray-600 mb-2">Data Kategori Biaya tidak ditemukan</h5>
                        <p class="text-sm text-gray-400 mb-4">Belum ada kategori biaya yang ditambahkan ke sistem</p>
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="kode_kategori_biaya" header="Kode Kategori Biaya" :sortable="true" style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium">{{ slotProps.data.kode_kategori_biaya }}</div>
                    </template>
                </Column>

                <Column field="nama" header="Nama Kategori Biaya" :sortable="true" style="min-width: 16rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium">{{ slotProps.data.nama || '-' }}</div>
                    </template>
                </Column>

                <!-- ✅ COA Debit Column -->
                <Column field="coa_debit_name" header="COA Debit" :sortable="false" style="min-width: 15rem">
                    <template #body="slotProps">
                        <div v-if="slotProps.data.coa_debit_name" class="font-medium">
                            {{ slotProps.data.coa_debit_name }}
                        </div>
                        <div v-else class="flex items-center gap-2">
                            <i class="pi pi-exclamation-triangle text-orange-500"></i>
                            <span class="text-orange-600 text-sm">Belum diset</span>
                        </div>
                    </template>
                </Column>

                <!-- ✅ COA Kredit Column -->
                <Column field="coa_kredit_name" header="COA Kredit" :sortable="false" style="min-width: 15rem">
                    <template #body="slotProps">
                        <div v-if="slotProps.data.coa_kredit_name" class="font-medium">
                            {{ slotProps.data.coa_kredit_name }}
                        </div>
                        <div v-else class="flex items-center gap-2">
                            <i class="pi pi-exclamation-triangle text-orange-500"></i>
                            <span class="text-orange-600 text-sm">Belum diset</span>
                        </div>
                    </template>
                </Column>

                <!-- ✅ UPDATED: Status dengan tooltip jika COA kosong -->
                <Column field="status" header="Status" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex items-center gap-2">
                            <Tag :value="slotProps.data.status ? 'Aktif' : 'Nonaktif'" :severity="slotProps.data.status ? 'success' : 'danger'" />
                            <i v-if="!slotProps.data.coa_debit_id || !slotProps.data.coa_kredit_id" class="pi pi-info-circle text-orange-500" v-tooltip="'Status nonaktif karena COA Debit dan/atau Kredit belum ditambahkan'"></i>
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button
                                v-if="hasPermission('kategori-biaya.edit')"
                                icon="pi pi-pencil"
                                outlined
                                rounded
                                size="small"
                                :severity="!slotProps.data.coa_debit_id || !slotProps.data.coa_kredit_id ? 'warning' : 'info'"
                                @click="router.push({ name: 'kategori_biaya_edit', params: { id: slotProps.data.id } })"
                                v-tooltip="getEditTooltip(slotProps.data)"
                            />
                            <Button v-if="hasPermission('kategori-biaya.delete')" icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <!-- Delete Confirmation Dialog -->
            <Dialog v-model:visible="deleteDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="kategoriBiaya">
                        Apakah anda yakin ingin menghapus <b>{{ kategoriBiaya.nama }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Hapus'" icon="pi pi-check" @click="deleteData(kategoriBiaya.id)" :disabled="deleting" severity="danger" />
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
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref(null); // ✅ ADDED: Status filter state
const kategoriBiayaData = ref([]);
const kategoriBiayaTotal = ref(0);
const loading = ref(false);
const refreshing = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const kategoriBiaya = ref({});
const deleteDialog = ref(false);

const sortField = ref('kode_kategori_biaya');
const sortOrder = ref(1);

// ✅ ADDED: Status options untuk filter dropdown
const statusOptions = [
    { label: 'Semua', value: null },
    { label: 'Aktif', value: 1 },
    { label: 'Nonaktif', value: 0 }
];

let refreshInterval = null;

const getData = async (showLoading = true) => {
    if (showLoading) loading.value = true;

    try {
        const params = {
            search: filters.value,
            page: pagination.value.page,
            rows: pagination.value.rows,
            sortBy: sortField.value,
            sortDesc: sortOrder.value === -1,
            status: statusFilter.value !== null ? statusFilter.value : undefined
        };

        const response = await apiClient.get('/kategori-biaya', { params });
        kategoriBiayaData.value = response?.data?.data || [];
        kategoriBiayaTotal.value = response?.data?.total || 0;

        // ✅ UPDATED: Log data yang tidak punya COA Debit/Kredit lengkap
        const incomplete = kategoriBiayaData.value.filter((item) => !item.coa_debit_id || !item.coa_kredit_id);
        if (incomplete.length > 0) {
            console.warn(`${incomplete.length} kategori biaya belum memiliki COA Debit dan/atau Kredit yang lengkap`);

            // Detail log untuk setiap item yang belum lengkap
            incomplete.forEach((item) => {
                const missing = [];
                if (!item.coa_debit_id) missing.push('COA Debit');
                if (!item.coa_kredit_id) missing.push('COA Kredit');

                console.info(`- "${item.nama}" (${item.kode_kategori_biaya}): Missing ${missing.join(' dan ')}`);
            });
        }
    } catch (error) {
        console.error('Error loading data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data kategori biaya',
            life: 3000
        });
        kategoriBiayaData.value = [];
        kategoriBiayaTotal.value = 0;
    } finally {
        if (showLoading) loading.value = false;
        refreshing.value = false;
    }
};

const getEditTooltip = (data) => {
    if (!data.coa_debit_id && !data.coa_kredit_id) {
        return 'Edit & Tambahkan COA Debit dan Kredit';
    } else if (!data.coa_debit_id) {
        return 'Edit & Tambahkan COA Debit';
    } else if (!data.coa_kredit_id) {
        return 'Edit & Tambahkan COA Kredit';
    }
    return 'Edit';
};

const refreshData = async () => {
    refreshing.value = true;
    await getData(false);
    toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Data berhasil diperbarui',
        life: 2000
    });
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1;
    getData();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    getData();
};

const confirmDelete = (selected) => {
    kategoriBiaya.value = selected;
    deleteDialog.value = true;
};

const deleteData = async (id) => {
    deleting.value = true;
    try {
        await apiClient.delete(`/kategori-biaya/${id}`);
        toast.add({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Kategori biaya berhasil dihapus!',
            life: 3000
        });
        deleteDialog.value = false;
        kategoriBiaya.value = {};
        getData();
    } catch (error) {
        console.error('Error deleting data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menghapus kategori biaya',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

// ✅ UPDATED: Watch both filters and statusFilter with debounce
let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        getData();
        console.log('🔍 Search/Filter changed:', { search: filters.value, status: statusFilter.value });
    }, 300);
});

onMounted(() => {
    getData();
    refreshInterval = setInterval(() => {
        getData(false);
    }, 30000);
});

onUnmounted(() => {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
});
</script>
