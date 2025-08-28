<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch, computed } from 'vue';
import { useRouter } from 'vue-router';

// Untuk download file
function downloadFile(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
}

const exportExcel = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            periode: periodeFilter.value
        };
        const response = await apiClient.get('/journal-entries/export', {
            params: { ...params, format: 'excel' },
            responseType: 'blob'
        });
        downloadFile(response.data, 'jurnal-umum.xlsx');
        toast.add({ severity: 'success', summary: 'Export Excel', detail: 'File berhasil diunduh', life: 2000 });
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Export Excel', detail: 'Gagal export Excel', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const exportPDF = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            periode: periodeFilter.value
        };
        const response = await apiClient.get('/journal-entries/export', {
            params: { ...params, format: 'pdf' },
            responseType: 'blob'
        });
        downloadFile(response.data, 'jurnal-umum.pdf');
        toast.add({ severity: 'success', summary: 'Export PDF', detail: 'File berhasil diunduh', life: 2000 });
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Export PDF', detail: 'Gagal export PDF', life: 3000 });
    } finally {
        loading.value = false;
    }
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

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const periodeFilter = ref(null);
const jurnalData = ref([]);
const jurnalTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables
const sortField = ref(null);
const sortOrder = ref(null);

// Computed properties for totals
const getTotalDebit = (lines) => {
    return lines?.reduce((sum, line) => sum + (Number(line.debit) || 0), 0) || 0;
};

const getTotalCredit = (lines) => {
    return lines?.reduce((sum, line) => sum + (Number(line.credit) || 0), 0) || 0;
};

// Grand totals for all journal entries
const grandTotalDebit = computed(() => {
    return jurnalData.value.reduce((sum, journal) => {
        return sum + getTotalDebit(journal.lines);
    }, 0);
});

const grandTotalCredit = computed(() => {
    return jurnalData.value.reduce((sum, journal) => {
        return sum + getTotalCredit(journal.lines);
    }, 0);
});

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            periode: periodeFilter.value,
            page: pagination.value.page,
            rows: pagination.value.rows
        };
        if (sortField.value) {
            params.sortBy = sortField.value;
            params.sortDesc = sortOrder.value === -1;
        }
        const response = await apiClient.get('/journal-entries', { params });
        jurnalData.value = response?.data?.data || [];
        jurnalTotal.value = response?.data?.total || 0;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data jurnal', life: 3000 });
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

watch([filters, periodeFilter], () => {
    pagination.value.page = 1;
    getData();
});

onMounted(() => {
    getData();
});

// State untuk modal konfirmasi nonaktif
const showConfirm = ref(false);
const jurnalToDeactivate = ref(null);

// Modal konfirmasi sebelum nonaktif
const confirmDeactivate = (journal) => {
    jurnalToDeactivate.value = journal;
    showConfirm.value = true;
};

const onDeactivate = async () => {
    if (!jurnalToDeactivate.value?.is_active) return;
    try {
        await apiClient.patch(`/journal-entries/${jurnalToDeactivate.value.id}/deactivate`);
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Jurnal dinonaktifkan', life: 2000 });
        getData();
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal menonaktifkan jurnal', life: 3000 });
    } finally {
        showConfirm.value = false;
        jurnalToDeactivate.value = null;
    }
};

// Filter data agar hanya tampil yang is_active = 1
const jurnalAktif = computed(() => jurnalData.value.filter(j => j.is_active));
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2"
                        @click="router.push({ name: 'jurnal-umum-add' })"
                        v-if="hasPermission('jurnal-umum.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="jurnalAktif"
                :totalRecords="jurnalTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} jurnal"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Jurnal Umum</h4>
                        <div class="flex gap-2 items-center">
                            <Dropdown v-model="periodeFilter" :options="periodeOptions" optionLabel="label" optionValue="value" placeholder="Filter Periode" class="w-44" />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
                            </IconField>
                            <Button label="Export PDF" icon="pi pi-file-pdf" class="p-button-danger" @click="exportPDF" :disabled="loading" />
                                <Button label="Export Excel" icon="pi pi-file-excel" class="p-button-success" @click="exportExcel" :disabled="loading" />
                        </div>
                    </div>
                </template>
                <template #empty>
                    <div class="text-center">Data jurnal tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Jurnal. Mohon tunggu...</div>
                </template>
                <Column header="No." style="min-width: 3rem; text-align:center; white-space:nowrap;">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + ((pagination.page - 1) * pagination.rows) }}
                    </template>
                </Column>
                <Column field="entry_date" header="Tanggal" sortable style="min-width: 7rem; white-space:nowrap;">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_date ? new Date(slotProps.data.entry_date).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>
                <Column field="entry_no" header="Nomor Referal" sortable style="min-width: 8rem; white-space:nowrap;">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_no || '-' }}
                    </template>
                </Column>
                <Column field="reference" header="Keterangan" sortable style="min-width: 14rem; white-space:nowrap;">
                    <template #body="slotProps">
                        {{ slotProps.data.reference || '-' }}
                    </template>
                </Column>
                <Column header="Nama COA" sortable style="min-width: 12rem; white-space:nowrap;">
                    <template #body="slotProps">
                        <div v-for="line in slotProps.data.lines" :key="line.id">
                            {{ line.account?.name }}
                        </div>
                    </template>
                </Column>
                <Column header="Code COA" sortable style="min-width: 7rem; white-space:nowrap;">
                    <template #body="slotProps">
                        <div v-for="line in slotProps.data.lines" :key="line.id">
                            {{ line.account?.code }}
                        </div>
                    </template>
                </Column>
                <Column header="Debit" sortable style="min-width: 7rem; text-align:right; white-space:nowrap;">
                    <template #body="slotProps">
                        <div v-for="line in slotProps.data.lines" :key="line.id">
                            {{ (line.debit && Number(line.debit) !== 0) ? `Rp ${Number(line.debit).toLocaleString('id-ID', { maximumFractionDigits: 0 })}` : '-' }}
                        </div>
                    </template>
                </Column>
                <Column header="Credit" sortable style="min-width: 7rem; text-align:right; white-space:nowrap;">
                    <template #body="slotProps">
                        <div v-for="line in slotProps.data.lines" :key="line.id">
                            {{ (line.credit && Number(line.credit) !== 0) ? `Rp ${Number(line.credit).toLocaleString('id-ID', { maximumFractionDigits: 0 })}` : '-' }}
                        </div>
                    </template>
                </Column>
                <Column header="Aksi" style="min-width: 8rem; text-align:center; white-space:nowrap;">
                    <template #body="slotProps">
                        <Button icon="pi pi-pencil" outlined rounded severity="success"  class="p-button-text p-button-sm mr-2" title="Edit"
                            @click="router.push({ name: 'jurnal-umum-edit', params: { id: slotProps.data.id } })"
                            v-if="hasPermission('jurnal-umum.edit') && slotProps.data.is_active" />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" class="p-button-text p-button-sm" title="Nonaktifkan"
                            @click="confirmDeactivate(slotProps.data)"
                            v-if="hasPermission('jurnal-umum.delete') && slotProps.data.is_active" />
                        <span v-if="!slotProps.data.is_active" class="text-xs text-red-500">Nonaktif</span>
                    </template>
                </Column>
            </DataTable>

            <!-- Total Summary -->
            <div class="mt-4 p-4 bg-gray-50 rounded-lg">
                <div class="flex justify-between items-center text-sm">
                    <div>
                        <span class="font-medium">Total Debit: </span>
                        <span class="font-bold text-green-600">{{ formatCurrency(grandTotalDebit) }}</span>
                    </div>
                    <div>
                        <span class="font-medium">Total Credit: </span>
                        <span class="font-bold text-blue-600">{{ formatCurrency(grandTotalCredit) }}</span>
                    </div>
                    <div>
                        <span class="font-medium">Selisih: </span>
                        <span class="font-bold" :class="grandTotalDebit === grandTotalCredit ? 'text-green-600' : 'text-red-600'">
                            {{ formatCurrency(Math.abs(grandTotalDebit - grandTotalCredit)) }}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Konfirmasi Nonaktif -->
        <Dialog :visible="showConfirm" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true" :closable="true" @hide="() => { showConfirm = false; }">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="jurnalToDeactivate">
                    Apakah anda yakin ingin menonaktifkan jurnal <b>{{ jurnalToDeactivate.entry_no }}</b>?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button :label="'Ya, Nonaktifkan'" icon="pi pi-check" @click="onDeactivate" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>