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
const sortField = ref('moduls.id');
const sortOrder = ref(1);
const modulData = ref(null);
const modulTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const modul = ref({});
const deleteModulDialog = ref(false);

const getData = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/modul', {
            params: {
                search: filters.value || undefined,
                page: pagination.value.page + 1,
                perPage: pagination.value.rows,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        modulData.value = response?.data.data;
        modulTotal.value = response?.data.total;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
};

const deleteModul = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/modul/${id}`);
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Modul Berhasil Dihapus!', life: 3000 });
            deleteModulDialog.value = false;
            modul.value = {};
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
    modul.value = selected;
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
                    <Button v-if="hasPermission('modul.add')" label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'modul_add' })" />
                    <!-- <Button label="Hapus" icon="pi pi-trash" severity="danger" /> -->
                </template>
            </Toolbar>
            <DataTable
                ref="dt"
                :value="modulData"
                :totalRecords="modulTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} moduls"
                @page="onPageChange"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @update:rows="pagination.rows = $event"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Modul</h4>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters" placeholder="Search..." />
                        </IconField>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data Modul tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Modul. Mohon tunggu...</div>
                </template>
                <Column field="id" sortable header="No." style="width: 3rem">
                    <template #body="slotProps">
                        <span>{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="nama_menu" header="Menu" sortable style="min-width: 12rem"></Column>
                <Column field="kode" header="Code" sortable style="min-width: 12rem"></Column>
                <Column field="nama" header="Name" sortable style="min-width: 16rem"></Column>
                <Column field="url" header="Url" style="min-width: 16rem"></Column>
                <Column header="Action" style="min-width: 12rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('modul.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'modul_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('modul.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteModulDialog" :style="{ width: '450px' }" header="Confirm" :modal="true" :closable="true" @hide="deleteModulDialog = false">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="modul"
                        >Apakah anda yakin ingin menghapus modul <b>{{ modul.nama }}</b
                        >?</span
                    >
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteModulDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Saya yakin'" icon="pi pi-check" @click="deleteModul(modul.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
