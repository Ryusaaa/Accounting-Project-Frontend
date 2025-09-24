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
const sortField = ref('kode'); // Changed from 'code' to 'kode' to match backend field name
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

        // Add sorting parameters
        params.sortBy = sortField.value;
        params.sortDesc = sortOrder.value === -1;

        const response = await apiClient.get('/golongan-assets', { params });
        assetData.value = response?.data?.data || [];
        assetTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data Golongan Asset', life: 3000 });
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
        const response = await apiClient.put(`/golongan-assets/${id}`, { is_active: false });
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Golongan Asset berhasil dinonaktifkan!', life: 3000 });
            deleteAssetDialog.value = false;
            asset.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Gagal menonaktifkan Golongan Asset', life: 3000 });
    } finally {
        deleting.value = false;
    }
};

watch([filters], () => {
    pagination.value.page = 1;
    getData();
});

onMounted(() => {
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'golongan-asset_add' })" v-if="hasPermission('golongan-asset.add')" />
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
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} golongan asset"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Golongan Asset</h4>
                        <div class="flex gap-2 items-center">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari kode/nama golongan..." />
                            </IconField>
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data golongan asset tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Golongan Asset. Mohon tunggu...</div>
                </template>
                <Column header="No." style="min-width: 4rem">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>
                <Column field="kode" header="Kode" sortable style="min-width: 8rem" />
                <Column field="nama_golongan" header="Nama Golongan" sortable style="min-width: 16rem" />
                <Column field="status" header="Status" style="min-width: 7rem" :sortable="false">
                    <template #body="slotProps">
                        <div class="flex items-center gap-3">
                            <!-- Status Tag for Void -->
                            <Tag v-if="slotProps.data.status === 'void'" value="Void" severity="danger" class="text-xs font-semibold px-3 py-1" />

                            <!-- Interactive Toggle Switch -->
                            <div v-if="slotProps.data.status !== 'void'" class="relative">
                                <button
                                    @click="toggleStatus(slotProps.data)"
                                    :disabled="updatingStatus[slotProps.data.id]"
                                    :class="[
                                        'relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                                        slotProps.data.status === 'active' ? 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200' : 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200',
                                        updatingStatus[slotProps.data.id] ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'
                                    ]"
                                    :title="updatingStatus[slotProps.data.id] ? 'Updating...' : `Click to ${slotProps.data.status === 'active' ? 'deactivate' : 'activate'}`"
                                >
                                    <span
                                        :class="[
                                            'inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ease-in-out shadow-md',
                                            slotProps.data.status === 'active' ? 'translate-x-6' : 'translate-x-1',
                                            updatingStatus[slotProps.data.id] ? 'animate-pulse' : ''
                                        ]"
                                    >
                                        <i v-if="updatingStatus[slotProps.data.id]" class="pi pi-spin pi-spinner text-xs text-gray-400 absolute inset-0 flex items-center justify-center" style="font-size: 8px"></i>
                                        <i v-else-if="slotProps.data.status === 'active'" class="pi pi-check text-xs text-green-600 absolute inset-0 flex items-center justify-center font-bold" style="font-size: 8px"></i>
                                        <i v-else class="pi pi-times text-xs text-red-600 absolute inset-0 flex items-center justify-center font-bold" style="font-size: 8px"></i>
                                    </span>
                                </button>

                                <div class="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-xs font-medium whitespace-nowrap">
                                    <span v-if="updatingStatus[slotProps.data.id]" class="text-gray-500 animate-pulse"> Updating... </span>
                                    <span v-else-if="slotProps.data.status === 'active'" class="text-green-600 font-semibold"> Active </span>
                                    <span v-else class="text-red-600 font-semibold"> Inactive </span>
                                </div>
                            </div>
                        </div>
                    </template>
                </Column>
                <Column header="Aksi" style="min-width: 10rem">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button
                                v-if="hasPermission('golongan-asset.edit')"
                                icon="pi pi-pencil"
                                outlined
                                rounded
                                severity="success"
                                class="hover:scale-105 transition-transform duration-200"
                                v-tooltip.top="'Edit Golongan Asset'"
                                @click="router.push({ name: 'golongan-asset_edit', params: { id: slotProps.data.id } })"
                            />
                            <Button
                                v-if="hasPermission('golongan-asset.delete')"
                                icon="pi pi-trash"
                                outlined
                                rounded
                                severity="danger"
                                class="hover:scale-105 transition-transform duration-200"
                                v-tooltip.top="'Menghapus Golongan Asset'"
                                @click="confirmDelete(slotProps.data)"
                            />
                        </div>
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteAssetDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" :closable="true" @hide="deleteAssetDialog = false">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="asset">
                        Apakah anda yakin ingin Void Golongan Asset
                        <b>{{ asset.nama_golongan }}</b
                        >?
                        <br />
                        <small class="text-gray-600">Golongan Asset yang di-Void tidak akan muncul dalam daftar dan tidak dapat digunakan kembali.</small>
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteAssetDialog = false" :disabled="deleting" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Hapus'" icon="pi pi-check" severity="danger" @click="deleteAsset(asset.id)" :disabled="deleting" :loading="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const assetData = ref([]);
const assetTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const updatingStatus = ref({});
const toast = useToast();
const router = useRouter();
const asset = ref({});
const deleteAssetDialog = ref(false);

// Sorting variables
const sortField = ref('code');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

const updateAssetStatus = async (assetId, newStatus) => {
    updatingStatus.value[assetId] = true;

    try {
        const response = await apiClient.put(`/golongan-assets/${assetId}`, {
            is_active: newStatus === 'active'
        });

        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Status Updated',
                detail: `Status golongan asset berhasil diubah ke ${newStatus === 'active' ? 'Aktif' : 'Tidak Aktif'}`,
                life: 3000
            });
            await getData();
        }
    } catch (error) {
        console.error('Error updating asset status:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memperbarui status golongan asset',
            life: 3000
        });
        await getData();
    } finally {
        delete updatingStatus.value[assetId];
    }
};

const toggleStatus = (assetData) => {
    if (updatingStatus.value[assetData.id]) return;
    const newStatus = assetData.status === 'active' ? 'inactive' : 'active';
    updateAssetStatus(assetData.id, newStatus);
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            page: pagination.value.page,
            rows: pagination.value.rows
        };

        // Tambahkan parameter sorting jika ada
        if (sortField.value) {
            params.sortBy = sortField.value;
            params.sortDesc = sortOrder.value === -1;
        }

        const response = await apiClient.get('/golongan-assets', { params });
        // Map the response data to include status
        assetData.value = (response?.data?.data || []).map((item) => ({
            ...item,
            status: item.is_active ? 'active' : 'inactive'
        }));
        assetTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data Golongan Asset', life: 3000 });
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
    if (!id) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'ID Golongan Asset tidak valid',
            life: 3000
        });
        return;
    }

    deleting.value = true;
    try {
        const response = await apiClient.delete(`/golongan-assets/${id}`);
        if (response.status === 200 || response.status === 204) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Golongan Asset berhasil di-Void!',
                life: 3000
            });
            deleteAssetDialog.value = false;
            asset.value = {};
            await getData();
        }
    } catch (error) {
        console.error('Error deleting asset:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menonaktifkan Golongan Asset',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

watch([filters], () => {
    pagination.value.page = 1;
    getData();
});

onMounted(() => {
    getData();
});
</script>

<style scoped>
/* Enhanced button animations */
button:not(:disabled):hover {
    transform: translateY(-1px);
}

button:not(:disabled):active {
    transform: translateY(0);
}

/* Custom shadow effects */
.shadow-green-200 {
    --tw-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.2), 0 4px 6px -2px rgba(34, 197, 94, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.shadow-red-200 {
    --tw-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.2), 0 4px 6px -2px rgba(239, 68, 68, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
</style>
