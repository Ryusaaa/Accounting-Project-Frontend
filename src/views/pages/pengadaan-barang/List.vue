<script setup>
import { PengadaanService } from '@/service/PengadaanService';
import Dialog from 'primevue/dialog';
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
const processingId = ref(null);
const toast = useToast();

// Dialog state
const showConfirmDialog = ref(false);
const itemToConfirm = ref(null);
const actionToConfirm = ref('');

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
        
        // Status sudah dari database, tidak perlu localStorage lagi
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

const getStatusName = (action) => {
    const statusMap = {
        approve: 'Disetujui',
        reject: 'Ditolak',
        postpone: 'Ditunda',
        transfer: 'Ditransfer',
        pending: 'Menunggu'
    };
    return statusMap[action] || action;
};

const handleAction = async (row, action) => {
    if (!row || !row.id) {
        toast.add({ 
            severity: 'warn', 
            summary: 'Peringatan', 
            detail: 'Data tidak valid', 
            life: 3000 
        });
        return;
    }

    processingId.value = row.id;

    try {
        let response;
        const payload = { user_id: 28 };

        console.log(`Processing ${action} for pengadaan ID:`, row.id);

        switch (action) {
            case 'approve':
                response = await PengadaanService.approve(row.id, payload);
                break;
            case 'reject':
                response = await PengadaanService.reject(row.id, payload);
                break;
            case 'postpone':
                response = await PengadaanService.postpone(row.id, payload);
                break;
            case 'transfer':
                response = await PengadaanService.transfer(row.id, payload);
                break;
            default:
                throw new Error('Invalid action');
        }

        if (response?.data?.status === 200 || response?.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: `Pengadaan berhasil ${getStatusName(action).toLowerCase()}`,
                life: 3000
            });

            // Refresh data dari server untuk mendapatkan status terbaru
            setTimeout(() => getData(), 1000);
        } else {
            throw new Error('Unexpected response');
        }
    } catch (err) {
        console.error(`${action} error:`, err);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: err.response?.data?.message || `Gagal ${getStatusName(action).toLowerCase()} pengadaan`,
            life: 3000
        });
    } finally {
        processingId.value = null;
    }
};

const viewDetail = (row) => {
    if (!row || !row.id) return;
    router.push({ name: 'pengadaan-barang_detail', params: { id: row.id } });
};

const confirmAction = (row, action) => {
    if (!row || !row.id) return;
    itemToConfirm.value = row;
    actionToConfirm.value = action;
    showConfirmDialog.value = true;
};

const onConfirmAction = () => {
    if (itemToConfirm.value && actionToConfirm.value) {
        handleAction(itemToConfirm.value, actionToConfirm.value);
    }
    closeConfirmDialog();
};

const closeConfirmDialog = () => {
    showConfirmDialog.value = false;
    itemToConfirm.value = null;
    actionToConfirm.value = null;
};

const canProcessRow = (row) => {
    // Cek dari database apakah sudah divalidasi
    if (row.is_validated === true || row.is_validated === 1) {
        return false;
    }
    
    const status = getStatus(row);
    const statusLower = String(status || '').toLowerCase();
    
    // Hanya bisa diproses jika status pending atau kosong
    return statusLower === 'pending' || statusLower === 'menunggu' || !status || status === '-';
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
    const raw = getValue(row, ['status', 'status_name', 'status_label', 'approval_status', 'status_label_name']);
    if (!raw || raw === '-') return 'pending';
    const trimmed = String(raw).trim();
    return trimmed === '' ? 'pending' : trimmed;
};

const getSeverity = (status) => {
    const s = String(status || '').toLowerCase();

    if (s.includes('pending') || s.includes('menunggu')) return 'secondary';
    if (s.includes('approve') || s.includes('disetujui') || s.includes('setujui')) return 'success';
    if (s.includes('reject') || s.includes('ditolak') || s.includes('tolak')) return 'danger';
    if (s.includes('tunda') || s.includes('postpone')) return 'warn';
    if (s.includes('transfer')) return 'info';

    return 'secondary';
};

const getTagProps = (row) => {
    const status = getStatus(row);
    const statusName = getStatusName(status);
    return { 
        value: statusName.toUpperCase(), 
        severity: getSeverity(status) 
    };
};

const getDialogIconClass = (action) => {
    switch(action) {
        case 'approve':
            return 'pi pi-check-circle text-4xl text-green-500';
        case 'reject':
            return 'pi pi-times-circle text-4xl text-red-500';
        case 'postpone':
            return 'pi pi-clock text-4xl text-yellow-500';
        case 'transfer':
            return 'pi pi-send text-4xl text-blue-500';
        default:
            return 'pi pi-exclamation-triangle text-4xl text-orange-500';
    }
};

// Watch untuk auto-refresh saat filter atau pagination berubah
watch([pagination, filters], () => {
    getData();
}, { deep: true });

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
                        <div class="flex items-center gap-2">
                            <span class="p-input-icon-left">
                                <i class="pi pi-search" />
                                <InputText 
                                    v-model="filters" 
                                    placeholder="Cari pengadaan..." 
                                    class="w-full md:w-72"
                                />
                            </span>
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

                <Column header="Status" style="min-width: 10rem">
                    <template #body="slotProps">
                        <Tag v-bind="getTagProps(slotProps.data)" class="text-xs font-semibold px-3" />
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

                <Column header="Aksi" style="min-width: 14rem" frozen alignFrozen="right">
                    <template #body="slotProps">
                        <div class="flex gap-2 items-start flex-wrap">
                            <!-- Detail Button -->
                            <Button 
                                icon="pi pi-eye" 
                                outlined 
                                rounded 
                                severity="info" 
                                size="small" 
                                title="Lihat Detail" 
                                @click="viewDetail(slotProps.data)"
                                class="flex-shrink-0"
                            />

                            <!-- Action Buttons - hanya tampil jika bisa diproses -->
                            <div class="flex flex-col gap-2" v-if="canProcessRow(slotProps.data)">
                                <Button 
                                    label="Setujui" 
                                    icon="pi pi-check"
                                    severity="success" 
                                    size="small" 
                                    :loading="processingId === slotProps.data.id" 
                                    @click="confirmAction(slotProps.data, 'approve')"
                                    class="w-full"
                                />
                                <Button 
                                    label="Tolak" 
                                    icon="pi pi-times"
                                    severity="danger" 
                                    size="small" 
                                    :loading="processingId === slotProps.data.id" 
                                    @click="confirmAction(slotProps.data, 'reject')"
                                    class="w-full"
                                />
                                <Button 
                                    label="Tunda" 
                                    icon="pi pi-clock"
                                    severity="warn" 
                                    size="small" 
                                    :loading="processingId === slotProps.data.id" 
                                    @click="confirmAction(slotProps.data, 'postpone')"
                                    class="w-full btn-postpone"
                                />
                                <Button 
                                    label="Transfer" 
                                    icon="pi pi-send"
                                    severity="info" 
                                    size="small" 
                                    :loading="processingId === slotProps.data.id" 
                                    @click="confirmAction(slotProps.data, 'transfer')"
                                    class="w-full"
                                />
                            </div>

                            <!-- Status indicator jika sudah divalidasi -->
                            <div v-else class="text-xs text-gray-500 italic">
                                Sudah diproses
                            </div>
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Confirmation Dialog -->
        <Dialog 
            v-model:visible="showConfirmDialog" 
            :style="{ width: '450px' }" 
            header="Konfirmasi Tindakan" 
            :modal="true" 
            :closable="true"
            :draggable="false"
        >
            <div class="flex items-center gap-4" v-if="itemToConfirm">
                <i :class="getDialogIconClass(actionToConfirm)" />
                <div class="flex-1">
                    <p class="mb-2">
                        Apakah Anda yakin ingin
                        <strong class="text-primary">{{ getStatusName(actionToConfirm).toLowerCase() }}</strong>
                        pengadaan barang dengan nomor:
                    </p>
                    <p class="font-bold text-lg mb-2">
                        {{ getValue(itemToConfirm, ['nomor_pengadaan', 'no_pengadaan', 'nomor', 'document_no', 'no']) }}
                    </p>
                    <small class="text-gray-500">
                        <i class="pi pi-info-circle mr-1"></i>
                        Tindakan ini akan memproses data dan tidak dapat dibatalkan.
                    </small>
                </div>
            </div>
            <template #footer>
                <Button 
                    label="Batal" 
                    icon="pi pi-times" 
                    text 
                    @click="closeConfirmDialog"
                    severity="secondary"
                />
                <Button 
                    :label="`Ya, ${getStatusName(actionToConfirm)}`" 
                    icon="pi pi-check" 
                    :severity="getSeverity(actionToConfirm)" 
                    :class="actionToConfirm === 'postpone' ? 'btn-confirm-postpone' : ''"
                    @click="onConfirmAction"
                    autofocus
                />
            </template>
        </Dialog>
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

/* Custom styling untuk tombol Tunda dengan warna kuning */
.btn-postpone {
    background-color: #f59e0b !important;
    border-color: #f59e0b !important;
    color: white !important;
}

.btn-postpone:hover {
    background-color: #d97706 !important;
    border-color: #d97706 !important;
}

.btn-postpone:active,
.btn-postpone:focus {
    background-color: #b45309 !important;
    border-color: #b45309 !important;
    box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.5) !important;
}

/* Custom styling untuk tombol konfirmasi Tunda di dialog */
.btn-confirm-postpone {
    background-color: #f59e0b !important;
    border-color: #f59e0b !important;
    color: white !important;
}

.btn-confirm-postpone:hover {
    background-color: #d97706 !important;
    border-color: #d97706 !important;
}

.btn-confirm-postpone:active,
.btn-confirm-postpone:focus {
    background-color: #b45309 !important;
    border-color: #b45309 !important;
    box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.5) !important;
}
</style>