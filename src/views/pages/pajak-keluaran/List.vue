<template>
    <div>
        <Toast />
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <div class="flex items-center gap-3">
                        <Dropdown 
                            v-model="selectedMonth" 
                            :options="months" 
                            optionLabel="name" 
                            optionValue="value" 
                            placeholder="Pilih Bulan" 
                            class="w-40"
                        />
                        <Dropdown 
                            v-model="selectedYear" 
                            :options="years" 
                            placeholder="Pilih Tahun" 
                            class="w-32"
                        />
                        <Button 
                            label="Export Excel" 
                            icon="pi pi-file-excel" 
                            severity="success"
                            @click="exportToExcel"
                            :disabled="!selectedMonth || !selectedYear"
                        />
                    </div>
                </template>
                <template #end>
                    <Button label="Tambah Pajak Keluaran" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'pajak-keluaran_add' })" v-if="hasPermission('pajak-keluaran.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="pajakKeluaranList"
                :totalRecords="total"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} baris"
                responsiveLayout="scroll"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data Pajak Keluaran. Mohon tunggu...</p>
                    </div>
                </template>

                <template #header>
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Daftar Pajak Keluaran</h4>
                        <IconField>
                            <InputIcon><i class="pi pi-search" /></InputIcon>
                            <InputText v-model="filters" placeholder="Cari..." class="w-48" />
                        </IconField>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <h5 class="text-gray-600 mb-2">Data Pajak Keluaran tidak ditemukan</h5>
                        <p class="text-sm text-gray-400">Belum ada data pajak keluaran{{ selectedMonth && selectedYear ? ' untuk periode yang dipilih' : '' }}</p>
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="tanggal" header="Tanggal" :sortable="true" style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-medium">
                            {{ formatDate(slotProps.data.tanggal) }}
                        </div>
                    </template>
                </Column>

                <Column field="no_invoice" header="No Invoice" :sortable="true" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-medium">
                            {{ slotProps.data.no_invoice || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="no_faktur_pajak" header="No Faktur Pajak" :sortable="true" style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ slotProps.data.no_faktur_pajak || '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="nama_klien" header="Nama Klien" :sortable="true" style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <div class="font-medium">{{ slotProps.data.nama_klien || '-' }}</div>
                            <div v-if="slotProps.data.npwp_klien" class="text-xs text-gray-500">{{ slotProps.data.npwp_klien }}</div>
                        </div>
                    </template>
                </Column>

                <Column field="dpp" header="DPP" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-medium">
                            {{ formatCurrency(slotProps.data.dpp) }}
                        </div>
                    </template>
                </Column>

                <Column field="ppn" header="PPN (11%)" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-medium">
                            {{ formatCurrency(slotProps.data.ppn) }}
                        </div>
                    </template>
                </Column>

                <Column field="total" header="Total" :sortable="true" style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left font-semibold text-blue-600">
                            {{ formatCurrency(slotProps.data.total) }}
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-eye" outlined rounded size="small" severity="info" @click="viewDetail(slotProps.data)" v-tooltip="'Lihat Detail'" />
                            <Button icon="pi pi-pencil" outlined rounded size="small" severity="warning" @click="editPajakKeluaran(slotProps.data)" v-tooltip="'Edit'" />
                            <Button icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Delete Confirmation Dialog -->
        <Dialog v-model:visible="deleteDialog" :style="{ width: '450px' }" header="Konfirmasi" :modal="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle text-3xl text-red-500" />
                <span>Apakah Anda yakin ingin menghapus data pajak keluaran ini?</span>
            </div>
            <template #footer>
                <Button label="Tidak" icon="pi pi-times" text @click="deleteDialog = false" />
                <Button label="Ya, Hapus" icon="pi pi-check" severity="danger" @click="deletePajakKeluaran" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import PajakKeluaranService from '@/service/PajakKeluaranService';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Toast from 'primevue/toast';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const toast = useToast();
const pajakKeluaranService = new PajakKeluaranService();

const pajakKeluaranList = ref([]);
const loading = ref(false);
const total = ref(0);

const pagination = ref({ page: 1, rows: 10 });
const sortField = ref('tanggal');
const sortOrder = ref(-1);

const filters = ref('');
const selectedMonth = ref(new Date().getMonth() + 1);
const selectedYear = ref(new Date().getFullYear());

const deleteDialog = ref(false);
const selectedData = ref(null);

const months = [
    { name: 'Januari', value: 1 },
    { name: 'Februari', value: 2 },
    { name: 'Maret', value: 3 },
    { name: 'April', value: 4 },
    { name: 'Mei', value: 5 },
    { name: 'Juni', value: 6 },
    { name: 'Juli', value: 7 },
    { name: 'Agustus', value: 8 },
    { name: 'September', value: 9 },
    { name: 'Oktober', value: 10 },
    { name: 'November', value: 11 },
    { name: 'Desember', value: 12 }
];

const years = computed(() => {
    const currentYear = new Date().getFullYear();
    const yearList = [];
    for (let i = currentYear; i >= currentYear - 10; i--) {
        yearList.push(i);
    }
    return yearList;
});

const loadPajakKeluaran = async () => {
    try {
        loading.value = true;
        const params = {
            page: pagination.value.page,
            per_page: pagination.value.rows,
            search: filters.value || undefined,
            month: selectedMonth.value,
            year: selectedYear.value,
            sort_by: sortField.value,
            sort_order: sortOrder.value === 1 ? 'asc' : 'desc'
        };

        const response = await pajakKeluaranService.getPajakKeluaranList(params);
        
        pajakKeluaranList.value = response.data || [];
        total.value = response.total || 0;
    } catch (error) {
        console.error('Error loading pajak keluaran:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `Gagal memuat data: ${error.response?.data?.message || error.message}`,
            life: 3000
        });
        pajakKeluaranList.value = [];
        total.value = 0;
    } finally {
        loading.value = false;
    }
};

const exportToExcel = async () => {
    try {
        loading.value = true;
        const blob = await pajakKeluaranService.exportExcel(selectedMonth.value, selectedYear.value);
        
        const monthName = months.find(m => m.value === selectedMonth.value)?.name || selectedMonth.value;
        const filename = `Pajak_Keluaran_${monthName}_${selectedYear.value}.xlsx`;
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'File Excel berhasil diexport',
            life: 3000
        });
    } catch (error) {
        console.error('Error exporting:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal export ke Excel',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const viewDetail = (data) => {
    router.push({ name: 'pajak-keluaran_detail', params: { id: data.id } });
};

const editPajakKeluaran = (data) => {
    router.push({ name: 'pajak-keluaran_edit', params: { id: data.id } });
};

const confirmDelete = (data) => {
    selectedData.value = data;
    deleteDialog.value = true;
};

const deletePajakKeluaran = async () => {
    try {
        await pajakKeluaranService.deletePajakKeluaran(selectedData.value.id);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Pajak Keluaran berhasil dihapus',
            life: 3000
        });
        await loadPajakKeluaran();
    } catch (error) {
        console.error('Error deleting:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `Gagal menghapus: ${error.response?.data?.message || error.message}`,
            life: 3000
        });
    } finally {
        deleteDialog.value = false;
        selectedData.value = null;
    }
};

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value || 0);
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1;
    loadPajakKeluaran();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    loadPajakKeluaran();
};

let searchTimeout = null;
watch([filters, selectedMonth, selectedYear], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        loadPajakKeluaran();
    }, 300);
});

onMounted(() => {
    loadPajakKeluaran();
});
</script>