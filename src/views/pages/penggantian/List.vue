<script setup>
import { PenggantianService } from '@/service/PenggantianService';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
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

const getData = async () => {
    loading.value = true;
    try {
        const response = await PenggantianService.list({
            search: filters.value,
            page: pagination.value.page + 1,
            perPage: pagination.value.rows,
            sortField: sortField.value,
            sortOrder: sortOrder.value
        });

        console.log('API Response:', response?.data);

        // Handle response structure dengan benar
        if (response?.data?.status === 200) {
            const newData = response.data.data || [];
            dataList.value = Array.isArray(newData) ? newData : [];
            total.value = response.data.total || 0;
        } else {
            // Fallback jika struktur berbeda
            const newData = response?.data?.data || response?.data || [];
            dataList.value = Array.isArray(newData) ? newData : [];
            total.value = response?.data?.total ?? (Array.isArray(response?.data) ? response.data.length : 0);
        }

        console.log('Data loaded:', dataList.value.length, 'items, Total:', total.value);
    } catch (error) {
        console.error('Error loading data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data penggantian',
            life: 3000
        });
        dataList.value = [];
        total.value = 0;
    } finally {
        loading.value = false;
    }
};

const viewDetail = (row) => {
    if (!row || !row.id) return;
    router.push(`/penggantian/${row.id}`);
};

const onPageChange = (event) => {
    pagination.value.page = event.page;
    pagination.value.rows = event.rows;
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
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
    if (row.status) {
        const s = String(row.status).toLowerCase();
        if (s.includes('validat') || s === 'validated' || s === 'approve') return 'validated';
        if (s.includes('pending')) return 'pending';
    }

    if (row.is_validated !== undefined) {
        return row.is_validated ? 'validated' : 'pending';
    }

    return 'pending';
};

const getSeverity = (status) => {
    const s = String(status || '').toLowerCase();
    if (s.includes('validat') || s === 'validated' || s === 'approve') return 'success';
    return 'secondary';
};

const getStatusName = (status) => {
    const s = String(status || '').toLowerCase();
    if (s.includes('validat') || s === 'validated' || s === 'approve') return 'Tervalidasi';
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

const getTujuanUtama = (row) => {
    if (!row) return '-';
    
    const tujuanName = getValue(row, ['tujuan_pengadaan_name', 'tujuan.name']);
    if (tujuanName && tujuanName !== '-') {
        return tujuanName;
    }
    
    if (row.tujuan_pengadaan_id === 0 || row.tujuan_pengadaan_id === '0' || row.tujuan_pengadaan_id === null) {
        const customTujuan = getValue(row, ['tujuan_pengadaan', 'tujuan', 'purpose']);
        if (customTujuan && customTujuan !== '-') {
            return `Lain-lain: ${customTujuan}`;
        }
        return 'Lain-lain';
    }
    
    const customTujuan = getValue(row, ['tujuan_pengadaan', 'tujuan', 'purpose']);
    if (customTujuan && customTujuan !== '-') {
        return `Lain-lain: ${customTujuan}`;
    }
    
    return '-';
};

watch(
    [pagination, filters, sortField, sortOrder],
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
                :rows="pagination.rows"
                :first="pagination.page * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                @page="onPageChange"
                @sort="onSort"
                class="p-datatable-sm"
            >
                <template #header>
                    <div class="flex items-center justify-between">
                        <h4 class="m-0 font-bold text-xl">Penggantian</h4>
                        <div class="flex items-center gap-3">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari penggantian..." class="w-64" />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-6">
                        <i class="pi pi-inbox text-4xl text-gray-400 mb-3"></i>
                        <p class="text-gray-500">Data penggantian tidak ditemukan.</p>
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

                <Column field="nomor_penggantian" header="Nomor Penggantian" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span class="font-medium text-primary">
                            {{ getValue(slotProps.data, ['nomor_penggantian', 'no_penggantian', 'nomor', 'document_no', 'no']) }}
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
                        <Tag v-bind="getTagProps(slotProps.data)" class="text-xs font-semibold px-3" />
                    </template>
                </Column>

                <Column header="Tujuan Utama" style="min-width: 15rem">
                    <template #body="slotProps">
                        <span class="text-sm">
                            {{ getTujuanUtama(slotProps.data) }}
                        </span>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 5rem" frozen alignFrozen="right">
                    <template #body="slotProps">
                        <div class="flex gap-2 justify-center">
                            <Button 
                                icon="pi pi-eye" 
                                outlined 
                                rounded 
                                severity="info" 
                                size="small" 
                                title="Lihat Detail & Validasi" 
                                @click="viewDetail(slotProps.data)"
                            />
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