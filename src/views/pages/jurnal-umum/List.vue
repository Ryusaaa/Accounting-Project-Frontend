<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import MonthRangePicker from './MonthRangePicker.vue';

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
            is_active: 1
        };

        // Add date range parameters
        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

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
            is_active: 1
        };

        // Add date range parameters
        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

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

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const dateRange = ref(null);
const jurnalData = ref([]);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables
const sortField = ref('entry_date');
const sortOrder = ref(-1); // -1 for descending, 1 for ascending

// Format date for API (YYYY-MM-DD)
const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

// Check if date is in range
const isDateInRange = (dateStr, startDate, endDate) => {
    if (!dateStr || !startDate || !endDate) return true;
    const date = new Date(dateStr);
    const start = new Date(startDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    date.setHours(12, 0, 0, 0);

    return date >= start && date <= end;
};

// Helpers total
const getTotalDebit = (lines) => {
    return lines?.reduce((sum, line) => sum + (Number(line.debit) || 0), 0) || 0;
};

const getTotalCredit = (lines) => {
    return lines?.reduce((sum, line) => sum + (Number(line.credit) || 0), 0) || 0;
};

// Apply filters, sorting, and pagination on the client side
const filteredAndSortedData = computed(() => {
    let data = [...jurnalData.value];

    // Filter date range
    if (dateRange.value && dateRange.value.length === 2) {
        const startDate = dateRange.value[0];
        const endDate = dateRange.value[1];
        data = data.filter((journal) => {
            return isDateInRange(journal.entry_date, startDate, endDate);
        });
    }

    // Filter search
    if (filters.value) {
        const search = filters.value.toLowerCase();
        data = data.filter(
            (journal) =>
                (journal.entry_no && journal.entry_no.toLowerCase().includes(search)) ||
                (journal.reference && journal.reference.toLowerCase().includes(search)) ||
                (journal.lines && journal.lines.some((line) => (line.account?.name && line.account.name.toLowerCase().includes(search)) || (line.account?.code && line.account.code.toLowerCase().includes(search))))
        );
    }

    // Apply sorting
    if (sortField.value) {
        data.sort((a, b) => {
            let valA = a[sortField.value];
            let valB = b[sortField.value];

            // Handle date comparison
            if (sortField.value === 'entry_date') {
                valA = new Date(valA).getTime();
                valB = new Date(valB).getTime();
            }

            if (valA < valB) return -1 * sortOrder.value;
            if (valA > valB) return 1 * sortOrder.value;
            return 0;
        });
    }

    return data;
});

// FLATTEN: Ubah tiap journal.lines menjadi baris sendiri
const allExpandedData = computed(() => {
    return filteredAndSortedData.value.flatMap((journal) => {
        // If no lines, create a single row with journal data
        if (!journal.lines || journal.lines.length === 0) {
            return [
                {
                    id: `${journal.id}-0`,
                    entry_date: journal.entry_date,
                    entry_no: journal.entry_no,
                    reference: journal.reference,
                    is_active: journal.is_active,
                    journal_id: journal.id,
                    line_id: 0,
                    account_name: '-',
                    account_code: '-',
                    debit: 0,
                    credit: 0,
                    modul: journal.modul
                }
            ];
        }
        // Map each line to a row
        return journal.lines.map((line) => ({
            id: `${journal.id}-${line.id}`,
            entry_date: journal.entry_date,
            entry_no: journal.entry_no,
            reference: journal.reference,
            is_active: journal.is_active,
            journal_id: journal.id,
            line_id: line.id,
            account_name: line.account?.name || '-',
            account_code: line.account?.code || '-',
            debit: Number(line.debit) || 0,
            credit: Number(line.credit) || 0,
            modul: journal.modul
        }));
    });
});

// Paginate the expanded data
const expandedJurnalData = computed(() => {
    const start = (pagination.value.page - 1) * pagination.value.rows;
    const end = start + pagination.value.rows;

    return {
        data: allExpandedData.value.slice(start, end),
        total: allExpandedData.value.length
    };
});

// Grand totals
const grandTotalDebit = computed(() => {
    return allExpandedData.value.reduce((sum, row) => sum + (row.debit || 0), 0);
});
const grandTotalCredit = computed(() => {
    return allExpandedData.value.reduce((sum, row) => sum + (row.credit || 0), 0);
});

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const formatModulName = (modul) => {
    if (!modul) return '-';
    const moduleMap = {
        invoice: 'Invoice',
        'pengadaan-barang': 'Pengadaan Barang',
        penggantian: 'Penggantian'
    };
    return moduleMap[modul] || modul.charAt(0).toUpperCase() + modul.slice(1).replace(/-/g, ' ');
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            is_active: 1
        };

        const response = await apiClient.get('/journal-entries', { params });
        if (response?.data?.data) {
            jurnalData.value = response.data.data;
        } else {
            jurnalData.value = [];
        }
    } catch (error) {
        console.error('API Error:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data jurnal', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1; // Reset to first page when sorting changes
};

const onPage = (event) => {
    const prevRows = pagination.value.rows; // simpan dulu
    pagination.value.page = Math.floor(event.first / event.rows) + 1;
    pagination.value.rows = event.rows;

    if (event.rows !== prevRows) {
        pagination.value.page = 1; // reset saat rows berubah
    }
};

// debounce watch
let searchTimeout = null;
watch(
    [filters, dateRange],
    () => {
        if (searchTimeout) clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            pagination.value.page = 1;
            getData();
        }, 300);
    },
    { deep: true }
);

onMounted(() => {
    getData();
});

// State modal nonaktif
const showConfirm = ref(false);
const jurnalToDeactivate = ref(null);

const confirmDeactivate = (row) => {
    jurnalToDeactivate.value = {
        id: row.journal_id ?? row.id,
        entry_no: row.entry_no,
        is_active: true
    };
    showConfirm.value = true;
};

const onDeactivate = async () => {
    if (!jurnalToDeactivate.value?.id) return;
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

// Handler untuk MonthRangePicker
const onMonthRangeChange = (range) => {
    dateRange.value = range;
};
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'jurnal-umum-add' })" v-if="hasPermission('jurnal-umum.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="expandedJurnalData.data"
                :totalRecords="expandedJurnalData.total"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} baris"
                :alwaysShowPaginator="true"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
                responsiveLayout="scroll"
                sortMode="single"
                removableSort
                scrollHeight="flex"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Jurnal Umum</h4>
                        <div class="flex flex-wrap gap-2 items-center">
                            <!-- Month Range Picker (Komponen Baru) -->
                            <div class="flex items-center gap-2">
                                <MonthRangePicker v-model="dateRange" @change="onMonthRangeChange" placeholder="Pilih Rentang Bulan" class="w-64" />
                            </div>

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
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data Jurnal Umum tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Jurnal. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="entry_date" header="Tanggal" :sortable="true" style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_date ? new Date(slotProps.data.entry_date).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>

                <Column field="entry_no" header="Nomor Jurnal" :sortable="true" style="min-width: 8rem; white-space: nowrap" />
                <Column field="reference" header="Keterangan" :sortable="true" style="min-width: 14rem; white-space: nowrap" />
                <Column field="modul" header="Sumber" :sortable="true" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatModulName(slotProps.data.modul) }}
                    </template>
                </Column>

                <Column field="account_name" header="Nama COA" style="min-width: 12rem; white-space: nowrap" />
                <Column field="account_code" header="Code COA" style="min-width: 7rem; white-space: nowrap" />

                <Column field="debit" header="Debit" style="min-width: 7rem; text-align: right; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.debit ? `Rp ${Number(slotProps.data.debit).toLocaleString('id-ID', { maximumFractionDigits: 0 })}` : '-' }}
                    </template>
                </Column>

                <Column field="credit" header="Credit" style="min-width: 7rem; text-align: right; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.credit ? `Rp ${Number(slotProps.data.credit).toLocaleString('id-ID', { maximumFractionDigits: 0 })}` : '-' }}
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        <Button
                            icon="pi pi-pencil"
                            outlined
                            rounded
                            severity="success"
                            class="p-button-sm mr-2"
                            title="Edit"
                            @click="router.push({ name: 'jurnal-umum-edit', params: { id: slotProps.data.journal_id } })"
                            v-if="hasPermission('jurnal-umum.edit') && slotProps.data.is_active"
                        />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" class="p-button-sm" title="Nonaktifkan" @click="confirmDeactivate(slotProps.data)" v-if="hasPermission('jurnal-umum.delete') && slotProps.data.is_active" />
                        <span v-if="!slotProps.data.is_active" class="text-xs text-red-500">Nonaktif</span>
                    </template>
                </Column>
            </DataTable>

            <!-- Total Summary -->
            <div class="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div class="flex items-center text-base">
                    <div>
                        <span class="font-medium dark:text-gray-200">Total Debit: </span>
                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(grandTotalDebit) }}</span>
                    </div>
                    <div class="mx-6">
                        <span class="font-medium dark:text-gray-200">Total Credit: </span>
                        <span class="font-bold text-blue-600 dark:text-blue-400">{{ formatCurrency(grandTotalCredit) }}</span>
                    </div>
                    <div v-if="dateRange && dateRange.length === 2" class="mx-6 text-sm text-gray-500">Periode: {{ dateRange[0].toLocaleDateString('id-ID') }} - {{ dateRange[1].toLocaleDateString('id-ID') }}</div>
                </div>
            </div>
        </div>

        <!-- Modal Konfirmasi Nonaktif -->
        <Dialog v-model:visible="showConfirm" :style="{ width: '450px' }" header="Konfirmasi Nonaktifkan" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl" />
                <span v-if="jurnalToDeactivate">
                    Apakah anda yakin ingin menonaktifkan jurnal <b>{{ jurnalToDeactivate.entry_no }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button :label="'Ya, Nonaktifkan'" icon="pi pi-check" @click="onDeactivate" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>

<style scoped>
:deep(.p-inputtext) {
    font-size: 14px;
    padding: 0.75rem;
    border-radius: 6px;
    border: 1px solid #d1d5db;
    transition: all 0.2s ease;
}

:deep(.p-inputtext:focus) {
    border-color: #3b82f6;
    box-shadow: 0 0 0 0.2rem rgba(59, 130, 246, 0.2);
}

:deep(.p-inputtext.p-focus) {
    border-color: #3b82f6;
    box-shadow: 0 0 0 0.2rem rgba(59, 130, 246, 0.2);
}

:deep(.dark .p-inputtext) {
    background-color: #374151;
    border-color: #4b5563;
    color: #f9fafb;
}

:deep(.dark .p-inputtext:focus) {
    border-color: #3b82f6;
    box-shadow: 0 0 0 0.2rem rgba(59, 130, 246, 0.2);
}
</style>
