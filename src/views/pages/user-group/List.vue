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
const listData = ref(null);
const totalData = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const userGroup = ref({});
const deleteModulDialog = ref(false);

const getData = async () => {
    loading.value = true;
    try {
        console.log('Sending request with params:', {
            sortField: sortField.value,
            sortOrder: sortOrder.value
        });
        const response = await apiClient.get('/user-group', {
            params: {
                search: filters.value,
                page: pagination.value.page + 1,
                perPage: pagination.value.rows,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        listData.value = response?.data.data;
        totalData.value = response?.data.total;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
};

const deleteModul = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/user-group/${id}`);
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'User Group Berhasil Dihapus!', life: 3000 });
            deleteModulDialog.value = false;
            userGroup.value = {};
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
    console.log('Sort Event:', event); // For debugging
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    getData();
};

const confirmDelete = (selected) => {
    userGroup.value = selected;
    deleteModulDialog.value = true;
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
                    <Button v-if="hasPermission('user-group.add')" label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'user_group_add' })" />
                    <!-- <Button label="Hapus" icon="pi pi-trash" severity="danger" /> -->
                </template>
            </Toolbar>
            <DataTable
                ref="dt"
                :value="listData"
                :totalRecords="totalData"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} user groups"
                @page="onPageChange"
                @sort="onSort"
                @update:rows="pagination.rows = event"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar User Group</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters" placeholder="Search..." />
                        </IconField>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data User Group tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data User Group. Mohon tunggu...</div>
                </template>
                <Column field="id" header="No." style="width: 3rem">
                    <template #body="slotProps">
                        <span>{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="kode" header="Kode" sortable style="min-width: 12rem"></Column>
                <Column field="nama" header="Nama" sortable style="min-width: 16rem"></Column>
                <Column field="status" header="Status" style="min-width: 16rem">
                    <template #body="slotProps">
                        <span v-if="slotProps.data.status" class="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800"> Aktif </span>
                        <span v-if="!slotProps.data.status" class="inline-flex items-center rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800"> Tidak Aktif </span>
                    </template>
                </Column>
                <Column header="Action" style="min-width: 12rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('user-group.detail')" icon="pi pi-eye" outlined rounded severity="info" class="mr-2" @click="router.push({ name: 'user_group_detail', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('user-group.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'user_group_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('user-group.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteModulDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="userGroup"
                        >Apakah anda yakin ingin menghapus user group <b>{{ userGroup.nama }}</b
                        >?</span
                    >
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteModulDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Saya yakin'" icon="pi pi-check" @click="deleteModul(userGroup.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
