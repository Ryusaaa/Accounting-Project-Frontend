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

// Sorting variables
const sortField = ref(null);
const sortOrder = ref(null);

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
        const params = {
            search: filters.value,
            type: typeFilter.value,
            active: true, // hanya tampilkan akun aktif
            page: pagination.value.page,
            rows: pagination.value.rows
        };

        // Tambahkan parameter sorting jika ada
        if (sortField.value) {
            params.sortBy = sortField.value;
            params.sortDesc = sortOrder.value === -1;
        }

        const response = await apiClient.get('/accounts', { params });
        coaData.value = response?.data?.data || [];
        coaTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data COA', life: 3000 });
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

// Watch untuk filter dan type (tanpa pagination karena sudah dihandle oleh onPage)
watch(
    [filters, typeFilter],
    () => {
        pagination.value.page = 1; // Reset ke halaman pertama saat filter berubah
        getData();
    }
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
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} akun"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar COA</h4>
                        <div class="flex gap-2 items-center">
                            <Dropdown 
                                v-model="typeFilter" 
                                :options="typeOptions" 
                                optionLabel="label" 
                                optionValue="value" 
                                placeholder="Filter Tipe" 
                                class="w-48"
                            />
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search" />
                                </InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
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
                <Column header="No." style="min-width: 4rem">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + ((pagination.page - 1) * pagination.rows) }}
                    </template>
                </Column>
                <Column field="parent_name" header="Parent" sortable style="min-width: 10rem" />
                <Column field="code" header="Kode" sortable style="min-width: 8rem" />
                <Column field="name" header="Nama" sortable style="min-width: 16rem" />
                <Column field="saldo" header="Saldo" sortable style="min-width: 8rem">
                    <template #body="slotProps">
                        {{ slotProps.data.saldo?.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0,00' }}
                    </template>
                </Column>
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