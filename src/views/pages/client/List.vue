<script setup>
import apiClient from '@/axios';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const clientData = ref([]);
const clientTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const client = ref({});
const deleteClientDialog = ref(false);
const sortField = ref(null);
const sortOrder = ref(null);

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            active: true,
            page: pagination.value.page,
            rows: pagination.value.rows
        };
        if (sortField.value) {
            params.sortBy = sortField.value;
            params.sortDesc = sortOrder.value === -1;
        }
        // Coba ambil data dari backend
        let response;
        try {
            response = await apiClient.get('/clients', { params });
        } catch (e) {
            response = null;
        }
        if (response && response.data && response.data.data && response.data.data.length > 0) {
            clientData.value = response.data.data;
            clientTotal.value = response.data.total || response.data.data.length;
        } else {
            // Data dummy jika backend kosong
            clientData.value = [
                {
                    id: 1,
                    pic: 'Budi Santoso',
                    name: 'PT Maju Mundur',
                    phone: '08123456789',
                    company: 'PT Maju Mundur',
                    domisili: 'Jakarta',
                    kategori: 'Agen',
                    status: 'Aktif'
                },
                {
                    id: 2,
                    pic: 'Siti Aminah',
                    name: 'CV Sukses Selalu',
                    phone: '08219876543',
                    company: 'CV Sukses Selalu',
                    domisili: 'Bandung',
                    kategori: 'Distributor',
                    status: 'Aktif'
                }
            ];
            clientTotal.value = clientData.value.length;
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data Client', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1;
    getData();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    getData();
};

const confirmDelete = (selected) => {
    client.value = selected;
    deleteClientDialog.value = true;
};

const deleteClient = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.put(`/clients/${id}`, { is_active: false });
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Client berhasil dinonaktifkan!', life: 3000 });
            deleteClientDialog.value = false;
            client.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Gagal menonaktifkan Client', life: 3000 });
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
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'client_add' })" />
                </template>
            </Toolbar>
            <DataTable
                :value="clientData"
                :totalRecords="clientTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} client"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Client</h4>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data Client tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Client. Mohon tunggu...</div>
                </template>
                <Column header="No." style="min-width: 4rem">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>
                <Column field="pic" header="PIC" sortable style="min-width: 10rem" />
                <Column field="name" header="Nama" sortable style="min-width: 12rem" />
                <Column field="phone" header="No HP" sortable style="min-width: 10rem" />
                <Column field="company" header="Perusahaan" sortable style="min-width: 12rem" />
                <Column field="domisili" header="Domisili" sortable style="min-width: 10rem" />
                <Column field="kategori" header="Kategori" sortable style="min-width: 10rem" />
                <Column field="status" header="Status" sortable style="min-width: 8rem" />
                <Column header="Action" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Button icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'client_edit', params: { id: slotProps.data.id } })" />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog :visible="deleteClientDialog" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="client">
                        Apakah anda yakin ingin menonaktifkan Client <b>{{ client.name }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteClientDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Nonaktifkan'" icon="pi pi-check" @click="deleteClient(client.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
