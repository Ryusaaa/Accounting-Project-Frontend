<script setup>
import apiClient from '@/axios';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Toolbar from 'primevue/toolbar';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const pagination = ref({ page: 1, rows: 10 });
const filters = ref('');
const clientData = ref([]);
const clientTotal = ref(0);
const loading = ref(false);
const deleting = ref(false);
const updatingStatus = ref({});
const toast = useToast();
const router = useRouter();
const client = ref({});
const deleteClientDialog = ref(false);
const sortField = ref('name');  // ← DEFAULT SORT
const sortOrder = ref(1);       // ← DEFAULT ASCENDING

const updateClientStatus = async (clientId, newStatus) => {
    updatingStatus.value[clientId] = true;

    try {
        const endpoint = newStatus === 'active' ? 'set-active' : 'set-inactive';
        const response = await apiClient.patch(`/clients/${clientId}/${endpoint}`);

        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Status Updated',
                detail: `Status client berhasil diubah ke ${newStatus === 'active' ? 'Aktif' : 'Tidak Aktif'}`,
                life: 3000
            });
            await getData();
        }
    } catch (error) {
        console.error('Error updating client status:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memperbarui status client',
            life: 3000
        });
        await getData();
    } finally {
        delete updatingStatus.value[clientId];
    }
};

const toggleStatus = (clientData) => {
    if (updatingStatus.value[clientData.id]) return;

    const newStatus = clientData.status === 'active' ? 'inactive' : 'active';
    updateClientStatus(clientData.id, newStatus);
};

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value || '',
            page: pagination.value.page,
            per_page: pagination.value.rows
        };

        // Add sorting parameters
        if (sortField.value && sortOrder.value !== 0) {
            params.sort_by = sortField.value;
            params.sort_direction = sortOrder.value === 1 ? 'asc' : 'desc';
        }

        console.log('API Request Params:', params);

        const response = await apiClient.get('/clients', { params });

        console.log('API Response:', response.data);

        if (response?.data) {
            let items = [];
            let total = 0;

            // Handle paginated response
            if (response.data.data && Array.isArray(response.data.data)) {
                items = response.data.data;
                total = response.data.total || 0;
            } else if (Array.isArray(response.data)) {
                items = response.data;
                total = items.length;
            }

            // Map and filter data
            const mappedData = items
                .map((item) => ({
                    id: item.id,
                    pic: item.pic_name || item.pic || '',
                    name: item.name || '',
                    phone: item.pic_phone || item.phone || '',
                    company: item.perusahaan || item.company || '',
                    domisili: item.domisili || '',
                    kategori: item.category || item.kategori || '',
                    npwp: item.npwp || '',      // ← TAMBAHAN
                    nik: item.nik || '',        // ← TAMBAHAN
                    status: item.status || 'active'
                }))
                .filter((item) => item.status !== 'void');

            clientData.value = mappedData;
            clientTotal.value = total;

            console.log('Mapped data count:', mappedData.length);
            console.log('Total from API:', total);
        } else {
            clientData.value = [];
            clientTotal.value = 0;
        }
    } catch (error) {
        console.error('Error fetching clients:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memuat data Client',
            life: 3000
        });
        clientData.value = [];
        clientTotal.value = 0;
    } finally {
        loading.value = false;
    }
};

const onSort = (event) => {
    console.log('Sort event received:', event);
    
    sortField.value = event.sortField || '';
    sortOrder.value = event.sortOrder || 0;
    
    // Reset to first page when sorting
    pagination.value.page = 1;
    
    getData();
};

const onPage = (event) => {
    console.log('Page event:', event);
    pagination.value.page = event.page + 1;
    pagination.value.rows = event.rows;
    getData();
};

const confirmDelete = (selected) => {
    client.value = selected;
    deleteClientDialog.value = true;
};

const deleteClient = async (id) => {
    if (!id) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'ID Client tidak valid',
            life: 3000
        });
        return;
    }

    deleting.value = true;
    try {
        const response = await apiClient.delete(`/clients/${id}`);
        if (response.status === 200 || response.status === 204) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Client berhasil di-Void!',
                life: 3000
            });
            deleteClientDialog.value = false;
            client.value = {};
            await getData();
        }
    } catch (error) {
        console.error('Error deleting client:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menonaktifkan Client',
            life: 3000
        });
    } finally {
        deleting.value = false;
    }
};

// Debounced search
let debounceTimer = null;
watch(filters, (newValue) => {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(() => {
        pagination.value.page = 1;
        getData();
    }, 300);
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
                    <Button label="Tambah Baru" icon="pi pi-plus" class="mr-2" @click="router.push({ name: 'client_add' })" />
                </template>
            </Toolbar>

            <DataTable
                :value="clientData"
                :totalRecords="clientTotal"
                :lazy="true"
                :loading="loading"
                dataKey="id"
                :paginator="true"
                :rows="pagination.rows"
                :first="(pagination.page - 1) * pagination.rows"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 20, 50]"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} client"
                :sortField="sortField"
                :sortOrder="sortOrder"
                @sort="onSort"
                @page="onPage"
                removableSort
                sortMode="single"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Daftar Client</h4>
                        <div class="flex gap-2 items-center">
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search" />
                                </InputIcon>
                                <InputText v-model="filters" placeholder="Cari nama/perusahaan/NPWP/NIK..." class="w-full md:w-auto" />
                            </IconField>
                        </div>
                    </div>
                </template>

                <template #empty>
                    <div class="text-center py-8">
                        <i class="pi pi-info-circle text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600 mb-2">Data Client tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>

                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400 mb-2"></i>
                        <p>Memuat Data Client. Mohon tunggu...</p>
                    </div>
                </template>

                <Column header="No." style="min-width: 4rem" :sortable="false">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + (pagination.page - 1) * pagination.rows }}
                    </template>
                </Column>

                <Column field="pic" header="PIC" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <span :title="slotProps.data.pic">{{ slotProps.data.pic || '-' }}</span>
                    </template>
                </Column>

                <Column field="name" header="Nama" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span :title="slotProps.data.name">{{ slotProps.data.name || '-' }}</span>
                    </template>
                </Column>

                <Column field="phone" header="No HP" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <span :title="slotProps.data.phone">{{ slotProps.data.phone || '-' }}</span>
                    </template>
                </Column>

                <Column field="company" header="Perusahaan" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <span :title="slotProps.data.company">{{ slotProps.data.company || '-' }}</span>
                    </template>
                </Column>

                <Column field="domisili" header="Domisili" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <span :title="slotProps.data.domisili">{{ slotProps.data.domisili || '-' }}</span>
                    </template>
                </Column>

                <Column field="kategori" header="Kategori" sortable style="min-width: 10rem">
                    <template #body="slotProps">
                        <span :title="slotProps.data.kategori">{{ slotProps.data.kategori || '-' }}</span>
                    </template>
                </Column>

                <!-- KOLOM BARU: NPWP/NIK -->
                <Column field="npwp" header="NPWP/NIK" sortable style="min-width: 12rem">
                    <template #body="slotProps">
                        <div class="flex flex-col gap-1">
                            <span v-if="slotProps.data.npwp" class="text-sm">
                                <strong>NPWP:</strong> {{ slotProps.data.npwp }}
                            </span>
                            <span v-if="slotProps.data.nik" class="text-sm">
                                <strong>NIK:</strong> {{ slotProps.data.nik }}
                            </span>
                            <span v-if="!slotProps.data.npwp && !slotProps.data.nik" class="text-gray-400">-</span>
                        </div>
                    </template>
                </Column>

                <Column field="status" header="Status" style="min-width: 7rem" :sortable="false">
                    <template #body="slotProps">
                        <div class="flex items-center gap-3">
                            <!-- Status Tag for Void -->
                            <Tag v-if="slotProps.data.status === 'void'" value="Void" severity="danger" class="text-xs font-semibold px-3 py-1" />

                            <!-- Interactive Toggle Switch -->
                            <div v-if="slotProps.data.status !== 'void'" class="relative">
                                <button
                                    @click="toggleStatus(slotProps.data)"
                                    :disabled="updatingStatus[slotProps.data.id]"
                                    :class="[
                                        'relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                                        slotProps.data.status === 'active' ? 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200' : 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200',
                                        updatingStatus[slotProps.data.id] ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'
                                    ]"
                                    :title="updatingStatus[slotProps.data.id] ? 'Updating...' : `Click to ${slotProps.data.status === 'active' ? 'deactivate' : 'activate'}`"
                                >
                                    <span
                                        :class="[
                                            'inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ease-in-out shadow-md',
                                            slotProps.data.status === 'active' ? 'translate-x-6' : 'translate-x-1',
                                            updatingStatus[slotProps.data.id] ? 'animate-pulse' : ''
                                        ]"
                                    >
                                        <i v-if="updatingStatus[slotProps.data.id]" class="pi pi-spin pi-spinner text-xs text-gray-400 absolute inset-0 flex items-center justify-center" style="font-size: 8px"></i>
                                        <i v-else-if="slotProps.data.status === 'active'" class="pi pi-check text-xs text-green-600 absolute inset-0 flex items-center justify-center font-bold" style="font-size: 8px"></i>
                                        <i v-else class="pi pi-times text-xs text-red-600 absolute inset-0 flex items-center justify-center font-bold" style="font-size: 8px"></i>
                                    </span>
                                </button>

                                <div class="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-xs font-medium whitespace-nowrap">
                                    <span v-if="updatingStatus[slotProps.data.id]" class="text-gray-500 animate-pulse"> Updating... </span>
                                    <span v-else-if="slotProps.data.status === 'active'" class="text-green-600 font-semibold"> Active </span>
                                    <span v-else class="text-red-600 font-semibold"> Inactive </span>
                                </div>
                            </div>
                        </div>
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 10rem" :sortable="false">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button
                                icon="pi pi-pencil"
                                outlined
                                rounded
                                severity="success"
                                size="small"
                                v-tooltip.top="'Edit Client'"
                                @click="router.push({ name: 'client_edit', params: { id: slotProps.data.id } })"
                                class="hover:scale-105 transition-transform duration-200"
                            />
                            <Button icon="pi pi-trash" outlined rounded severity="danger" size="small" v-tooltip.top="'Menghapus Client'" @click="confirmDelete(slotProps.data)" class="hover:scale-105 transition-transform duration-200" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <!-- Delete Confirmation Dialog -->
            <Dialog v-model:visible="deleteClientDialog" :style="{ width: '450px' }" header="Konfirmasi Hapus" :modal="true" :closable="true" @hide="deleteClientDialog = false">
                <div class="flex items-center gap-4">
                    <i class="pi pi-exclamation-triangle !text-3xl text-orange-500" />
                    <span v-if="client">
                        Apakah anda yakin ingin Void Client
                        <b>{{ client.name }}</b
                        >?
                        <br />
                        <small class="text-gray-600"> Client yang di-Void tidak akan muncul dalam daftar dan tidak dapat digunakan kembali. </small>
                    </span>
                </div>
                <template #footer>
                    <Button label="Tidak, Batalkan" icon="pi pi-times" text @click="deleteClientDialog = false" :disabled="deleting" />
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Hapus'" icon="pi pi-check" severity="danger" @click="deleteClient(client.id)" :disabled="deleting" :loading="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>

<style scoped>
button:not(:disabled):hover {
    transform: translateY(-1px);
}

button:not(:disabled):active {
    transform: translateY(0);
}

.shadow-green-200 {
    --tw-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.2), 0 4px 6px -2px rgba(34, 197, 94, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.shadow-red-200 {
    --tw-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.2), 0 4px 6px -2px rgba(239, 68, 68, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
</style>