<!-- eslint-disable prettier/prettier -->
<!-- eslint-disable prettier/prettier -->
<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const rows = ref(10);
const first = ref(0);
const filters = ref('');
const configData = ref([]);
const configTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const toast = useToast();
const router = useRouter();
const config = ref({});
const deleteConfigDialog = ref(false);

// Sorting variables
const sortField = ref('nama');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

// Computed properties
const hasActiveFilters = computed(() => {
    return !!filters.value;
});

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value,
            active: true,
            page: Math.floor(first.value / rows.value) + 1,
            rows: rows.value,
            sortField: sortField.value,
            sortOrder: sortOrder.value
        };

        const response = await apiClient.get('/config-jurnal-moduls', { params });
        configData.value = response?.data?.data || [];
        configTotal.value = response?.data?.total || 0;
    } catch (error) {
        console.error('Error loading config jurnal:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data konfigurasi jurnal',
            life: 3000
        });
        configData.value = [];
        configTotal.value = 0;
    } finally {
        loading.value = false;
    }
};

// Handler untuk event sorting
const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    first.value = 0; // Reset ke halaman pertama saat sorting
    getData();
};

// Handler untuk event pagination
const onPage = (event) => {
    first.value = event.first;
    rows.value = event.rows;
    getData();
};

const confirmDelete = (selected) => {
    config.value = selected;
    deleteConfigDialog.value = true;
};

const deleteConfig = async (id) => {
    deleting.value = true;
    try {
        const response = await apiClient.delete(`/config-jurnal-moduls/${id}`);
        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Konfigurasi jurnal berhasil dihapus!',
                life: 3000
            });
            deleteConfigDialog.value = false;
            config.value = {};
            getData();
        }
    } catch (error) {
        console.error('Error deleting config jurnal:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menghapus konfigurasi jurnal',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

const openUrl = (url) => {
    if (url) {
        window.open(url, '_blank');
    }
};

const resetFilters = () => {
    filters.value = '';
    first.value = 0;
    getData();
};



// Watchers
watch(filters, () => {
    first.value = 0; // Reset to first page when filter changes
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
                    <Button label="Tambah Baru" icon="pi pi-plus" @click="router.push({ name: 'config-jurnal-per-modul_add' })" v-if="hasPermission('config-jurnal-per-modul.add')" />
                </template>
            </Toolbar>

            <DataTable
                :value="configData"
                :totalRecords="configTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="rows"
                :first="first"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[10, 20, 50, 100]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} konfigurasi"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <!-- Minimal Header -->
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="m-0 text-xl font-semibold">Config Jurnal Per Modul</h4>

                        <!-- Compact Filter Row -->
                        <div class="flex items-center gap-3">
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Cari nama/kode modul..." class="w-64" />
                            </IconField>
                        </div>
                    </div>

                    <!-- Active Filters Indicator (Compact) -->
                    <div v-if="hasActiveFilters" class="mb-3 flex items-center gap-2 text-sm text-gray-600">
                        <i class="pi pi-filter text-xs"></i>
                        <span>Filter aktif</span>
                        <Button label="Reset" text size="small" class="p-0 h-auto text-xs underline" @click="resetFilters" />
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <h5 class="text-gray-600 mb-2">
                            {{ hasActiveFilters ? 'Tidak ada konfigurasi yang sesuai dengan filter' : 'Data konfigurasi tidak ditemukan' }}
                        </h5>
                        <p class="text-sm text-gray-400 mb-4">
                            {{ hasActiveFilters ? 'Coba ubah atau reset filter untuk melihat lebih banyak data' : 'Belum ada konfigurasi jurnal yang ditambahkan ke sistem' }}
                        </p>
                        <Button v-if="hasActiveFilters" label="Reset Filter" outlined severity="secondary" @click="resetFilters" />
                    </div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + first }}
                    </template>
                </Column>

                <Column field="nama" header="Nama Modul" :sortable="true" style="min-width: 16rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium">{{ slotProps.data.nama }}</div>
                    </template>
                </Column>

                <Column field="kode" header="Kode Modul" :sortable="true" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium text-center">{{ slotProps.data.kode }}</div>
                    </template>
                </Column>

                <Column field="url" header="URL" :sortable="true" style="min-width: 20rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="font-medium text-blue-600 hover:text-blue-800 cursor-pointer" @click="openUrl(slotProps.data.url)">
                            {{ slotProps.data.url }}
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 8rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button
                                v-if="hasPermission('config-jurnal-per-modul.edit')"
                                icon="pi pi-pencil"
                                outlined
                                rounded
                                size="small"
                                severity="warning"
                                @click="router.push({ name: 'config-jurnal-per-modul_edit', params: { id: slotProps.data.id } })"
                                v-tooltip="'Edit'"
                            />
                            <Button v-if="hasPermission('config-jurnal-per-modul.delete')" icon="pi pi-trash" outlined rounded size="small" severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip="'Hapus'" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <!-- Delete Confirmation Dialog -->
            <Dialog v-model:visible="deleteConfigDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="config">
                        Apakah anda yakin ingin menghapus konfigurasi <b>{{ config.nama }}</b
                        >?
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteConfigDialog = false" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Hapus'" icon="pi pi-check" @click="deleteConfig(config.id)" :disabled="deleting" severity="danger" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

<style scoped>
/* Responsive improvements */
@media (max-width: 768px) {
    .card {
        padding: 1rem;
    }

    :deep(.p-datatable .p-datatable-header) {
        padding: 0.75rem;
    }

    .flex.items-center.gap-3 {
        flex-direction: column;
        align-items: stretch;
        gap: 0.75rem;
    }

    .flex.items-center.gap-3 > * {
        width: 100%;
    }

    .flex.items-center.justify-between {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }
}

/* Clean minimalist styling */
:deep(.p-datatable .p-datatable-header) {
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 1rem;
}

/* Active filter button styling */
.text-blue-600 {
    color: #2563eb !important;
}

/* Card styling */
.card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
}

/* Custom button styling */
:deep(.p-button.bg-sky-500) {
    background-color: #0ea5e9 !important;
    border-color: #0ea5e9 !important;
}

:deep(.p-button.bg-sky-500:hover) {
    background-color: #0284c7 !important;
    border-color: #0284c7 !important;
}

:deep(.p-button.bg-green-500) {
    background-color: #22c55e !important;
    border-color: #22c55e !important;
}

:deep(.p-button.bg-green-500:hover) {
    background-color: #16a34a !important;
    border-color: #16a34a !important;
}

/* URL link styling */
.text-blue-600:hover {
    text-decoration: underline;
}
</style>
