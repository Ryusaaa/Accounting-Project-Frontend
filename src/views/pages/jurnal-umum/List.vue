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
const dateRange = ref(null); // Array [startDate, endDate] - sama seperti sebelumnya
const jurnalData = ref([]);
const jurnalTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables (server-side untuk field jurnal)
const sortField = ref(null);
const sortOrder = ref(null);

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

    // Set time to start/end of day for accurate comparison
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    date.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues

    return date >= start && date <= end;
};

// Helpers total
const getTotalDebit = (lines) => {
    return lines?.reduce((sum, line) => sum + (Number(line.debit) || 0), 0) || 0;
};

const getTotalCredit = (lines) => {
    return lines?.reduce((sum, line) => sum + (Number(line.credit) || 0), 0) || 0;
};

// Filter data berdasarkan date range (fallback client-side)
const filteredJurnalData = computed(() => {
    let data = jurnalData.value;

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

    return data;
});

// 🔥 FLATTEN: Ubah tiap journal.lines menjadi baris sendiri
const expandedJurnalData = computed(() => {
    return filteredJurnalData.value.flatMap((journal) =>
        (journal.lines || []).map((line) => ({
            id: `${journal.id}-${line.id}`, // unique key untuk tabel
            entry_date: journal.entry_date,
            entry_no: journal.entry_no,
            reference: journal.reference,
            is_active: journal.is_active,
            journal_id: journal.id,
            line_id: line.id,
            account_name: line.account?.name || '-',
            account_code: line.account?.code || '-',
            debit: Number(line.debit) || 0,
            credit: Number(line.credit) || 0
        }))
    );
});

// total baris hasil flatten (buat paginator)
const expandedTotal = computed(() => expandedJurnalData.value.length);

// Grand totals (tetap hitung dari data terfilter semua lines)
const grandTotalDebit = computed(() => {
    return filteredJurnalData.value.reduce((sum, journal) => sum + getTotalDebit(journal.lines), 0);
});
const grandTotalCredit = computed(() => {
    return filteredJurnalData.value.reduce((sum, journal) => sum + getTotalCredit(journal.lines), 0);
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
            page: pagination.value.page,
            rows: pagination.value.rows,
            is_active: 1
        };

        if (filters.value && filters.value.trim() !== '') {
            params.search = filters.value;
        }

        // Add date range parameters
        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

        if (sortField.value) {
            params.sortBy = sortField.value; // hanya efektif untuk field jurnal
            params.sortDesc = sortOrder.value === -1;
        }

        const response = await apiClient.get('/journal-entries', { params });
        jurnalData.value = response?.data?.data || [];
        jurnalTotal.value = response?.data?.total || 0; // total jurnal (info)
    } catch (error) {
        console.error('API Error:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data jurnal', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const onSort = (event) => {
    // Catatan: sorting server-side hanya berlaku untuk field jurnal (entry_date, entry_no, reference)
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
    // row bisa dari flattened => bawa id jurnal & entry_no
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
    dateRange.value = range; // Langsung assign ke dateRange yang sudah ada
};

// Quick date range shortcuts untuk fallback
const setDateRange = (days) => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - days);
    dateRange.value = [startDate, today];
};

const setCurrentMonth = () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    dateRange.value = [firstDay, lastDay];
};

const clearDateRange = () => {
    dateRange.value = null;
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
                :value="expandedJurnalData"
                :totalRecords="expandedTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} baris"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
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
                    <div class="text-center">Data jurnal tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Jurnal. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="entry_date" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_date ? new Date(slotProps.data.entry_date).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>

                <Column field="entry_no" header="Nomor Referal" sortable style="min-width: 8rem; white-space: nowrap" />
                <Column field="reference" header="Keterangan" sortable style="min-width: 14rem; white-space: nowrap" />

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
                            class="p-button-text p-button-sm mr-2"
                            title="Edit"
                            @click="router.push({ name: 'jurnal-umum-edit', params: { id: slotProps.data.journal_id } })"
                            v-if="hasPermission('jurnal-umum.edit') && slotProps.data.is_active"
                        />
                        <Button
                            icon="pi pi-trash"
                            outlined
                            rounded
                            severity="danger"
                            class="p-button-text p-button-sm"
                            title="Nonaktifkan"
                            @click="confirmDeactivate(slotProps.data)"
                            v-if="hasPermission('jurnal-umum.delete') && slotProps.data.is_active"
                        />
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
        <Dialog
            :visible="showConfirm"
            :style="{ width: '450px' }"
            header="Konfirmasi Nonaktifkan"
            :modal="true"
            :closable="true"
            @hide="
                () => {
                    showConfirm = false;
                }
            "
        >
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
/* Styling untuk MonthRangePicker yang lebih clean */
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

/* Dark mode untuk input */
:deep(.dark .p-inputtext) {
    background-color: #374151;
    border-color: #4b5563;
    color: #f9fafb;
}

:deep(.dark .p-inputtext:focus) {
    border-color: #3b82f6;
    box-shadow: 0 0 0 0.2rem rgba(59, 130, 246, 0.2);
}

/* Remove old date picker styles */
:deep(.date-range-picker) {
    display: none;
}
</style>
