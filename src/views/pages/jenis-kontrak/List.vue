<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const kontrakTypeData = ref([]);
const kontrakTypeTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const kontrakType = ref({});
const deleteDialog = ref(false);

const sortField = ref('nama');
const sortOrder = ref(1);

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            page: pagination.value.page,
            per_page: pagination.value.rows
        };
        const response = await apiClient.get('/jenis-kontrak', { params });
        if (Array.isArray(response?.data)) {
            kontrakTypeData.value = response.data;
            kontrakTypeTotal.value = response.data.length;
        } else {
            kontrakTypeData.value = response?.data?.data || [];
            kontrakTypeTotal.value = response?.data?.total || 0;
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data Jenis Kontrak', life: 3000 });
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
    kontrakType.value = selected;
    deleteDialog.value = true;
};

const deleteKontrakType = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/jenis-kontrak/${id}`);
        if (response.status === 204) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Jenis Kontrak berhasil dihapus!', life: 3000 });
            deleteDialog.value = false;
            kontrakType.value = {};
            getData();
        }
    } catch (error) {
        const errorMessage = error.response?.data?.message || 'Gagal menghapus Jenis Kontrak';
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
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'jenis-kontrak_add' })" v-if="hasPermission('jenis-kontrak.add')" />
                </template>
            </Toolbar>
            <DataTable
                :value="kontrakTypeData"
                :totalRecords="kontrakTypeTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} jenis kontrak"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Jenis Kontrak</h4>
                        <div class="flex gap-2 items-center">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari jenis kontrak..." />
                            </IconField>
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data jenis kontrak tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Jenis Kontrak. Mohon tunggu...</div>
                </template>
                <Column header="No." style="min-width: 4rem">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>
                <Column field="nama" header="Nama Jenis Kontrak" sortable style="min-width: 16rem" />
                <Column header="Aksi" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Button v-if="hasPermission('jenis-kontrak.edit')" icon="pi pi-pencil" outlined rounded severity="success" class="mr-2" @click="router.push({ name: 'jenis-kontrak_edit', params: { id: slotProps.data.id } })" />
                        <Button v-if="hasPermission('jenis-kontrak.delete')" icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
            <Dialog v-model:visible="deleteDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="kontrakType">
                        Apakah anda yakin ingin menghapus jenis kontrak <b>{{ kontrakType.nama }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Hapus'" icon="pi pi-check" @click="deleteKontrakType(kontrakType.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
