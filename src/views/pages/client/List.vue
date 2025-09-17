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
const toast = useToast();
const router = useRouter();
const client = ref({});
const deleteClientDialog = ref(false);
const sortField = ref('');
const sortOrder = ref(0);

const getData = async () => {
    loading.value = true;
    try {
        const params = {
            search: filters.value || '',
            page: pagination.value.page,
            per_page: pagination.value.rows
        };

        // Add sorting parameters if available
        if (sortField.value && sortField.value !== '') {
            // Try different parameter naming conventions that APIs commonly use
            params.sort_by = sortField.value; // Laravel style
            params.sort_field = sortField.value; // Generic style
            params.sortBy = sortField.value; // CamelCase style
            params.orderBy = sortField.value; // Alternative style

            params.sort_direction = sortOrder.value === 1 ? 'asc' : 'desc';
            params.sort_order = sortOrder.value === 1 ? 'asc' : 'desc';
            params.order = sortOrder.value === 1 ? 'asc' : 'desc';
            params.direction = sortOrder.value === 1 ? 'asc' : 'desc';

            // Debug logging
            console.log('Sorting params:', {
                sort_by: params.sort_by,
                sort_field: params.sort_field,
                sortBy: params.sortBy,
                orderBy: params.orderBy,
                sort_direction: params.sort_direction,
                sort_order: params.sort_order,
                order: params.order,
                direction: params.direction,
                sortField: sortField.value,
                sortOrder: sortOrder.value
            });
        }

        console.log('API Request URL:', '/clients');
        console.log('API Request Params:', params);

        let response = await apiClient.get('/clients', { params });

        console.log('API Response:', response.data);
        console.log('Response status:', response.status);

        // Debug log untuk melihat status client
        if (Array.isArray(response.data.data)) {
            console.log(
                'Status client yang diterima:',
                response.data.data.map((item) => ({
                    name: item.name,
                    status: item.status
                }))
            );
        }

        if (response && response.data) {
            // Handle both paginated and non-paginated responses
            let items = [];
            let total = 0;

            if (response.data.data && Array.isArray(response.data.data)) {
                // Paginated response
                items = response.data.data;
                total = response.data.total || response.data.meta?.total || items.length;
            } else if (Array.isArray(response.data)) {
                // Direct array response
                items = response.data;
                total = items.length;
            }

            // Map the data and filter out void status
            const mapped = items
                .filter((item) => (item.status || 'active') !== 'void')
                .map((item) => ({
                    id: item.id,
                    pic: item.pic_name || item.pic || '',
                    name: item.name || '',
                    phone: item.pic_phone || item.phone || '',
                    company: item.perusahaan || item.company || '',
                    domisili: item.domisili || '',
                    kategori: item.category || item.kategori || '',
                    status: item.status || 'active'
                }));

            // Client-side sorting if backend doesn't support it
            let sortedData = [...mapped];
            if (sortField.value && sortField.value !== '') {
                sortedData.sort((a, b) => {
                    const aVal = (a[sortField.value] || '').toString().toLowerCase();
                    const bVal = (b[sortField.value] || '').toString().toLowerCase();

                    if (sortOrder.value === 1) {
                        // ASC
                        return aVal.localeCompare(bVal);
                    } else {
                        // DESC
                        return bVal.localeCompare(aVal);
                    }
                });
                console.log('Client-side sorted data:', sortedData.slice(0, 3)); // Show first 3 items
            }

            clientData.value = sortedData;
            clientTotal.value = total;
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
    console.log('Sort field:', event.sortField);
    console.log('Sort order:', event.sortOrder);

    // Update sorting state
    sortField.value = event.sortField || '';
    sortOrder.value = event.sortOrder || 0;

    // Reset to first page when sorting
    pagination.value.page = 1;

    // Fetch data with new sort
    getData();
};

const onPage = (event) => {
    console.log('Page event:', event);
    // PrimeVue pagination is 0-based, but API might be 1-based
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
        // Hard delete: mengubah status menjadi void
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

            // Refresh data after successful delete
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

// Watch for filter changes with debounce
let debounceTimer = null;
watch(filters, (newValue, oldValue) => {
    // Clear existing timer
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }

    // Set new timer for debounced search
    debounceTimer = setTimeout(() => {
        pagination.value.page = 1; // Reset to first page when searching
        getData();
    }, 300); // 300ms debounce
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
                                <InputText v-model="filters" placeholder="Cari nama/perusahaan client..." class="w-full md:w-auto" />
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

                <Column field="pic" header="PIC" sortable style="min-width: 10rem" sortField="pic">
                    <template #body="slotProps">
                        <span :title="slotProps.data.pic">{{ slotProps.data.pic || '-' }}</span>
                    </template>
                </Column>

                <Column field="name" header="Nama" sortable style="min-width: 12rem" sortField="name">
                    <template #body="slotProps">
                        <span :title="slotProps.data.name">{{ slotProps.data.name || '-' }}</span>
                    </template>
                </Column>

                <Column field="phone" header="No HP" sortable style="min-width: 10rem" sortField="phone">
                    <template #body="slotProps">
                        <span :title="slotProps.data.phone">{{ slotProps.data.phone || '-' }}</span>
                    </template>
                </Column>

                <Column field="company" header="Perusahaan" sortable style="min-width: 12rem" sortField="company">
                    <template #body="slotProps">
                        <span :title="slotProps.data.company">{{ slotProps.data.company || '-' }}</span>
                    </template>
                </Column>

                <Column field="domisili" header="Domisili" sortable style="min-width: 10rem" sortField="domisili">
                    <template #body="slotProps">
                        <span :title="slotProps.data.domisili">{{ slotProps.data.domisili || '-' }}</span>
                    </template>
                </Column>

                <Column field="kategori" header="Kategori" sortable style="min-width: 10rem" sortField="kategori">
                    <template #body="slotProps">
                        <span :title="slotProps.data.kategori">{{ slotProps.data.kategori || '-' }}</span>
                    </template>
                </Column>

                <Column field="status" header="Status" style="min-width: 8rem" :sortable="false">
                    <template #body="slotProps">
                        <Tag v-if="slotProps.data.status === 'active'" value="Active" severity="success" class="text-xs" />
                        <Tag v-else-if="slotProps.data.status === 'inactive'" value="Inactive" severity="danger" class="text-xs" />
                        <Tag v-else-if="slotProps.data.status === 'void'" value="Void" severity="info" class="text-xs" />
                        <Tag v-else :value="slotProps.data.status || 'Unknown'" severity="info" class="text-xs" />
                    </template>
                </Column>

                <Column header="Aksi" style="min-width: 10rem" :sortable="false">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-pencil" outlined rounded severity="success" size="small" v-tooltip.top="'Edit Client'" @click="router.push({ name: 'client_edit', params: { id: slotProps.data.id } })" />
                            <Button icon="pi pi-trash" outlined rounded severity="danger" size="small" v-tooltip.top="'Nonaktifkan Client'" @click="confirmDelete(slotProps.data)" />
                        </div>
                    </template>
                </Column>
            </DataTable>

            <!-- Delete Confirmation Dialog -->
            <Dialog v-model:visible="deleteClientDialog" :style="{ width: '450px' }" header="Konfirmasi Void" :modal="true" :closable="true" @hide="deleteClientDialog = false">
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
                    <Button :label="deleting ? 'Mohon Tunggu...' : 'Ya, Void'" icon="pi pi-check" severity="danger" @click="deleteClient(client.id)" :disabled="deleting" :loading="deleting" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
