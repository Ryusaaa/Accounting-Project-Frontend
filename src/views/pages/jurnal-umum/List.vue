<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const detailDialog = ref(false);
const selectedJurnal = ref(null);

const showDetail = (row) => {
    apiClient.get(`/journal-entries/${row.id}`).then(response => {
        selectedJurnal.value = response.data;
        detailDialog.value = true;
    });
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

const pagination = ref({ page: 0, rows: 10 });
const filters = ref('');
const periodeFilter = ref(null);
const jurnalData = ref(null);
const jurnalTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

const getData = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/journal-entries', {
            params: {
                search: filters.value,
                periode: periodeFilter.value,
                page: pagination.value.page + 1,
                perPage: pagination.value.rows,
            }
        });
        jurnalData.value = response?.data.data;
        jurnalTotal.value = response?.data.total;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
};

watch([pagination, filters, periodeFilter], () => {
    getData();
}, { deep: true });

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
                :rows="10"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Menampilkan {first} - {last} dari {totalRecords} jurnal">

                <template #header>
                    <div class="flex justify-between items-center">
                        <h4>Daftar Jurnal Umum</h4>
                        <div class="flex gap-2">
                            <Dropdown v-model="periodeFilter" :options="periodeOptions"
                                optionLabel="label" optionValue="value" placeholder="Filter Periode"
                                class="w-44" />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center">Tidak ada data.</div>
                </template>

                <Column field="entry_date" header="Tanggal">
                    <template #body="slotProps">
                        {{ slotProps.data.entry_date ? new Date(slotProps.data.entry_date).toLocaleDateString('id-ID') : '-' }}
                    </template>
                </Column>
                <Column field="entry_no" header="Nomor Referal"></Column>
                <Column field="reference" header="Keterangan"></Column>
                <Column header="Code COA">
                    <template #body="slotProps">
                        {{ slotProps.data.lines?.[0]?.account?.code || '-' }}
                    </template>
                </Column>
                <Column header="Nama COA">
                    <template #body="slotProps">
                        {{ slotProps.data.lines?.[0]?.account?.name || '-' }}
                    </template>
                </Column>
                <Column header="Debit">
                    <template #body="slotProps">
                        {{ slotProps.data.lines?.[0]?.debit }}
                    </template>
                </Column>
                <Column header="Credit">
                    <template #body="slotProps">
                        {{ slotProps.data.lines?.[0]?.credit }}
                    </template>
                </Column>

                <Column header="Action">
                    <template #body="slotProps">
                        <Button icon="pi pi-eye" rounded severity="info" class="mr-2"
                            @click="showDetail(slotProps.data)" />
                    </template>
                </Column>
            </DataTable>

            <Dialog v-model:visible="detailDialog" :style="{ width: '600px' }"
                header="Detail Jurnal" :modal="true">
                <div v-if="selectedJurnal">
                    <div><b>Tanggal:</b> {{ new Date(selectedJurnal.entry_date).toLocaleDateString('id-ID') }}</div>
                    <div><b>Nomor Referal:</b> {{ selectedJurnal.entry_no }}</div>
                    <div><b>Keterangan:</b> {{ selectedJurnal.reference }}</div>
                    <DataTable :value="selectedJurnal.lines || []" class="mt-4">
                        <Column field="account.code" header="Code COA"></Column>
                        <Column field="account.name" header="Nama COA"></Column>
                        <Column field="debit" header="Debit"></Column>
                        <Column field="credit" header="Credit"></Column>
                    </DataTable>
                </div>
            </Dialog>
        </div>
    </div>
</template>
