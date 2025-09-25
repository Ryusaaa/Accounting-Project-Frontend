<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'asset_add' })" v-if="hasPermission('asset.add')" />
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
                    <div class="flex items-center justify-between">
                        <h4 class="m-0 text-nowrap">Daftar Asset</h4>
                        <div class="flex gap-2 items-center flex-shrink-0">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari asset..." class="min-w-60" />
                            </IconField>
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data asset tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Asset. Mohon tunggu...</div>
                </template>
                <Column header="No." style="min-width: 3rem; width: 3rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate">{{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}</div>
                    </template>
                </Column>
                <Column field="golongan_asset.nama_golongan" header="Golongan" sortable style="min-width: 6rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate">{{ slotProps.data.golongan_asset?.nama_golongan }}</div>
                    </template>
                </Column>
                <Column field="kode_asset" header="Kode" sortable style="min-width: 5rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate">{{ slotProps.data.kode_asset }}</div>
                    </template>
                </Column>
                <Column field="nama_asset" header="Nama Asset" sortable style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate">{{ slotProps.data.nama_asset }}</div>
                    </template>
                </Column>
                <Column field="tanggal_perolehan" header="Tgl Perolehan" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate">{{ formatDate(slotProps.data.tanggal_perolehan) }}</div>
                    </template>
                </Column>
                <Column field="umur_asset" header="Umur" sortable style="min-width: 4rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate">{{ slotProps.data.umur_asset }}</div>
                    </template>
                </Column>
                <Column field="nilai_perolehan" header="Nilai Perolehan" sortable style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="truncate text-right">{{ formatCurrency(slotProps.data.nilai_perolehan) }}</div>
                    </template>
                </Column>
                <Column header="Aksi" style="min-width: 8rem; width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-1">
                            <Button v-if="hasPermission('asset.edit')" icon="pi pi-pencil" outlined rounded severity="success" size="small" @click="router.push({ name: 'asset_edit', params: { id: slotProps.data.id } })" />
                            <Button v-if="hasPermission('asset.delete')" icon="pi pi-trash" outlined rounded severity="danger" size="small" @click="confirmDelete(slotProps.data)" />
                        </div>
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteAssetDialog" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="asset">
                        Apakah anda yakin ingin menonaktifkan asset <b>{{ asset.nama_asset }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteAssetDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Nonaktifkan'" icon="pi pi-check" @click="deleteAsset(asset.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const assetData = ref([]);
const assetTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const asset = ref({});
const deleteAssetDialog = ref(false);

// Sorting variables
const sortField = ref('kode_asset');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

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

        const response = await apiClient.get('/assets', { params });
        assetData.value = response?.data?.data || [];
        assetTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data Asset', life: 3000 });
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
    asset.value = selected;
    deleteAssetDialog.value = true;
};

const deleteAsset = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.put(`/assets/${id}`, { is_active: false });
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Asset berhasil dinonaktifkan!', life: 3000 });
            deleteAssetDialog.value = false;
            asset.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Gagal menonaktifkan Asset', life: 3000 });
    } finally {
        deleting.value = false;
    }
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
    return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

watch([filters], () => {
    pagination.value.page = 1;
    getData();
});

onMounted(() => {
    getData();
});
</script>
