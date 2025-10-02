<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <!-- Tidak ada tombol Tambah karena ini laporan rekap -->
                </template>
            </Toolbar>

            <DataTable
                :value="expandedTaxData"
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
                        <h4 class="m-0">Laporan Rekap Pajak</h4>
                        <div class="flex flex-wrap gap-2 items-center">
                            <!-- Month Range Picker (sama seperti Jurnal Umum) -->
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
                        <p class="text-gray-600">Data Rekap Pajak tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Rekap Pajak. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="tanggal" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.data.tanggal ? new Date(slotProps.data.tanggal).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>

                <Column field="jenis_dokumen" header="Jenis Dokumen" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="nomor_dokumen" header="Nomor Dokumen" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="client_name" header="Client" sortable style="min-width: 12rem; white-space: nowrap" />

                <Column field="subtotal" header="Subtotal" style="min-width: 10rem; text-align: right; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatCurrency(slotProps.data.subtotal) }}
                    </template>
                    <template #footer>
                        <div class="font-bold">Total Subtotal: {{ formatCurrency(grandTotalSubtotal) }}</div>
                    </template>
                </Column>

                <Column field="ppn_amount" header="PPN" style="min-width: 10rem; text-align: right; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatCurrency(slotProps.data.ppn_amount) }}
                    </template>
                    <template #footer>
                        <div class="font-bold">Total PPN: {{ formatCurrency(grandTotalPpn) }}</div>
                    </template>
                </Column>

                <Column field="grand_total" header="Grand Total" style="min-width: 10rem; text-align: right; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatCurrency(slotProps.data.grand_total) }}
                    </template>
                    <template #footer>
                        <div class="font-bold">Total Grand: {{ formatCurrency(grandTotalGrand) }}</div>
                    </template>
                </Column>

                <Column field="status" header="Status" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag :value="formatStatus(slotProps.data.status)" :severity="getStatusSeverity(slotProps.data.status)" class="text-xs" />
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; text-align: left; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <!-- Link ke detail dokumen asal, tergantung jenis -->
                            <Button icon="pi pi-eye" outlined rounded severity="info" class="p-button-sm" title="Lihat Detail" @click="viewDetail(slotProps.data)" v-if="hasPermission('laporan-rekap-pajak.detail')" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import MonthRangePicker from './MonthRangePicker.vue'; // New, relative path for same folder

const router = useRouter();
const toast = useToast();
const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const dateRange = ref(null);
const taxData = ref([]);
const taxTotal = ref(0);
const loading = ref(false);

// Sorting variables (server-side)
const sortField = ref('tanggal');
const sortOrder = ref(-1);

// Format date for API (YYYY-MM-DD)
const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

// Expanded/flattened data (jika ada lines pajak, mirip jurnal lines)
const expandedTaxData = computed(() => {
    return taxData.value.flatMap((tax) => {
        // Asumsikan setiap tax punya 'lines' jika ada detail pajak, jika tidak, return [tax]
        if (tax.lines && tax.lines.length > 0) {
            return tax.lines.map((line) => ({
                ...line,
                id: `${tax.id}-${line.id}`, // Unique key
                tanggal: tax.tanggal,
                jenis_dokumen: tax.jenis_dokumen,
                nomor_dokumen: tax.nomor_dokumen,
                client_name: tax.client_name,
                status: tax.status
            }));
        }
        return [tax];
    });
});

const expandedTotal = computed(() => expandedTaxData.value.length);

// Grand totals
const grandTotalSubtotal = computed(() => expandedTaxData.value.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0));
const grandTotalPpn = computed(() => expandedTaxData.value.reduce((sum, item) => sum + (Number(item.ppn_amount) || 0), 0));
const grandTotalGrand = computed(() => expandedTaxData.value.reduce((sum, item) => sum + (Number(item.grand_total) || 0), 0));

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const formatStatus = (status) => (status ? status.charAt(0).toUpperCase() + status.slice(1) : '');
const getStatusSeverity = (status) => {
    switch (status) {
        case 'paid':
        case 'validated':
            return 'success';
        case 'unpaid':
        case 'unvalidated':
            return 'warning';
        case 'overdue':
        case 'rejected':
        case 'void':
            return 'danger';
        case 'draft':
            return 'secondary';
        default:
            return 'info';
    }
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value || undefined,
            page: pagination.value.page,
            per_page: pagination.value.rows
        };

        if (dateRange.value && dateRange.value.length === 2) {
            params.start_date = formatDateForAPI(dateRange.value[0]);
            params.end_date = formatDateForAPI(dateRange.value[1]);
        }

        if (sortField.value) {
            const sortableFields = ['tanggal', 'nomor_dokumen', 'jenis_dokumen', 'client_name'];
            if (sortableFields.includes(sortField.value)) {
                params.sortBy = sortField.value;
                params.sortDesc = sortOrder.value === -1;
            }
        }

        const response = await apiClient.get('/tax-recap', { params });
        taxData.value = response?.data?.data || [];
        taxTotal.value = response?.data?.total || 0;
    } catch (error) {
        console.error('API Error:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data rekap pajak', life: 3000 });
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

// Debounce watch for filters and dateRange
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

// Handler untuk MonthRangePicker
const onMonthRangeChange = (range) => {
    dateRange.value = range;
};

// View detail berdasarkan jenis dokumen
const viewDetail = (data) => {
    let routeName = '';
    switch (data.jenis_dokumen.toLowerCase()) {
        case 'invoice':
            routeName = 'invoice_detail';
            break;
        case 'penawaran':
            routeName = 'penawaran_detail';
            break;
        case 'pembayaran':
            routeName = 'pembayaran_detail';
            break;
        default:
            return;
    }
    router.push({ name: routeName, params: { id: data.id.split('-')[0] } }); // Ambil ID utama jika flattened
};

// Export PDF (mirip Jurnal Umum, tapi endpoint baru)
const exportPDF = async () => {
    try {
        loading.value = true;
        const token = localStorage.getItem('token');
        const params = {
            start_date: dateRange.value?.[0] ? formatDateForAPI(dateRange.value[0]) : undefined,
            end_date: dateRange.value?.[1] ? formatDateForAPI(dateRange.value[1]) : undefined,
            search: filters.value || undefined
        };
        const response = await apiClient.get('/tax-recap/export-pdf', {
            params,
            responseType: 'blob',
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/pdf' }
        });
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `rekap-pajak-${new Date().toLocaleDateString('id-ID')}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.add({ severity: 'success', summary: 'Success', detail: 'PDF berhasil diunduh', life: 2000 });
    } catch (err) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengexport PDF', life: 5000 });
    } finally {
        loading.value = false;
    }
};

// Export Excel (mirip, endpoint baru)
const exportExcel = async () => {
    try {
        loading.value = true;
        const token = localStorage.getItem('token');
        const params = {
            start_date: dateRange.value?.[0] ? formatDateForAPI(dateRange.value[0]) : undefined,
            end_date: dateRange.value?.[1] ? formatDateForAPI(dateRange.value[1]) : undefined,
            search: filters.value || undefined
        };
        const response = await apiClient.get('/tax-recap/export-excel', {
            params,
            responseType: 'blob',
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
        });
        const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `rekap-pajak-${new Date().toLocaleDateString('id-ID')}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.add({ severity: 'success', summary: 'Success', detail: 'Excel berhasil diunduh', life: 2000 });
    } catch (err) {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengexport Excel', life: 5000 });
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
/* Styling mirip Jurnal Umum */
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
</style>