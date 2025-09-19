<script setup>
import { PengadaanService } from '@/service/PengadaanService';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import Dialog from 'primevue/dialog';

const router = useRouter();
const pagination = ref({ page: 0, rows: 10 });
const filters = ref('');
const sortField = ref('id');
const sortOrder = ref(1);
const dataList = ref([]);
const total = ref(0);
const loading = ref(false);
const processingId = ref(null);
const toast = useToast();

// Dialog state
const showConfirmDialog = ref(false);
const itemToConfirm = ref(null);
const actionToConfirm = ref('');

// Store processed items with action type
const getProcessedItems = () => {
    const stored = localStorage.getItem('pengadaan_barang_processed_items');
    return stored ? JSON.parse(stored) : {};
};

const setProcessedItem = (id, action, status) => {
    const processed = getProcessedItems();
    processed[id] = {
        action,
        status,
        timestamp: new Date().getTime()
    };
    localStorage.setItem('pengadaan_barang_processed_items', JSON.stringify(processed));
};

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

        const newData = response?.data?.data || response?.data || [];
        const processedItems = getProcessedItems();

        // Apply processed status from localStorage
        if (Array.isArray(newData)) {
            newData.forEach((newItem) => {
                const processedInfo = processedItems[newItem.id];
                if (processedInfo) {
                    Object.assign(newItem, {
                        status: processedInfo.status,
                        status_name: getStatusName(processedInfo.action),
                        approval_status: processedInfo.status,
                        status_label: getStatusName(processedInfo.action),
                        status_label_name: getStatusName(processedInfo.action),
                        _processed: true,
                        _processed_action: processedInfo.action,
                        _local_status: processedInfo.status
                    });
                }
            });
        }

        dataList.value = newData;
        total.value = response?.data?.total ?? (Array.isArray(response?.data) ? response.data.length : 0);
    } catch (error) {
        console.error(error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data pengadaan', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const getStatusName = (action) => {
    const statusMap = {
        approve: 'Disetujui',
        reject: 'Ditolak',
        postpone: 'Ditunda',
        transfer: 'Ditransfer'
    };
    return statusMap[action] || action;
};

const handleAction = async (row, action) => {
    if (!row || !row.id) return;

    processingId.value = row.id;

    try {
        let response;
        const payload = { user_id: 28 };

        switch (action) {
            case 'approve':
                response = await PengadaanService.approve(row.id, payload);
                break;
            case 'reject':
                response = await PengadaanService.reject(row.id, payload);
                break;
            case 'postpone':
                response = (await PengadaanService.postpone?.(row.id, payload)) || (await PengadaanService.approve(row.id, { ...payload, action: 'postpone' }));
                break;
            case 'transfer':
                response = (await PengadaanService.transfer?.(row.id, payload)) || (await PengadaanService.approve(row.id, { ...payload, action: 'transfer' }));
                break;
        }

        if (response?.data?.status === 200 || response?.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: `Pengadaan ${getStatusName(action).toLowerCase()}`,
                life: 3000
            });

            // Update local status
            const index = dataList.value.findIndex((item) => item.id === row.id);
            if (index !== -1) {
                dataList.value[index] = {
                    ...dataList.value[index],
                    status: action,
                    status_name: getStatusName(action),
                    approval_status: action,
                    status_label: getStatusName(action),
                    status_label_name: getStatusName(action),
                    _processed: true,
                    _processed_action: action,
                    _local_status: action
                };
                setProcessedItem(row.id, action, action);
            }

            setTimeout(() => getData(), 1000);
        }
    } catch (err) {
        console.error(`${action} error:`, err);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `Gagal ${action} pengadaan`,
            life: 3000
        });
    } finally {
        processingId.value = null;
    }
};

const viewDetail = (row) => {
    router.push(`/pengadaan-barang/${row.id}`);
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
    if (row._processed) return false;
    const status = getStatus(row);
    const sLower = String(status || '').toLowerCase();
    const pendingKeywords = ['pending', 'menunggu', 'waiting', 'awaiting', 'belum'];

    for (const kw of pendingKeywords) {
        if (sLower === kw || sLower.includes(kw)) return true;
    }

    return !status || status === '-' || status === 'pending';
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
            } catch (e) {}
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
    if (s.includes('approve') || s.includes('disetujui')) return 'success';
    if (s.includes('reject') || s.includes('ditolak')) return 'danger';
    if (s.includes('tunda') || s.includes('postpone')) return 'warning';
    if (s.includes('transfer')) return 'info';

    return 'info';
};

const getTagProps = (row) => {
    const status = getStatus(row);
    return { value: status.toUpperCase(), severity: getSeverity(status) };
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
                        <Tag v-bind="getTagProps(slotProps.data)" class="text-xs font-semibold" />
                    </template>
                </Column>
                <Column header="Tujuan Utama">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['tujuan_pengadaan_name', 'tujuan', 'purpose', 'tujuan_penggantian', 'tujuan.name']) }}</span>
                    </template>
                </Column>
                <Column header="Sifat Pengadaan">
                    <template #body="slotProps">
                        <span>{{ getValue(slotProps.data, ['sifat_pengadaan_name', 'sifat_pengadaan', 'sifat', 'sifat_pengadaan_name']) }}</span>
                    </template>
                </Column>
                <Column header="Aksi" style="min-width: 12rem">
                    <template #body="slotProps">
                        <div class="flex gap-2 items-start">
                            <!-- Left side: Detail Icon -->
                            <Button 
                                icon="pi pi-eye" 
                                outlined 
                                rounded 
                                severity="info" 
                                size="small" 
                                title="Lihat Detail" 
                                @click="viewDetail(slotProps.data)"
                            />
                            
                            <!-- Right side: Vertical stack of other actions -->
                            <div class="flex flex-col gap-2" v-if="canProcessRow(slotProps.data)">
                                <Button 
                                    label="Setujui" 
                                    severity="success"
                                    size="small"
                                    :loading="processingId === slotProps.data.id"
                                    @click="confirmAction(slotProps.data, 'approve')"
                                />
                                <Button 
                                    label="Tolak" 
                                    severity="danger"
                                    size="small"
                                    :loading="processingId === slotProps.data.id"
                                    @click="confirmAction(slotProps.data, 'reject')"
                                />
                                <Button 
                                    label="Tunda" 
                                    severity="warning"
                                    size="small"
                                    style="background-color: var(--p-yellow-500); border-color: var(--p-yellow-500)"
                                    :loading="processingId === slotProps.data.id"
                                    @click="confirmAction(slotProps.data, 'postpone')"
                                />
                                <Button 
                                    label="Transfer" 
                                    severity="info"
                                    size="small"
                                    :loading="processingId === slotProps.data.id"
                                    @click="confirmAction(slotProps.data, 'transfer')"
                                />
                            </div>
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>

        <Dialog v-model:visible="showConfirmDialog" :style="{ width: '450px' }" header="Konfirmasi Tindakan" :modal="true" :closable="true">
            <div class="flex items-center gap-4" v-if="itemToConfirm">
                <i class="pi pi-exclamation-triangle text-3xl text-orange-500" />
                <span>
                    Apakah Anda yakin ingin
                    <b>{{ getStatusName(actionToConfirm).toLowerCase() }}</b>
                    pengadaan nomor:
                    <b>{{ getValue(itemToConfirm, ['nomor_pengadaan', 'no_pengadaan', 'nomor', 'document_no', 'no']) }}</b
                    >?
                    <br />
                    <small class="text-gray-500">Aksi ini akan memproses data.</small>
                </span>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="closeConfirmDialog" />
                <Button :label="`Ya, ${getStatusName(actionToConfirm)}`" icon="pi pi-check" :severity="getSeverity(actionToConfirm)" @click="onConfirmAction" />
            </template>
        </Dialog>
    </div>
</template>