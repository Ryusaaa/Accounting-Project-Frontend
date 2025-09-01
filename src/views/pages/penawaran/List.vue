<script setup>
import { hasPermission } from '@/store/permission';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref(null);
const penawaranData = ref([]);
const penawaranTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

// Sorting variables
const sortField = ref(null);
const sortOrder = ref(null);

const statusOptions = [
    { label: 'Semua', value: null },
    { label: 'Release', value: 'release' },
    { label: 'Draft', value: 'draft' }
];

// Filter data berdasarkan status dan search
const filteredPenawaranData = computed(() => {
    let filtered = penawaranData.value.filter((item) => item.is_active !== 0);

    // Filter by status
    if (statusFilter.value) {
        filtered = filtered.filter((item) => item.status === statusFilter.value);
    }

    // Filter by search
    if (filters.value) {
        const searchLower = filters.value.toLowerCase();
        filtered = filtered.filter(
            (item) => item.no_surat?.toLowerCase().includes(searchLower) || item.perihal?.toLowerCase().includes(searchLower) || item.client?.toLowerCase().includes(searchLower) || item.pic?.toLowerCase().includes(searchLower)
        );
    }

    return filtered;
});

const filteredTotal = computed(() => filteredPenawaranData.value.length);

const loadData = () => {
    loading.value = true;

    // Simulate API call with dummy data
    setTimeout(() => {
        penawaranData.value = [
            {
                id: 1,
                tanggal: '2024-08-21',
                no_surat: 'DMT/PN/021/VIII/2024',
                perihal: 'Test Case',
                client: 'Inerre Interior',
                pic: 'Agustine',
                status: 'release',
                is_active: 1
            },
            {
                id: 2,
                tanggal: '2024-08-21',
                no_surat: 'DIM/PN/003/VIII/2024',
                perihal: 'Test Case',
                client: 'Panama Print',
                pic: 'Bu Sanny',
                status: 'release',
                is_active: 1
            },
            {
                id: 3,
                tanggal: '2024-08-21',
                no_surat: 'DIM/PN/002/VIII/2024',
                perihal: 'Pembuatan Company Profile',
                client: 'Dago Village',
                pic: 'Fazril',
                status: 'release',
                is_active: 1
            },
            {
                id: 4,
                tanggal: '2024-08-13',
                no_surat: 'DIM/PN/001/VIII/2024',
                perihal: 'Pembuatan Website Compro',
                client: 'PT Niaga Kurnia',
                pic: 'Bu Dewi',
                status: 'release',
                is_active: 1
            },
            {
                id: 5,
                tanggal: '2024-08-10',
                no_surat: 'VOID/PN/000/VIII/2024',
                perihal: 'Void Data',
                client: 'PT Void',
                pic: 'Pak Void',
                status: 'void',
                is_active: 0
            },
            {
                id: 6,
                tanggal: '2025-09-01',
                no_surat: 'DRAFT/PN/001/IX/2025',
                perihal: 'Draft Data',
                client: 'PT Draft',
                pic: 'Bu Draft',
                status: 'draft',
                is_active: 1
            }
        ];

        penawaranTotal.value = penawaranData.value.length;
        loading.value = false;
    }, 500);
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    pagination.value.page = 1;
    // In real implementation, call API with sort parameters
    loadData();
};

const onPage = (event) => {
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    // In real implementation, call API with pagination parameters
    loadData();
};

// Debounce watch for search and filter
let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        loadData();
    }, 300);
});

onMounted(() => {
    loadData();
});

// State modal confirm delete
const showConfirm = ref(false);
const penawaranToDelete = ref(null);

const confirmDelete = (item) => {
    penawaranToDelete.value = item;
    showConfirm.value = true;
};

const onDelete = async () => {
    if (!penawaranToDelete.value?.id) return;

    try {
        // Simulate API call
        penawaranData.value = penawaranData.value.filter((item) => item.id !== penawaranToDelete.value.id);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Penawaran berhasil dihapus',
            life: 2000
        });
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal menghapus penawaran',
            life: 3000
        });
    } finally {
        showConfirm.value = false;
        penawaranToDelete.value = null;
    }
};

const getStatusSeverity = (status) => {
    switch (status) {
        case 'release':
            return 'success';
        case 'draft':
            return 'secondary';
        case 'void':
            return 'danger';
        default:
            return 'info';
    }
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID');
};
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button label="Tambah Penawaran" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'penawaran_add' })" v-if="hasPermission('penawaran.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="filteredPenawaranData"
                :totalRecords="filteredTotal"
                :lazy="false"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} penawaran"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Penawaran</h4>
                        <div class="flex gap-2 items-center">
                            <Dropdown v-model="statusFilter" :options="statusOptions" optionLabel="label" optionValue="value" placeholder="Filter Status" class="w-40" showClear />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center">Data penawaran tidak ditemukan.</div>
                </template>
                <template #loading>
                    <div class="text-center">Memuat Data Penawaran. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="tanggal" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        {{ formatDate(slotProps.data.tanggal) }}
                    </template>
                </Column>

                <Column field="no_surat" header="No. Surat" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="perihal" header="Perihal" sortable style="min-width: 12rem; white-space: nowrap" />

                <Column field="client" header="Client" sortable style="min-width: 10rem; white-space: nowrap" />

                <Column field="pic" header="PIC" sortable style="min-width: 8rem; white-space: nowrap" />

                <Column field="status" header="Status" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status" :severity="getStatusSeverity(slotProps.data.status)" class="text-xs" />
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 10rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        <Button
                            icon="pi pi-eye"
                            outlined
                            rounded
                            severity="info"
                            class="p-button-text p-button-sm mr-2"
                            title="Lihat"
                            @click="router.push({ name: 'penawaran-view', params: { id: slotProps.data.id } })"
                            v-if="hasPermission('penawaran.view')"
                        />
                        <Button
                            icon="pi pi-pencil"
                            outlined
                            rounded
                            severity="success"
                            class="p-button-text p-button-sm mr-2"
                            title="Edit"
                            @click="router.push({ name: 'penawaran-edit', params: { id: slotProps.data.id } })"
                            v-if="hasPermission('penawaran.edit') && slotProps.data.is_active"
                        />
                        <Button icon="pi pi-print" outlined rounded severity="secondary" class="p-button-text p-button-sm mr-2" title="Print" @click="printPenawaran(slotProps.data.id)" v-if="hasPermission('penawaran.print')" />
                        <Button icon="pi pi-trash" outlined rounded severity="danger" class="p-button-text p-button-sm" title="Hapus" @click="confirmDelete(slotProps.data)" v-if="hasPermission('penawaran.delete') && slotProps.data.is_active" />
                        <span v-if="!slotProps.data.is_active" class="text-xs text-red-500">Nonaktif</span>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal Konfirmasi Hapus -->
        <Dialog
            :visible="showConfirm"
            :style="{ width: '450px' }"
            header="Konfirmasi Hapus"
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
                <span v-if="penawaranToDelete">
                    Apakah anda yakin ingin menghapus penawaran <b>{{ penawaranToDelete.no_surat }}</b
                    >?
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button label="Ya, Hapus" icon="pi pi-check" @click="onDelete" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>
