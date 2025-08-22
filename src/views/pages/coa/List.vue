<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 20 });
const filters = ref('');
const typeFilter = ref(null);
const coaData = ref([]);
const coaTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const coa = ref({});
const deleteCoaDialog = ref(false);

const typeOptions = [
    { label: 'Semua Tipe', value: null },
    { label: 'Asset', value: 'asset' },
    { label: 'Liability', value: 'liability' },
    { label: 'Equity', value: 'equity' },
    { label: 'Revenue', value: 'revenue' },
    { label: 'Expense', value: 'expense' }
];

const getData = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/accounts', {
            params: {
                search: filters.value,
                type: typeFilter.value,
                active: true, // hanya tampilkan akun aktif
                page: pagination.value.page
            }
        });
        coaData.value = response?.data?.data || [];
        coaTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data COA', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const confirmDelete = (selected) => {
    coa.value = selected;
    deleteCoaDialog.value = true;
};

const deleteCoa = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.put(`/accounts/${id}`, { is_active: false });
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'COA berhasil dinonaktifkan!', life: 3000 });
            deleteCoaDialog.value = false;
            coa.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Gagal menonaktifkan COA', life: 3000 });
    } finally {
        deleting.value = false;
    }
};

watch(
    [pagination, filters, typeFilter],
    () => {
        getData();
    },
    { deep: true }
);

onMounted(() => {
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'coa_add' })" v-if="hasPermission('coa.add')" />
                </template>
            </Toolbar>
            <DataTable
                :value="coaData"
                :totalRecords="coaTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} akun"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Chart of Accounts</h4>
                        <div class="flex gap-2 items-center">
                            <Dropdown v-model="typeFilter" :options="typeOptions" optionLabel="label" optionValue="value" placeholder="Filter Tipe Akun" class="w-44" />
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search" />
                                </InputIcon>
                                <InputText v-model="filters" placeholder="Cari kode/nama..." />
                            </IconField>
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data COA tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data COA. Mohon tunggu...</div>
                </template>
                <Column field="code" header="Kode" sortable style="min-width: 8rem" />
                <Column field="name" header="Nama Akun" sortable style="min-width: 16rem" />
                <Column field="type" header="Tipe Akun" sortable style="min-width: 12rem" />
                <Column field="normal_balance" header="Saldo Normal" sortable style="min-width: 10rem" />
                <Column field="is_active" header="Status" sortable style="min-width: 8rem">
                    <template #body="slotProps">
                        <span :class="slotProps.data.is_active ? 'bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium' : 'bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium'">
                            {{ slotProps.data.is_active ? 'Aktif' : 'Nonaktif' }}
                        </span>
                    </template>
                </Column>
                <Column field="description" header="Deskripsi" style="min-width: 12rem" />
                <Column header="Action" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('coa.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'coa_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('coa.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog :visible="deleteCoaDialog" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="coa">
                        Apakah anda yakin ingin menonaktifkan COA <b>{{ coa.name }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteCoaDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Nonaktifkan'" icon="pi pi-check" @click="deleteCoa(coa.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
