<script setup>
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import { PengadaanService } from '@/service/PengadaanService';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const pagination = ref({ page: 0, rows: 10 });
const filters = ref('');
const sortField = ref('created_at');
const sortOrder = ref(-1);
const dataList = ref([]);
const total = ref(0);
const loading = ref(false);
const toast = useToast();

// ===================================================================
// LOKASI: Di bagian <script setup> setelah deklarasi ref variables
// GANTI semua method berikut (dari baris ~40 hingga akhir script)
// ===================================================================

const getData = async () => {
    loading.value = true;
    try {
        const response = await PengadaanService.list({
            search: filters.value,
            page: pagination.value.page + 1,
            perPage: pagination.value.rows,
            sortField: sortField.value,
            sortOrder: sortOrder.value
        });

        const newData = response?.data?.data || response?.data || [];
        dataList.value = Array.isArray(newData) ? newData : [];
        total.value = response?.data?.total ?? (Array.isArray(response?.data) ? response.data.length : 0);

        console.log('Data loaded:', dataList.value.length, 'items');
    } catch (error) {
        console.error('Error loading data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data pengadaan barang',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const viewDetail = (row) => {
    if (!row || !row.id) return;
    router.push({ name: 'pengadaan-barang_detail', params: { id: row.id } });
};

const onPageChange = (event) => {
    pagination.value.page = event.page;
    pagination.value.rows = event.rows;
    getData();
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
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return d.toLocaleDateString('id-ID', options);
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
                console.error('Error in function key:', e);
            }
        } else if (typeof k === 'string') {
            const v = resolvePath(row, k);
            if (v !== null && v !== undefined && v !== '') return v;
        }
    }
    return '-';
};

const getStatus = (row) => {
    // Prioritas 1: Gunakan status dari API
    if (row.status) {
        const s = String(row.status).toLowerCase();
        if (s.includes('validat') || s === 'validated') return 'validated';
        if (s.includes('pending')) return 'pending';
    }

    // Prioritas 2: Gunakan is_validated flag
    if (row.is_validated !== undefined) {
        return row.is_validated ? 'validated' : 'pending';
    }

    // Default: pending
    return 'pending';
};

const getSeverity = (status) => {
    const s = String(status || '').toLowerCase();

    // Hanya 2 severity: success atau secondary
    if (s.includes('validat') || s === 'validated') return 'success';
    return 'secondary';
};

const getStatusName = (status) => {
    const s = String(status || '').toLowerCase();

    // Hanya 2 label
    if (s.includes('validat') || s === 'validated') return 'Tervalidasi';
    return 'Belum Divalidasi';
};

const getTagProps = (row) => {
    const status = getStatus(row);
    const statusName = getStatusName(status);
    return {
        value: statusName.toUpperCase(),
        severity: getSeverity(status)
    };
};

// Optional: Tampilkan progress validasi
const getValidationProgress = (row) => {
    if (row.validation_progress) {
        const { validated, total, percentage } = row.validation_progress;
        return `${validated}/${total} item (${percentage}%)`;
    }
    return null;
};

// Watch untuk auto-refresh saat filter atau pagination berubah
watch(
    [pagination, filters],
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
                class="p-datatable-sm"
            >
                <template #header>
                    <div class="flex items-center justify-between">
                        <h4 class="m-0 font-bold text-xl">Pengadaan Barang</h4>
                        <div class="flex items-center gap-3">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari pengadaan..." class="w-64" />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-6">
                        <i class="pi pi-inbox text-4xl text-gray-400 mb-3"></i>
                        <p class="text-gray-500">Data pengadaan barang tidak ditemukan.</p>
                    </div>
                </template>

                <template #loading>
                    <div class="text-center py-6">
                        <i class="pi pi-spin pi-spinner text-4xl text-primary mb-3"></i>
                        <p class="text-gray-500">Memuat data...</p>
                    </div>
                </template>

                <Column header="No." style="width: 4rem" frozen>
                    <template #body="slotProps">
                        <span class="font-medium">{{ pagination.page * pagination.rows + slotProps.index + 1 }}</span>
                    </template>
                </Column>

                <Column field="tanggal" header="Tanggal" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <span>{{ formatDate(slotProps.data.tanggal) }}</span>
                    </template>
                </Column>

                <Column field="nomor_pengadaan" header="Nomor Pengadaan" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span class="font-medium text-primary">
                            {{ getValue(slotProps.data, ['nomor_pengadaan', 'no_pengadaan', 'nomor', 'document_no', 'no']) }}
                        </span>
                    </template>
                </Column>

                <Column field="pemohon" header="Pemohon" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['pemohon', 'requester', 'applicant', 'user', 'user.name']) }}</span>
                    </template>
                </Column>

                <Column field="departemen" header="Departemen" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['departemen_nama', 'departemen', 'department', 'dept', 'department.name']) }}</span>
                    </template>
                </Column>

                <Column header="Status" style="min-width: 12rem">
                    <template #body="slotProps">
                        <div class="flex flex-col gap-2">
                            <Tag v-bind="getTagProps(slotProps.data)" class="text-xs font-semibold px-3" />
                            <small v-if="getValidationProgress(slotProps.data)" class="text-gray-500 dark:text-gray-400 text-xs">
                                {{ getValidationProgress(slotProps.data) }}
                            </small>
                        </div>
                    </template>
                </Column>

                <Column header="Tujuan Utama" style="min-width: 15rem">
                    <template #body="slotProps">
                        <span class="text-sm">
                            {{ getValue(slotProps.data, ['tujuan_pengadaan_name', 'tujuan', 'purpose', 'tujuan_penggantian', 'tujuan.name']) }}
                        </span>
                    </template>
                </Column>

                <Column header="Sifat Pengadaan" style="min-width: 10rem">
                    <template #body="slotProps">
                        <span class="text-sm">
                            {{ getValue(slotProps.data, ['sifat_pengadaan_name', 'sifat_pengadaan', 'sifat']) }}
                        </span>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 5rem" frozen alignFrozen="right">
                    <template #body="slotProps">
                        <div class="flex gap-2 justify-center">
                            <Button icon="pi pi-eye" outlined rounded severity="info" size="small" title="Lihat Detail & Validasi" @click="viewDetail(slotProps.data)" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<style scoped>
:deep(.p-datatable .p-datatable-thead > tr > th) {
    background-color: #f8f9fa;
    font-weight: 600;
}

:deep(.p-datatable .p-datatable-tbody > tr:hover) {
    background-color: #f8f9fa;
}

:deep(.p-button.p-button-sm) {
    font-size: 0.875rem;
    padding: 0.5rem 0.75rem;
}
</style>
