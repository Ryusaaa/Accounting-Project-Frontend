<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const productTypeData = ref([]);
const productTypeTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const productType = ref({});
const deleteDialog = ref(false);
const statusUpdating = ref({});

// Sorting variables - ubah default sorting untuk data terbaru di atas
const sortField = ref('created_at'); // gunakan created_at karena lebih akurat
const sortOrder = ref(-1); // -1 untuk descending (terbaru di atas)

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            active: true,
            page: pagination.value.page,
            per_page: pagination.value.rows,
            sort_by: sortField.value,
            sort_order: sortOrder.value === 1 ? 'asc' : 'desc'
        };

        console.log('Sending params:', params); // Debug log
        const response = await apiClient.get('/jenis-produk', { params });
        console.log('Response data:', response?.data); // Debug log

        let data = response?.data?.data || [];

        // Jika backend tidak mendukung sorting, lakukan sorting di frontend
        if (sortField.value === 'created_at' || sortField.value === 'id') {
            data = data.sort((a, b) => {
                const aValue = sortField.value === 'created_at' ? new Date(a.created_at) : a.id;
                const bValue = sortField.value === 'created_at' ? new Date(b.created_at) : b.id;

                if (sortOrder.value === -1) {
                    // descending
                    return bValue > aValue ? 1 : -1;
                } else {
                    // ascending
                    return aValue > bValue ? 1 : -1;
                }
            });
        }

        productTypeData.value = data;
        productTypeTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data Jenis Produk', life: 3000 });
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
    productType.value = selected;
    deleteDialog.value = true;
};

const updateProductTypeStatus = async (productId, newStatus) => {
    statusUpdating.value[productId] = true;

    try {
        // Use the correct endpoint based on the backend API routes
        const response = await apiClient.patch(`/jenis-produk/${productId}/${newStatus === 'active' ? 'activate' : 'deactivate'}`);

        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Status Updated',
                detail: `Status jenis produk berhasil diubah ke ${newStatus === 'active' ? 'Active' : 'Inactive'}`,
                life: 3000
            });
            await getData();
        }
    } catch (error) {
        console.error('Error updating product type status:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memperbarui status jenis produk',
            life: 3000
        });
        await getData();
    } finally {
        delete statusUpdating.value[productId];
    }
};

const toggleStatus = (productData) => {
    if (statusUpdating.value[productData.id]) return;

    const newStatus = productData.status === 'active' ? 'inactive' : 'active';
    updateProductTypeStatus(productData.id, newStatus);
};

const deleteProductType = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.put(`/jenis-produk/${id}`, { is_active: false });
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Jenis Produk berhasil dinonaktifkan!', life: 3000 });
            deleteDialog.value = false;
            productType.value = {};
            getData();
        }
    } catch (error) {
        const errorMessage = error.response?.data?.message || 'Gagal menonaktifkan Jenis Produk';
        toast.add({ severity: 'error', summary: 'Error', detail: errorMessage, life: 3000 });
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
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'jenis-product_add' })" v-if="hasPermission('jenis-product.add')" />
                </template>
            </Toolbar>
            <DataTable
                :value="productTypeData"
                :totalRecords="productTypeTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} jenis produk"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data Jenis Product. Mohon tunggu...</p>
                    </div>
                </template>
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Jenis Produk</h4>
                        <div class="flex gap-2 items-center">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari jenis produk..." />
                            </IconField>
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data jenis produk tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>

                <Column header="No." style="min-width: 4rem">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>
                <Column field="nama" header="Nama Jenis Produk" sortable style="min-width: 16rem" />
                <Column header="Status" style="min-width: 8rem">
                    <template #body="slotProps">
                        <div class="flex items-center gap-3">
                            <!-- Status Tag for Void -->
                            <Tag v-if="slotProps.data.status === 'void'" value="Void" severity="danger" class="text-xs font-semibold px-3 py-1" />

                            <!-- Interactive Toggle Switch -->
                            <div v-if="slotProps.data.status !== 'void'" class="relative">
                                <button
                                    @click="toggleStatus(slotProps.data)"
                                    :disabled="statusUpdating[slotProps.data.id]"
                                    :class="[
                                        'relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                                        slotProps.data.status === 'active' ? 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200' : 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200',
                                        statusUpdating[slotProps.data.id] ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'
                                    ]"
                                    :title="statusUpdating[slotProps.data.id] ? 'Updating...' : `Click to ${slotProps.data.status === 'active' ? 'deactivate' : 'activate'}`"
                                >
                                    <span
                                        :class="[
                                            'inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ease-in-out',
                                            slotProps.data.status === 'active' ? 'translate-x-6' : 'translate-x-1',
                                            statusUpdating[slotProps.data.id] ? 'animate-pulse' : ''
                                        ]"
                                    >
                                        <i v-if="statusUpdating[slotProps.data.id]" class="pi pi-spin pi-spinner text-xs text-gray-400 absolute inset-0 flex items-center justify-center" style="font-size: 8px"></i>
                                    </span>
                                </button>

                                <div class="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-xs font-medium whitespace-nowrap">
                                    <span v-if="statusUpdating[slotProps.data.id]" class="text-gray-500 animate-pulse"> Updating... </span>
                                    <span v-else-if="slotProps.data.status === 'active'" class="text-green-600 font-semibold"> Active </span>
                                    <span v-else class="text-red-600 font-semibold"> Inactive </span>
                                </div>
                            </div>
                        </div>
                    </template>
                </Column>
                <Column header="Aksi" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('jenis-product.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'jenis-product_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('jenis-product.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteDialog" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="productType">
                        Apakah anda yakin ingin menonaktifkan jenis produk <b>{{ productType.nama }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Nonaktifkan'" icon="pi pi-check" @click="deleteProductType(productType.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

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
