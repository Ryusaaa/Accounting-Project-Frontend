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
    } finally {
        loading.value = false;
    }
};

const deleteUser = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/user/${id}`);
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'User Berhasil Dihapus!', life: 3000 });
            deleteUserDialog.value = false;
            user.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'danger', summary: 'Sukses', detail: error, life: 3000 });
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
// Watch for changes in filters and pagination
watch(
    [pagination, filters],
    () => {
        getData();
    },
    { deep: true }
);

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
                    <!-- <Button label="Hapus" icon="pi pi-trash" severity="danger" /> -->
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
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
                @page="onPageChange"
                @sort="onSort"
                @update:rows="pagination.rows = event"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar User</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters" placeholder="Search..." />
                        </IconField>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data User tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data User. Mohon tunggu...</div>
                </template>
                <Column field="id" sortable header="No." style="width: 3rem">
                    <template #body="slotProps">
                        <span>{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="nama_user_group" header="User Group" sortable style="min-width: 12rem"></Column>
                <Column field="email" header="Email" sortable style="min-width: 12rem"></Column>
                <Column field="name" header="Nama" sortable style="min-width: 16rem"></Column>
                <Column header="Action" style="min-width: 12rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('user.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'user_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('user.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteUserDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="user"
                        >Apakah anda yakin ingin menghapus user <b>{{ user.nama }}</b
                        >?</span
                    >
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteUserDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Saya yakin'" icon="pi pi-check" @click="deleteUser(user.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
