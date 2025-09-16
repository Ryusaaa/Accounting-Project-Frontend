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
        // debug: print sample item keys to help map fields
        if (Array.isArray(dataList.value) && dataList.value.length > 0) {
            console.log('Pengadaan sample item keys:', Object.keys(dataList.value[0]), dataList.value[0]);
        }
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

const approveConfirm = (row) => {
    if (!row || !row.id) return;
    const ok = window.confirm(`Setujui pengadaan nomor: ${row.nomor_pengadaan || row.no_pengadaan || row.nomor || row.no || row.id}?`);
    if (ok) approve(row);
};

const rejectConfirm = (row) => {
    if (!row || !row.id) return;
    const ok = window.confirm(`Tolak pengadaan nomor: ${row.nomor_pengadaan || row.no_pengadaan || row.nomor || row.no || row.id}?`);
    if (ok) reject(row);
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

const formatDate = (val) => {
    if (!val) return '-';
    try {
        const d = new Date(val);
        return d.toLocaleDateString();
    } catch (e) {
        return val;
    }
};

const resolvePath = (obj, path) => {
    if (!obj || !path) return undefined;
    const parts = path.split('.');
    let cur = obj;
    for (const p of parts) {
        if (cur == null) return undefined;
        cur = cur[p];
    }
    return cur;
};

const getValue = (row, keys) => {
    if (!row) return '-';
    for (const k of keys) {
        if (typeof k === 'function') {
            try {
                const v = k(row);
                if (v !== null && v !== undefined && v !== '') return v;
            } catch (e) {
                // ignore
            }
        } else if (typeof k === 'string') {
            const v = resolvePath(row, k);
            if (v !== null && v !== undefined && v !== '') return v;
        }
    }
    return '-';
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

                <Column header="No." style="width: 4rem">
                    <template #body="slotProps">
                        <span>{{ pagination.page * pagination.rows + slotProps.index + 1 }}</span>
                    </template>
                </Column>
                <Column field="tanggal" header="Tanggal" sortable>
                    <template #body="slotProps">
                        <span>{{ formatDate(slotProps.data.tanggal) }}</span>
                    </template>
                </Column>
                <Column header="Nomor Pengadaan" sortable>
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['nomor_pengadaan', 'no_pengadaan', 'nomor', 'document_no', 'no']) }}</span>
                    </template>
                </Column>
                <Column header="Pemohon">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['pemohon', 'requester', 'applicant', 'user', 'user.name']) }}</span>
                    </template>
                </Column>
                <Column header="Departemen">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['departemen_nama', 'departemen', 'department', 'dept', 'department.name']) }}</span>
                    </template>
                </Column>
                <Column header="Status" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status || '-'" class="text-sm" />
                    </template>
                </Column>
                <Column header="Tujuan Utama Penggantian">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['tujuan_pengadaan_name', 'tujuan', 'purpose', 'tujuan_penggantian', 'tujuan.name']) }}</span>
                    </template>
                </Column>
                <Column header="Sifat Pengadaan">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['sifat_pengadaan_name', 'sifat_pengadaan', 'sifat', 'sifat_pengadaan_name']) }}</span>
                    </template>
                </Column>
                <Column header="Action" style="min-width: 10rem; text-align: center">
                    <template #body="slotProps">
                        <Button icon="pi pi-check" class="p-button-rounded p-button-sm mr-2" :class="{ 'p-button-success': true }" :loading="processingId === slotProps.data.id" :title="'Approve'" @click="approveConfirm(slotProps.data)" />
                        <Button icon="pi pi-times" class="p-button-rounded p-button-sm" severity="danger" :loading="processingId === slotProps.data.id" :title="'Reject'" @click="rejectConfirm(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>
