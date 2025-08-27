<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const detailDialog = ref(false);
const selectedJurnal = ref(null);

const showDetail = (row) => {
    apiClient.get(`/journal-entries/${row.id}`).then(response => {
        selectedJurnal.value = response.data;
        detailDialog.value = true;
    });
};

const periodeOptions = [
    { label: 'Semua', value: null },
    { label: 'Januari 2025', value: '2025-01' },
    { label: 'Februari 2025', value: '2025-02' },
    { label: 'Maret 2025', value: '2025-03' },
    { label: 'April 2025', value: '2025-04' },
    { label: 'Mei 2025', value: '2025-05' },
    { label: 'Juni 2025', value: '2025-06' },
    { label: 'Juli 2025', value: '2025-07' },
    { label: 'Agustus 2025', value: '2025-08' },
    { label: 'September 2025', value: '2025-09' },
    { label: 'Oktober 2025', value: '2025-10' },
    { label: 'November 2025', value: '2025-11' },
    { label: 'Desember 2025', value: '2025-12' }
];

const exportExcel = async () => {
    try {
    const response = await apiClient.get('/journal-entries/export', {
            params: {
                format: 'excel',
                search: filters.value,
                periode: periodeFilter.value
            },
            responseType: 'blob'
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'jurnal_umum.xlsx');
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        toast.add({ severity: 'danger', summary: 'Error', detail: 'Export Excel gagal', life: 3000 });
    }
};

const exportPDF = async () => {
    try {
    const response = await apiClient.get('/journal-entries/export', {
            params: {
                format: 'pdf',
                search: filters.value,
                periode: periodeFilter.value
            },
            responseType: 'blob'
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'jurnal_umum.pdf');
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        toast.add({ severity: 'danger', summary: 'Error', detail: 'Export PDF gagal', life: 3000 });
    }
};

const pagination = ref({
    page: 0,
    rows: 10
});
const filters = ref('');
const periodeFilter = ref(null);
const sortField = ref('id');
const sortOrder = ref(1);
const jurnalData = ref(null);
const jurnalTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const jurnal = ref({});
const deleteJurnalDialog = ref(false);

const getData = async () => {
    loading.value = true;
    try {
    const response = await apiClient.get('/journal-entries', {
            params: {
                search: filters.value,
                periode: periodeFilter.value,
                page: pagination.value.page + 1,
                perPage: pagination.value.rows,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        jurnalData.value = response?.data.data;
        jurnalTotal.value = response?.data.total;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
};

const deleteJurnal = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/journal-entries/${id}`);
        if (response.status === 200 || response.status === 204) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Jurnal Berhasil Dihapus!', life: 3000 });
            deleteJurnalDialog.value = false;
            jurnal.value = {};
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'danger', summary: 'Error', detail: error?.response?.data?.message || error, life: 3000 });
    } finally {
        deleting.value = false;
    }
};

const postJurnal = async (id) => {
    try {
        const response = await apiClient.post(`/journal-entries/${id}/post`);
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Sukses', detail: 'Jurnal berhasil diposting!', life: 3000 });
            // Tutup modal detail setelah berhasil post
            detailDialog.value = false;
            selectedJurnal.value = null;
            // Refresh data untuk update status
            getData();
        }
    } catch (error) {
        toast.add({ severity: 'danger', summary: 'Error', detail: error?.response?.data?.message || error, life: 3000 });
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
    jurnal.value = selected;
    deleteJurnalDialog.value = true;
};

// Watch for changes in filters and pagination
watch(
    [pagination, filters, periodeFilter],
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
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'jurnal-umum-add' })" v-if="hasPermission('jurnal-umum.add')" />
                    <!-- <Button label="Hapus" icon="pi pi-trash" severity="danger" /> -->
                </template>
            </Toolbar>
            <DataTable
                ref="dt"
                :value="jurnalData"
                :totalRecords="jurnalTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} accounts"
                @page="onPageChange"
                @sort="onSort"
                @update:rows="pagination.rows = event"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Jurnal Umum</h4>
                        <div class="flex gap-2 items-center">
                            <Dropdown v-model="periodeFilter" :options="periodeOptions" optionLabel="label" optionValue="value" placeholder="Filter Periode" class="w-44" />
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search" />
                                </InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
                            </IconField>
                            <Button label="Export Excel" icon="pi pi-file-excel" severity="success" @click="exportExcel" />
                            <Button label="Export PDF" icon="pi pi-file-pdf" severity="danger" @click="exportPDF" />
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data Jurnal tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Jurnal. Mohon tunggu...</div>
                </template>
                <Column field="id" sortable header="No." style="width: 3rem">
                    <template #body="slotProps">
                        <span>{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="entry_no" header="Kode" sortable style="min-width: 8rem"></Column>
                <Column field="reference" header="Nama Jurnal" sortable style="min-width: 14rem"></Column>
                <Column field="entry_date" header="Tanggal" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_date ? new Date(slotProps.data.entry_date).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>
                <Column field="description" header="Deskripsi" style="min-width: 16rem">
                    <template #body="slotProps">
                        {{ slotProps.data.description || '-' }}
                    </template>
                </Column>
                <Column field="status" header="Status" sortable style="min-width: 8rem">
                    <template #body="slotProps">
                        <span :class="slotProps.data.status === 'posted' ? 'text-green-600' : slotProps.data.status === 'void' ? 'text-red-600' : 'text-yellow-600'">
                            {{ slotProps.data.status === 'posted' ? 'Aktif' : slotProps.data.status === 'void' ? 'Batal' : 'Draft' }}
                        </span>
                    </template>
                </Column>
                <Column header="Action" style="min-width: 14rem">
                    <template #body="slotProps">
                        <Button icon="pi pi-eye" rounded severity="info" class="mr-2" @click="showDetail(slotProps.data)" />
                        <!-- Tombol edit hanya tampil jika status bukan 'posted' -->
                        <Button
                            v-if="hasPermission('jurnal-umum.edit') && slotProps.data.status !== 'posted'"
                            icon="pi pi-pencil"
                            outlined
                            rounded
                            severity="success"
                            class="mr-2"
                            @click="router.push({ name: 'jurnal-umum-edit', params: { id: slotProps.data.id } })"
                        />
                        <!-- Tombol delete hanya tampil jika status bukan 'posted' -->
                        <Button 
                            v-if="hasPermission('jurnal-umum.delete') && slotProps.data.status !== 'posted'" 
                            icon="pi pi-trash" 
                            outlined 
                            rounded 
                            severity="danger" 
                            class="mr-2" 
                            @click="confirmDelete(slotProps.data)" 
                        />
                    </template>
                </Column>
                <Dialog v-model:visible="detailDialog" :style="{ width: '600px' }" header="Detail Transaksi Jurnal" :modal="true">
                    <div v-if="selectedJurnal">
                        <div class="mb-2"><b>Kode:</b> {{ selectedJurnal.entry_no }}</div>
                        <div class="mb-2"><b>Tanggal:</b> {{ selectedJurnal.entry_date ? new Date(selectedJurnal.entry_date).toLocaleDateString('id-ID') : '-' }}</div>
                        <div class="mb-2">
                            <b>Status:</b> <span :class="selectedJurnal.status === 'posted' ? 'text-green-600' : selectedJurnal.status === 'void' ? 'text-red-600' : 'text-yellow-600'">{{ selectedJurnal.status === 'posted' ? 'Aktif' : selectedJurnal.status === 'void' ? 'Batal' : 'Draft' }}</span>
                        </div>
                        <div class="mb-2"><b>Deskripsi:</b> {{ selectedJurnal.description || '-' }}</div>
                        <DataTable :value="selectedJurnal.lines || []" class="mt-4">
                            <Column field="account" header="Akun">
                                <template #body="slotProps">
                                    {{ slotProps.data.account?.name || '-' }}
                                </template>
                            </Column>
                            <Column field="debit" header="Debit">
                                <template #body="slotProps">
                                    {{ slotProps.data.debit }}
                                </template>
                            </Column>
                            <Column field="credit" header="Kredit">
                                <template #body="slotProps">
                                    {{ slotProps.data.credit }}
                                </template>
                            </Column>
                        </DataTable>
                        <div class="mt-4 flex justify-end">
                            <Button v-if="selectedJurnal.status === 'draft' && hasPermission('jurnal-umum.post')" label="Post" icon="pi pi-check" severity="info" @click="postJurnal(selectedJurnal.id)" />
                        </div>
                    </div>
                </Dialog>
            </DataTable>
            <Dialog :visible="deleteJurnalDialog" :style="{ width: '450px' }" header="Confirm" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl" />
                    <span v-if="jurnal">
                        Apakah anda yakin ingin menghapus Jurnal <b>{{ jurnal.nama }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteJurnalDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Saya yakin'" icon="pi pi-check" @click="deleteJurnal(jurnal.id)" :disabled="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>