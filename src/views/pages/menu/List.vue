<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const menuData = ref(null);
const menuTotal = ref(0);
const pagination = ref({
    page: 0,
    rows: 10
});
const filters = ref('');
const sortField = ref('id');
const sortOrder = ref(1);
const loading = ref(false);
const router = useRouter();
const menu = ref({});
const deleteMenuDialog = ref(false);
const toast = useToast();
const deleting = ref(false);

const getData = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/menu', {
            params: {
                search: filters.value,
                page: pagination.value.page + 1,
                perPage: pagination.value.rows,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        menuData.value = response?.data.data;
        menuTotal.value = response?.data.total;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
};

const deleteMenu = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/menu/${id}`);
        if (response.status == 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Menu Berhasil Dihapus!', life: 3000 });
            deleteMenuDialog.value = false;
            menu.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'danger', summary: 'Sukses', detail: error, life: 3000 });
    } finally {
        deleting.value = false;
    }
};

const onPageChange = (event) => {
    console.log(event);
    pagination.value.page = event.page;
    pagination.value.rows = event.rows;
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    getData();
};

const confirmDelete = (selected) => {
    menu.value = selected;
    deleteMenuDialog.value = true;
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
                    <Button v-if="hasPermission('menu.add')" label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'menu_add' })" />
                    <!-- <Button label="Hapus" icon="pi pi-trash" severity="danger" /> -->
                </template>
            </Toolbar>

            <DataTable
                ref="dt"
                :value="menuData"
                :totalRecords="menuTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} menus"
                @page="onPageChange"
                @sort="onSort"
                @update:rows="pagination.rows = event"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Menu</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters" placeholder="Search..." />
                        </IconField>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data Menu tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Menu. Mohon tunggu...</div>
                </template>
                <Column field="id" sortable header="No." style="width: 3rem">
                    <template #body="slotProps">
                        <span>{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="kode" header="Code" sortable style="min-width: 12rem"></Column>
                <Column field="nama" header="Name" sortable style="min-width: 16rem"></Column>
                <Column header="Icon" style="min-width: 16rem">
                    <template #body="slotProps">
                        <i :class="`${slotProps.data.icon}`"></i>
                    </template>
                </Column>
                <Column header="Action" style="min-width: 12rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('menu.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'menu_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('menu.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteMenuDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="menu"
                        >Apakah anda yakin ingin menghapus menu <b>{{ menu.nama }}</b
                        >?</span
                    >
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteMenuDialog = false" />
                    <Button :label="deleting ? 'Mohon tunggu...' : 'Ya, Saya yakin'" icon="pi pi-check" @click="deleteMenu(menu.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
