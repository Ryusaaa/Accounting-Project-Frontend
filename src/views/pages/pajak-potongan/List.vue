<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #end>
                    <Button 
                        label="Tambah Pajak Potongan" 
                        icon="pi pi-plus" 
                        class="mr-2" 
                        @click="router.push('/pajak-potongan/add')" 
                        v-if="hasPermission('pajak-potongan.add')" 
                    />
                </template>
            </Toolbar>

            <DataTable
                :value="pajakPotonganData"
                :totalRecords="pajakPotonganTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} baris"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Pajak Potongan</h4>
                        <div class="flex flex-wrap gap-2 items-center">
                            <Dropdown
                                v-model="statusFilter"
                                :options="[
                                    { label: 'Semua Status', value: 'all' },
                                    { label: 'Unvalidated', value: 'unvalidated' },
                                    { label: 'Validated', value: 'validated' },
                                    { label: 'Void', value: 'void' }
                                ]"
                                optionLabel="label"
                                optionValue="value"
                                placeholder="Filter Status"
                                class="w-48"
                            />
                            <IconField>
                                <InputIcon><i class="pi pi-search" /></InputIcon>
                                <InputText v-model="filters" placeholder="Search..." />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-4">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">Data Pajak Potongan tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>

                <template #loading>
                    <div class="text-center">Memuat Data Pajak Potongan. Mohon tunggu...</div>
                </template>

                <Column header="No." style="min-width: 3rem; text-align: center; white-space: nowrap">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="tanggal_potongan" header="Tanggal" sortable style="min-width: 7rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            {{ slotProps.data.tanggal_potongan ? new Date(slotProps.data.tanggal_potongan).toLocaleDateString('id-ID') : '-' }}
                        </div>
                    </template>
                </Column>

                <Column field="invoice" header="Invoice" sortable style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-medium">
                                {{ slotProps.data.invoice?.no_invoice || '-' }}
                            </span>
                        </div>
                    </template>
                </Column>

                <Column field="jumlah_potongan" header="Jumlah Potongan" sortable style="min-width: 9rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <span class="font-semibold text-orange-600 dark:text-orange-400">
                                {{ formatCurrency(slotProps.data.jumlah_potongan) }}
                            </span>
                        </div>
                    </template>
                </Column>

                <Column field="account" header="COA" sortable style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <div v-if="slotProps.data.account" class="flex flex-col">
                                <span class="font-medium">{{ slotProps.data.account.name }}</span>
                                <span class="text-xs text-gray-500 dark:text-gray-400">{{ slotProps.data.account.code }}</span>
                            </div>
                            <span v-else>-</span>
                        </div>
                    </template>
                </Column>

                <Column field="client" header="Customer" sortable style="min-width: 12rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <div v-if="slotProps.data.client" class="flex flex-col">
                                <span class="font-medium">{{ slotProps.data.client.name }}</span>
                            </div>
                            <span v-else>-</span>
                        </div>
                    </template>
                </Column>

                <Column header="Status" style="min-width: 6rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="text-left">
                            <Tag :value="statusLabels[slotProps.data.status] || slotProps.data.status" :severity="statusSeverity[slotProps.data.status] || 'info'" />
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 10rem; white-space: nowrap">
                    <template #body="slotProps">
                        <div class="flex items-center gap-2">
                            <!-- Button Lihat - Selalu Muncul -->
                            <Button
                                icon="pi pi-eye"
                                outlined
                                rounded
                                severity="info"
                                class="p-button-sm"
                                title="Lihat Detail"
                                @click="router.push(`/pajak-potongan/${slotProps.data.id}/detail`)"
                                v-if="hasPermission('pajak-potongan.view')"
                            />
                            
                            <!-- Actions untuk Status Unvalidated -->
                            <template v-if="slotProps.data.status === 'unvalidated'">
                                <Button
                                    icon="pi pi-pencil"
                                    outlined
                                    rounded
                                    severity="warning"
                                    class="p-button-sm"
                                    title="Edit"
                                    @click="router.push(`/pajak-potongan/${slotProps.data.id}/edit`)"
                                    v-if="hasPermission('pajak-potongan.edit')"
                                />
                                <Button
                                    icon="pi pi-check"
                                    outlined
                                    rounded
                                    severity="success"
                                    class="p-button-sm"
                                    title="Validasi"
                                    @click="confirmValidate(slotProps.data)"
                                    v-if="hasPermission('pajak-potongan.edit')"
                                />
                                <Button
                                    icon="pi pi-trash"
                                    outlined
                                    rounded
                                    severity="danger"
                                    class="p-button-sm"
                                    title="Hapus"
                                    @click="confirmDeactivate(slotProps.data)"
                                    v-if="hasPermission('pajak-potongan.delete')"
                                />
                            </template>
                            
                            <!-- Actions untuk Status Validated -->
                            <template v-if="slotProps.data.status === 'validated'">
                                <Button
                                    icon="pi pi-ban"
                                    outlined
                                    rounded
                                    severity="danger"
                                    class="p-button-sm"
                                    title="Void / Batalkan"
                                    @click="confirmDeactivate(slotProps.data)"
                                    v-if="hasPermission('pajak-potongan.delete')"
                                />
                            </template>
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Modal Konfirmasi Nonaktif/Void -->
        <Dialog v-model:visible="showConfirm" :style="{ width: '450px' }" header="Konfirmasi" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-exclamation-triangle !text-3xl text-red-500" />
                <span v-if="potonganToDeactivate">
                    <template v-if="potonganToDeactivate.status === 'validated'">
                        Apakah anda yakin ingin <b>membatalkan (VOID)</b> pajak potongan ini?
                        <br /><small class="text-gray-500">Status invoice akan kembali Unpaid jika belum lunas total.</small>
                    </template>
                    <template v-else>
                        Apakah anda yakin ingin <b>menghapus</b> pajak potongan ini?
                    </template>
                </span>
            </div>
            <template #footer>
                <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="showConfirm = false" />
                <Button 
                    :label="potonganToDeactivate?.status === 'validated' ? 'Ya, Void Transaksi' : 'Ya, Hapus'" 
                    icon="pi pi-check" 
                    severity="danger" 
                    @click="onDeactivate" 
                    :disabled="loading" 
                />
            </template>
        </Dialog>

        <!-- Modal Konfirmasi Validasi -->
        <Dialog v-model:visible="showConfirmValidate" :style="{ width: '450px' }" header="Konfirmasi Validasi" :modal="true" :closable="true">
            <div class="flex items-center gap-4">
                <i class="pi pi-check-circle text-3xl text-green-500" />
                <span v-if="potonganToValidate">
                    Apakah anda yakin ingin memvalidasi pajak potongan ini?
                    <br />
                    <small class="text-gray-500">Jurnal akan dibuat otomatis dan nilai invoice akan berkurang.</small>
                </span>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="showConfirmValidate = false" />
                <Button label="Ya, Validasi" icon="pi pi-check" severity="success" @click="onValidate" :disabled="loading" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';


const statusLabels = {
    validated: 'Validated',
    unvalidated: 'Unvalidated',
    void: 'Void'
};

const statusSeverity = {
    validated: 'success',
    unvalidated: 'info',
    void: 'danger'
};

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const statusFilter = ref('all');
const pajakPotonganData = ref([]);
const pajakPotonganTotal = ref(0);
const loading = ref(false);
const toast = useToast();
const router = useRouter();

const sortField = ref('tanggal_potongan');
const sortOrder = ref(-1);

const showConfirm = ref(false);
const showConfirmValidate = ref(false);
const potonganToDeactivate = ref(null);
const potonganToValidate = ref(null);

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount || 0);
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value || undefined,
            page: pagination.value.page,
            per_page: pagination.value.rows,
            status: statusFilter.value !== 'all' ? statusFilter.value : undefined,
            with: ['invoice', 'client', 'account']
        };

        if (sortField.value) {
            params.sort_by = sortField.value;
            params.sort_order = sortOrder.value === 1 ? 'asc' : 'desc';
        }

        const response = await apiClient.get('/pajak-potongan', { params });

        if (response.data.data) {
            pajakPotonganData.value = response.data.data;
            pajakPotonganTotal.value = response.data.total || response.data.data.length;
        } else if (Array.isArray(response.data)) {
            pajakPotonganData.value = response.data;
            pajakPotonganTotal.value = response.data.length;
        } else {
            pajakPotonganData.value = [response.data];
            pajakPotonganTotal.value = 1;
        }
    } catch (error) {
        console.error('Error fetching data:', error);
        pajakPotonganData.value = [];
        pajakPotonganTotal.value = 0;
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `Gagal memuat data pajak potongan: ${error.response?.data?.message || error.message}`,
            life: 5000
        });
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

let searchTimeout = null;
watch([filters, statusFilter], () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        getData();
    }, 300);
}, { deep: true });

onMounted(() => {
    getData();
});

// PERUBAHAN: Hapus no_transaksi dari fungsi ini
const confirmDeactivate = (potongan) => {
    potonganToDeactivate.value = {
        id: potongan.id,
        status: potongan.status
    };
    showConfirm.value = true;
};

// PERUBAHAN: Hapus no_transaksi dari fungsi ini
const confirmValidate = (potongan) => {
    potonganToValidate.value = {
        id: potongan.id
    };
    showConfirmValidate.value = true;
};

const onDeactivate = async () => {
    if (!potonganToDeactivate.value?.id) return;
    try {
        await apiClient.delete(`/pajak-potongan/${potonganToDeactivate.value.id}`);

        const message = potonganToDeactivate.value.status === 'validated'
            ? 'Pajak potongan berhasil di-void'
            : 'Pajak potongan berhasil dihapus';

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: message,
            life: 2000
        });
        getData();
    } catch (error) {
        console.error('Error processing pajak potongan:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || error.message || 'Gagal memproses pajak potongan',
            life: 3000
        });
    } finally {
        showConfirm.value = false;
        potonganToDeactivate.value = null;
    }
};

const onValidate = async () => {
    if (!potonganToValidate.value?.id) return;
    try {
        await apiClient.patch(`/pajak-potongan/${potonganToValidate.value.id}/validate`);
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Pajak potongan berhasil divalidasi',
            life: 2000
        });
        showConfirmValidate.value = false;
        potonganToValidate.value = null;
        getData();
    } catch (error) {
        console.error('Error validating pajak potongan:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memvalidasi pajak potongan',
            life: 3000
        });
    }
};
</script>