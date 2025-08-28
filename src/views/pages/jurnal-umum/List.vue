<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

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
                :value="jurnalData"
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
                <Column header="Code COA" sortable style="min-width: 7rem; white-space:nowrap;">
                    <template #body="slotProps">
                        <div v-for="line in slotProps.data.lines" :key="line.id">
                            {{ line.account?.code }}
                        </div>
                    </template>
                </Column>
                <Column header="Nama COA" sortable style="min-width: 12rem; white-space:nowrap;">
                    <template #body="slotProps">
                        <div v-for="line in slotProps.data.lines" :key="line.id">
                            {{ line.account?.name }}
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
            </DataTable>
        </div>
    </div>
</template>
