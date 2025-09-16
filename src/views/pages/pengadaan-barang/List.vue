<script setup>
import { PengadaanService } from '@/service/PengadaanService';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';

const pagination = ref({ page: 0, rows: 10 });
const filters = ref('');
const sortField = ref('id');
const sortOrder = ref(1);
const dataList = ref([]);
const total = ref(0);
const loading = ref(false);
const processingId = ref(null);
const toast = useToast();

const getData = async () => {
    loading.value = true;
    try {
        const response = await PengadaanService.list({
            search: filters.value,
            page: pagination.value.page + 1,
            perPage: pagination.value.rows,
            sortBy: sortField.value,
            sortDesc: sortOrder.value === -1
        });
        dataList.value = response?.data?.data || response?.data || [];
        total.value = response?.data?.total ?? (Array.isArray(response?.data) ? response.data.length : 0);
    } catch (error) {
        console.error(error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data pengadaan', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const approve = async (row) => {
    if (!row || !row.id) return;
    processingId.value = row.id;
    try {
        const res = await PengadaanService.approve(row.id);
        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Pengadaan disetujui', life: 3000 });
        getData();
    } catch (err) {
        console.error(err);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal approve', life: 3000 });
    } finally {
        processingId.value = null;
    }
};

const reject = async (row) => {
    if (!row || !row.id) return;
    processingId.value = row.id;
    try {
        const res = await PengadaanService.reject(row.id);
        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Pengadaan ditolak', life: 3000 });
        getData();
    } catch (err) {
        console.error(err);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal reject', life: 3000 });
    } finally {
        processingId.value = null;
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

watch([pagination, filters], () => getData(), { deep: true });

onMounted(() => {
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <DataTable
                :value="dataList"
                :totalRecords="total"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                @page="onPageChange"
                @sort="onSort"
            >
                <template #header>
                    <div class="flex items-center justify-between">
                        <h4 class="m-0">Pengadaan Barang</h4>
                        <div class="flex items-center gap-2">
                            <InputText v-model="filters" placeholder="Search..." />
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center">Data tidak ditemukan.</div>
                </template>

                <Column field="id" header="No." style="width: 4rem">
                    <template #body="slotProps">
                        <span>{{ slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="no_pengadaan" header="No Pengadaan" sortable />
                <Column field="tanggal" header="Tanggal" sortable />
                <Column field="keterangan" header="Keterangan" />
                <Column field="jumlah" header="Jumlah" />
                <Column header="Status" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status || '-'" class="text-sm" />
                    </template>
                </Column>
                <Column header="Action" style="min-width: 12rem">
                    <template #body="slotProps">
                        <Button label="Approve" icon="pi pi-check" class="mr-2" :loading="processingId === slotProps.data.id" @click="approve(slotProps.data)" />
                        <Button label="Reject" icon="pi pi-times" severity="danger" :loading="processingId === slotProps.data.id" @click="reject(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>
