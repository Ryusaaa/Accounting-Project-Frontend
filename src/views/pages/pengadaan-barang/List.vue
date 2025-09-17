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

// Store processed items in localStorage
const getProcessedItems = () => {
    const stored = localStorage.getItem('pengadaan_barang_processed_items');
    return stored ? JSON.parse(stored) : {};
};

const setProcessedItem = (id, status) => {
    const processed = getProcessedItems();
    processed[id] = {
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
                        status_name: processedInfo.status === 'approved' ? 'Disetujui' : 'Ditolak',
                        approval_status: processedInfo.status,
                        status_label: processedInfo.status === 'approved' ? 'Disetujui' : 'Ditolak',
                        status_label_name: processedInfo.status === 'approved' ? 'Disetujui' : 'Ditolak',
                        _processed: true,
                        _local_status: processedInfo.status
                    });
                }
            });
        }

        dataList.value = newData;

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
        // Use a valid user_id similar to Penggantian List (adjust as needed)
        const response = await PengadaanService.approve(row.id, {
            user_id: 28
        });

        console.log('Approve response:', response.data); // Debug

        if (response.data?.status === 200 || response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: response.data?.message || 'Pengadaan disetujui',
                life: 3000
            });

            // Update local status and store in localStorage
            const index = dataList.value.findIndex((item) => item.id === row.id);
            if (index !== -1) {
                const updatedStatus = 'approved';
                dataList.value[index] = {
                    ...dataList.value[index],
                    status: updatedStatus,
                    status_name: 'Disetujui',
                    approval_status: updatedStatus,
                    status_label: 'Disetujui',
                    status_label_name: 'Disetujui',
                    _processed: true,
                    _local_status: updatedStatus
                };
                // Save to localStorage
                setProcessedItem(row.id, updatedStatus);
            }

            // Refresh dari server setelah delay singkat
            setTimeout(() => {
                getData();
            }, 1000);
        }
    } catch (err) {
        console.error('Approve error:', err);
        console.error('Error response:', err.response?.data);
        const errorMessage = err.response?.data?.message || err.message || 'Gagal approve pengadaan';
        toast.add({ severity: 'error', summary: 'Error', detail: errorMessage, life: 3000 });
    } finally {
        processingId.value = null;
    }
};

const reject = async (row) => {
    if (!row || !row.id) return;

    processingId.value = row.id;
    try {
        // Use a valid user_id similar to Penggantian List (adjust as needed)
        const response = await PengadaanService.reject(row.id, {
            user_id: 28
        });

        console.log('Reject response:', response.data); // Debug

        if (response.data?.status === 200 || response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: response.data?.message || 'Pengadaan ditolak',
                life: 3000
            });

            // Update local status and store in localStorage
            const index = dataList.value.findIndex((item) => item.id === row.id);
            if (index !== -1) {
                const updatedStatus = 'rejected';
                dataList.value[index] = {
                    ...dataList.value[index],
                    status: updatedStatus,
                    status_name: 'Ditolak',
                    approval_status: updatedStatus,
                    status_label: 'Ditolak',
                    status_label_name: 'Ditolak',
                    _processed: true,
                    _local_status: updatedStatus
                };
                // Save to localStorage
                setProcessedItem(row.id, updatedStatus);
            }

            // Refresh dari server setelah delay singkat
            setTimeout(() => {
                getData();
            }, 1000);
        }
    } catch (err) {
        console.error('Reject error:', err);
        console.error('Error response:', err.response?.data);
        const errorMessage = err.response?.data?.message || err.message || 'Gagal tolak pengadaan';
        toast.add({ severity: 'error', summary: 'Error', detail: errorMessage, life: 3000 });
    } finally {
        processingId.value = null;
    }
};

const approveConfirm = (row) => {
    if (!row || !row.id) return;
    const nomorPengadaan = row.nomor_pengadaan || row.no_pengadaan || row.nomor || row.no || row.id;
    const ok = window.confirm(`Setujui pengadaan nomor: ${nomorPengadaan}?`);
    if (ok) approve(row);
};

const rejectConfirm = (row) => {
    if (!row || !row.id) return;
    const nomorPengadaan = row.nomor_pengadaan || row.no_pengadaan || row.nomor || row.no || row.id;
    const ok = window.confirm(`Tolak pengadaan nomor: ${nomorPengadaan}?`);
    if (ok) reject(row);
};

// Check if row can be approved/rejected (only pending status)
const canProcessRow = (row) => {
    // Jika sudah diproses secara lokal, jangan bisa diproses lagi
    if (row._processed) {
        return false;
    }

    const status = getStatus(row);
    const sLower = String(status || '').toLowerCase();

    // Check if status is pending
    const pendingKeywords = ['pending', 'menunggu', 'waiting', 'awaiting', 'belum'];
    for (const kw of pendingKeywords) {
        if (sLower === kw || sLower.includes(kw)) {
            return true;
        }
    }

    // If no explicit status or empty, consider as pending
    if (!status || status === '-' || status === 'pending') {
        return true;
    }

    return false;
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

const getStatus = (row) => {
    // Try common status fields and normalize to a readable string.
    const raw = getValue(row, ['status', 'status_name', 'status_label', 'approval_status', 'status_label_name']);
    if (!raw || raw === '-') return 'pending';
    // Keep the original value but normalize whitespace
    const trimmed = String(raw).trim();
    return trimmed === '' ? 'pending' : trimmed;
};

const getSeverity = (status) => {
    // Normalize and prioritize pending detection to avoid accidental 'approve' substring matches turning it green.
    const s = String(status || '').toLowerCase();
    // pending keywords (Indonesian + English)
    const pendingKeywords = ['pending', 'menunggu', 'waiting', 'awaiting', 'belum'];
    for (const kw of pendingKeywords) {
        if (s.includes(kw)) return 'warning';
    }
    const successKeywords = ['approve', 'approved', 'disetujui', 'diterima'];
    for (const kw of successKeywords) {
        if (s.includes(kw)) return 'success';
    }
    const dangerKeywords = ['reject', 'rejected', 'ditolak', 'tolak'];
    for (const kw of dangerKeywords) {
        if (s.includes(kw)) return 'danger';
    }
    return 'info';
};

const getTagProps = (row) => {
    const status = getStatus(row);
    const sLower = String(status || '').toLowerCase();
    // Force pending to warning (non-green)
    const pendingKeywords = ['pending', 'menunggu', 'waiting', 'awaiting', 'belum'];
    for (const kw of pendingKeywords) {
        if (sLower === kw || sLower.includes(kw)) {
            // Use a neutral gray tag for pending states. We set severity to 'info' but override styles with 'tag-gray'.
            return { value: status === 'pending' ? 'Menunggu' : status, severity: 'info', class: 'tag-gray' };
        }
    }
    // Fallback to computed severity
    return { value: status, severity: getSeverity(status) };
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
                        <Tag v-bind="getTagProps(slotProps.data)" class="text-sm" />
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
                        <div v-if="canProcessRow(slotProps.data)" class="flex justify-center gap-2">
                            <Button
                                icon="pi pi-check"
                                class="p-button-rounded p-button-sm"
                                :class="{ 'p-button-success': true }"
                                :loading="processingId === slotProps.data.id"
                                :disabled="processingId === slotProps.data.id"
                                :title="'Approve'"
                                @click="approveConfirm(slotProps.data)"
                            />
                            <Button
                                icon="pi pi-times"
                                class="p-button-rounded p-button-sm"
                                severity="danger"
                                :loading="processingId === slotProps.data.id"
                                :disabled="processingId === slotProps.data.id"
                                :title="'Reject'"
                                @click="rejectConfirm(slotProps.data)"
                            />
                        </div>
                        <div v-else class="flex justify-center">
                            <small class="text-muted-color">Sudah diproses</small>
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<style scoped>
/* Gray tag override (use !important to ensure it wins over PrimeVue defaults) */
.tag-gray {
    background-color: #9ca3af !important; /* gray-400 */
    color: #0f172a !important; /* slate-900 - dark text for contrast */
    border-color: transparent !important;
}
</style>
