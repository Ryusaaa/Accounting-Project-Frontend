<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({
    page: 0,
    rows: 10
});
const filters = ref('');
const sortField = ref('id');
const sortOrder = ref(1);
const userData = ref(null);
const userTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const user = ref({});
const deleteUserDialog = ref(false);

// Debounce timer untuk search
let searchTimeout = null;

const getData = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/user', {
            params: {
                search: filters.value,
                page: pagination.value.page + 1,
                perPage: pagination.value.rows,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        userData.value = response?.data.data;
        userTotal.value = response?.data.total;
    } catch (error) {
        console.log(error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data user',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const deleteUser = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/user/${id}`);
        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'User Berhasil Dihapus!',
                life: 3000
            });
            deleteUserDialog.value = false;
            user.value = {};
            getData();
        }
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.response?.data?.message || 'Gagal menghapus user',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

const onPageChange = (event) => {
    pagination.value.page = event.page;
    pagination.value.rows = event.rows;
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    getData();
};

const confirmDelete = (selected) => {
    user.value = selected;
    deleteUserDialog.value = true;
};

// Function untuk handle search dengan debounce
const handleSearch = () => {
    // Clear timeout sebelumnya
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    // Set timeout baru untuk debounce
    searchTimeout = setTimeout(() => {
        // Reset ke halaman pertama saat search
        pagination.value.page = 0;
        getData();
    }, 500); // Delay 500ms untuk mengurangi API calls
};

// Watch untuk pagination (tanpa deep watch yang tidak perlu)
watch(
    () => pagination.value.page,
    () => {
        getData();
    }
);

watch(
    () => pagination.value.rows,
    () => {
        pagination.value.page = 0; // Reset ke halaman pertama saat mengubah rows
        getData();
    }
);

// Watch untuk filters dengan debounce
watch(filters, () => {
    handleSearch();
});

// Initialize data on component mount
onMounted(() => {
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'user_add' })" v-if="hasPermission('user.add')" />
                </template>
            </Toolbar>
            <DataTable
                ref="dt"
                :value="userData"
                :totalRecords="userTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
                @page="onPageChange"
                @sort="onSort"
                :first="pagination.page * pagination.rows"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar User</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters" placeholder="Cari nama, email, atau user group..." class="w-full md:w-auto" />
                        </IconField>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center p-4">
                        <i class="pi pi-search text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-500 m-0">
                            {{ filters ? `Tidak ada user yang ditemukan dengan kata kunci "${filters}"` : 'Data User tidak ditemukan.' }}
                        </p>
                        <Button v-if="filters" label="Reset Pencarian" icon="pi pi-times" text @click="filters = ''" class="mt-2" />
                    </div>
                </template>
                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data User. Mohon tunggu...</p>
                    </div>
                </template>
                <Column field="id" header="No." style="width: 3rem">
                    <template #body="slotProps">
                        <span>{{ pagination.page * pagination.rows + slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="nama_user_group" header="User Group" sortable style="min-width: 12rem"></Column>
                <Column field="email" header="Email" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span :href="`mailto:${slotProps.data.email}`">
                            {{ slotProps.data.email }}
                        </span>
                    </template>
                </Column>
                <Column field="name" header="Nama" sortable style="min-width: 16rem"></Column>
                <Column header="Action" style="min-width: 12rem">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button v-if="hasPermission('user.detail')" icon="pi pi-eye" outlined rounded severity="info" size="small" @click="router.push({ name: 'user_detail', params: { id: slotProps.data.id } })" v-tooltip.top="'Detail User'" />
                            <Button v-if="hasPermission('user.edit')" icon="pi pi-pencil" outlined rounded severity="success" size="small" @click="router.push({ name: 'user_edit', params: { id: slotProps.data.id } })" v-tooltip.top="'Edit User'" />
                            <Button v-if="hasPermission('user.delete')" icon="pi pi-trash" outlined rounded severity="danger" size="small" @click="confirmDelete(slotProps.data)" v-tooltip.top="'Hapus User'" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <Dialog v-model:visible="deleteUserDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" :closable="!deleting">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="user">
                        Apakah anda yakin ingin menghapus user <b>{{ user.name }}</b
                        >?
                        <br />
                        <small class="text-gray-500">Tindakan ini tidak dapat dibatalkan.</small>
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteUserDialog = false" :disabled="deleting" />
                    <Button :label="deleting ? 'Menghapus...' : 'Ya, Saya yakin'" :icon="deleting ? 'pi pi-spin pi-spinner' : 'pi pi-check'" severity="danger" @click="deleteUser(user.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
