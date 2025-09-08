<template>
    <div class="flex">
        <div class="card w-full">
            <header class="mb-6">
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Penawaran</div>
            </header>

            <div v-if="errorMessage" class="bg-red-100 text-red-700 p-3 rounded mb-4">
                {{ errorMessage }}
            </div>

            <div class="grid gap-6 w-full max-w-4xl">
                <!-- Tipe Penawaran -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Tipe Penawaran</label>
                    <div class="flex gap-4">
                        <label class="flex items-center gap-2">
                            <input type="radio" value="DIM" v-model="form.type" class="text-blue-600" />
                            <span>DIM</span>
                        </label>
                        <label class="flex items-center gap-2">
                            <input type="radio" value="DMT" v-model="form.type" class="text-blue-600" />
                            <span>DMT</span>
                        </label>
                    </div>
                </div>

                <!-- No Surat -->
                <div class="flex flex-col">
                    <label class="mb-2 font-medium">No Surat</label>
                    <InputText v-model="form.number" placeholder="No. Surat" class="w-full" />
                    <small class="text-red-500 mt-1">Generate otomatis jika dikosongkan.</small>
                </div>

                <!-- Perihal -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Perihal</label>
                    <InputText v-model="form.perihal" placeholder="Perihal" class="w-full" />
                    <span v-if="fieldErrors.perihal" class="text-red-500 text-xs mt-1">{{ fieldErrors.perihal }}</span>
                </div>

                <!-- Lampiran -->
                <div class="flex flex-col">
                    <label class="mb-2 font-medium">Lampiran</label>
                    <InputText v-model="form.lampiran" placeholder="Lampiran" class="w-full" />
                    <small class="text-gray-500 mt-1">Pisahkan dengan koma (,)</small>
                </div>

                <!-- Tanggal Terbit -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Tanggal Terbit</label>
                    <Calendar v-model="form.tanggal_terbit" dateFormat="dd-mm-yy" showIcon class="w-full" />
                    <span v-if="fieldErrors.tanggal_terbit" class="text-red-500 text-xs mt-1">{{ fieldErrors.tanggal_terbit }}</span>
                </div>

                <!-- Client - Changed to Modal -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Client</label>
                    <div class="flex gap-2 items-center">
                        <InputText v-model="form.client_name" placeholder="Pilih Client" readonly class="w-full" />

                        <Button icon="pi pi-search" size="small" @click="openClientModal" />
                    </div>
                    <span v-if="fieldErrors.client_id" class="text-red-500 text-xs mt-1">{{ fieldErrors.client_id }}</span>
                </div>

                <!-- PIC & No HP -->
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col">
                        <label class="mb-2 font-medium">PIC</label>
                        <InputText v-model="form.pic_name" placeholder="PIC" class="w-full bg-gray-100" readonly />
                    </div>
                    <div class="flex flex-col">
                        <label class="mb-2 font-medium">No HP</label>
                        <InputText v-model="form.pic_phone" placeholder="No HP" class="w-full bg-gray-100" readonly />
                    </div>
                </div>

                <!-- Nama Project -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Nama Project</label>
                    <InputText v-model="form.project_name" placeholder="Nama Project" class="w-full" />
                    <span v-if="fieldErrors.project_name" class="text-red-500 text-xs mt-1">{{ fieldErrors.project_name }}</span>
                </div>

                <!-- Task -->
                <div class="flex flex-col">
                    <div class="flex justify-between items-center mb-4">
                        <label class="required font-medium">Task</label>
                        <Button label="Tambah Task" icon="pi pi-plus" size="small" @click="addTask" />
                    </div>

                    <div class="border rounded overflow-hidden">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-100">
                                <tr>
                                    <th class="p-3 text-left font-medium">No.</th>
                                    <th class="p-3 text-left font-medium">Task</th>
                                    <th class="p-3 text-left font-medium">Estimasi Waktu</th>
                                    <th class="p-3 text-left font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(task, idx) in form.tasks" :key="idx" class="border-t">
                                    <td class="p-3">{{ idx + 1 }}</td>
                                    <td class="p-3">
                                        <InputText v-model="task.task" placeholder="Task" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="task.estimasi_waktu" placeholder="Estimasi" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <Button icon="pi pi-trash" severity="danger" size="small" text rounded @click="removeTask(idx)" />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <span v-if="fieldErrors.tasks" class="text-red-500 text-xs mt-1">{{ fieldErrors.tasks }}</span>
                </div>

                <!-- Besaran Biaya -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Besaran Biaya (Rp.)</label>
                    <InputNumber v-model="form.biaya" :min="0" mode="currency" currency="IDR" locale="id-ID" class="w-full" placeholder="Besaran Biaya" />
                    <span v-if="fieldErrors.biaya" class="text-red-500 text-xs mt-1">{{ fieldErrors.biaya }}</span>
                </div>

                <!-- Terbilang -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Terbilang</label>
                    <InputText v-model="form.terbilang" placeholder="Terbilang" class="w-full" />
                    <span v-if="fieldErrors.terbilang" class="text-red-500 text-xs mt-1">{{ fieldErrors.terbilang }}</span>
                </div>

                <!-- Detail Pekerjaan -->
                <div class="flex flex-col">
                    <div class="flex justify-between items-center mb-4">
                        <label class="required font-medium text-gray-700">Detail Pekerjaan</label>
                        <Button label="+ Tambah Pekerjaan" class="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded border-0" size="small" @click="addDetail" />
                    </div>

                    <!-- Table Container -->
                    <div class="border border-gray-300 rounded-lg overflow-hidden bg-white">
                        <!-- Table Header -->
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300">
                            <div class="col-span-1 p-3 border-r border-gray-300 text-center font-medium text-gray-700">No.</div>
                            <div class="col-span-3 p-3 border-r border-gray-300 text-left font-medium text-gray-700">Modul</div>
                            <div class="col-span-1 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Qty.</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Satuan</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Biaya</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Total</div>
                            <div class="col-span-1 p-3 text-center font-medium text-gray-700">Aksi</div>
                        </div>

                        <!-- Table Body -->
                        <div v-for="(job, idx) in form.details" :key="idx" class="grid grid-cols-12 border-b border-gray-200 hover:bg-gray-50">
                            <div class="col-span-1 p-3 border-r border-gray-300 text-center flex items-center justify-center">
                                {{ idx + 1 }}
                            </div>
                            <div class="col-span-3 p-3 border-r border-gray-300">
                                <InputText v-model="job.modul" placeholder="Modul" class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                            </div>
                            <div class="col-span-1 p-3 border-r border-gray-300">
                                <InputText v-model="job.qty" placeholder="Qty" class="w-full border border-gray-300 rounded px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <InputText v-model="job.satuan" placeholder="Satuan" class="w-full border border-gray-300 rounded px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <InputText v-model="job.harga_satuan" placeholder="Biaya" class="w-full border border-gray-300 rounded px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <div class="bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-right text-gray-600">
                                    {{ formatCurrency((job.qty || 0) * (job.harga_satuan || 0)) }}
                                </div>
                            </div>
                            <div class="col-span-1 p-3 text-center flex items-center justify-center">
                                <Button icon="pi pi-trash" class="bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded flex items-center justify-center border-0" size="small" @click="removeDetail(idx)" />
                            </div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!form.details || form.details.length === 0" class="p-8 text-center text-gray-500">
                            <i class="pi pi-inbox text-3xl mb-2 block"></i>
                            <p>Belum ada pekerjaan ditambahkan</p>
                            <p class="text-sm">Klik "Tambah Pekerjaan" untuk menambah item</p>
                        </div>
                    </div>
                    <span v-if="fieldErrors.details" class="text-red-500 text-xs mt-1">{{ fieldErrors.details }}</span>

                    <!-- Summary Section -->
                    <div class="mt-4 bg-white border border-gray-300 rounded-lg overflow-hidden">
                        <!-- Total Row -->
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700">Total</div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(totalJob) }}
                            </div>
                        </div>

                        <!-- Discount Row -->
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300 items-center">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700 flex justify-center items-center">
                                <span>Diskon</span>
                                <div class="flex items-center gap-2 ml-2">
                                    <Dropdown v-model="form.discount_type" :options="discountOptions" optionLabel="label" optionValue="value" placeholder="Pilih Tipe" class="w-32" />
                                    <InputNumber
                                        v-model="form.discount_value"
                                        :minFractionDigits="0"
                                        :maxFractionDigits="2"
                                        :suffix="form.discount_type === 'percentage' ? '%' : ''"
                                        :min="0"
                                        :max="form.discount_type === 'percentage' ? 100 : null"
                                        class="w-32"
                                    />
                                </div>
                            </div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(discountAmount) }}
                            </div>
                        </div>

                        <!-- Subtotal After Discount Row -->
                        <div class="grid grid-cols-12 bg-white border-b border-gray-300">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700">Sub Total Setelah Diskon</div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(subtotalAfterDiscount) }}
                            </div>
                        </div>

                        <!-- PPN Row -->
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300 items-center">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700 flex justify-center items-center">
                                <span>PPN</span>
                                <InputGroup class="w-32 ml-2">
                                    <InputNumber v-model="form.ppn_percent" :min="0" :max="100" placeholder="11" class="text-center" />
                                    <InputGroupAddon>%</InputGroupAddon>
                                </InputGroup>
                            </div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(ppnValue) }}
                            </div>
                        </div>

                        <!-- Grand Total Row -->
                        <div class="grid grid-cols-12 bg-gray-100">
                            <div class="col-span-9 p-3 text-center font-bold text-gray-800">Grand Total</div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-bold text-gray-800">
                                {{ formatCurrency(grandTotal) }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Pengajuan Termin Pembayaran -->
                <div class="flex flex-col">
                    <div class="flex justify-between items-center mb-4">
                        <label class="required font-medium">Pengajuan Termin Pembayaran</label>
                        <Button label="Tambah Termin" icon="pi pi-plus" size="small" @click="addTermin" />
                    </div>

                    <div class="border rounded overflow-hidden">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-100">
                                <tr>
                                    <th class="p-3 text-left font-medium" style="width: 60px">No.</th>
                                    <th class="p-3 text-left font-medium">Termin</th>
                                    <th class="p-3 text-left font-medium" style="width: 150px">Persentase.</th>
                                    <th class="p-3 text-left font-medium">Keterangan</th>
                                    <th class="p-3 text-left font-medium" style="width: 80px">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(term, idx) in form.termins" :key="idx" class="border-t">
                                    <td class="p-3">{{ idx + 1 }}</td>
                                    <td class="p-3">
                                        <InputText v-model="term.nama_termin" placeholder="Termin" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="term.persentase" placeholder="Persentase" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="term.keterangan" placeholder="Keterangan" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3 text-center">
                                        <Button icon="pi pi-trash" severity="danger" size="small" text rounded @click="removeTermin(idx)" />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <span v-if="fieldErrors.termins" class="text-red-500 text-xs mt-1">{{ fieldErrors.termins }}</span>
                </div>

                <!-- Form Actions -->
                <footer class="flex justify-end gap-3 mt-8 pt-4">
                    <Button type="button" label="Kembali" severity="secondary" @click="router.push({ name: 'penawaran_list' })" />
                    <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" @click="handleSubmit" />
                </footer>
            </div>
        </div>
    </div>

    <!-- Modal Client -->
    <Dialog v-model:visible="showClientModal" :style="{ width: '800px' }" header="Daftar Client" :modal="true">
        <div>
            <div class="flex justify-between items-center mb-4">
                <!-- Show entries dropdown -->
                <div class="flex items-center gap-2">
                    <span class="text-sm text-gray-600">Show</span>
                    <Dropdown v-model="clientRowsPerPage" :options="[5, 10, 20]" @change="onClientRowsPerPageChange(clientRowsPerPage)" class="w-20" />
                    <span class="text-sm text-gray-600">entries</span>
                </div>

                <!-- Search input -->
                <InputText v-model="clientSearch" placeholder="Search..." class="w-60" />
            </div>

            <DataTable
                :value="clientList"
                :paginator="true"
                :rows="clientRowsPerPage"
                :totalRecords="clientTotal"
                :loading="clientLoading"
                @page="onClientPage"
                :lazy="true"
                selectionMode="single"
                v-model:selection="selectedClient"
                :rowClass="getClientRowClass"
                @rowSelect="onClientRowSelect"
                :sortField="clientSortField"
                :sortOrder="clientSortOrder"
                @sort="onClientSort"
            >
                <Column header="No." style="width: 80px">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + clientPage * clientRowsPerPage }}
                    </template>
                </Column>

                <Column field="name" header="Nama Client" :sortable="true">
                    <template #body="slotProps">
                        {{ slotProps.data.name }}
                    </template>
                </Column>

                <Column field="pic_name" header="PIC" :sortable="true">
                    <template #body="slotProps">
                        {{ slotProps.data.pic_name || slotProps.data.pic || '-' }}
                    </template>
                </Column>

                <Column field="pic_phone" header="No HP" :sortable="true">
                    <template #body="slotProps">
                        {{ slotProps.data.pic_phone || slotProps.data.no_hp || '-' }}
                    </template>
                </Column>
            </DataTable>

            <div class="flex justify-end gap-2 mt-4">
                <Button label="Tutup" @click="closeClientModal" severity="secondary" />
                <Button label="Pilih Client" @click="confirmClient" :disabled="!selectedClient" />
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import apiClient from '@/axios';
import Button from 'primevue/button';
import Calendar from 'primevue/calendar';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import InputGroup from 'primevue/inputgroup';
import InputGroupAddon from 'primevue/inputgroupaddon';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

const clientOptions = ref([]);

const fetchClientDetail = async (id) => {
    try {
        const response = await apiClient.get(`/clients/${id}`);
        if (response.data) {
            form.value.client_name = response.data.name;
        }
    } catch (e) {
        console.error(e);
    }
};

const form = ref({
    type: 'DIM',
    no_surat: '',
    number: '',
    perihal: '',
    lampiran: '',
    tanggal_terbit: '',
    client_id: '',
    pic_name: '',
    pic_phone: '',
    project_name: '',
    tasks: [{ task: '', estimasi_waktu: '' }],
    details: [{ modul: '', qty: 1, satuan: '', harga_satuan: null }],
    discount_type: null,
    discount_value: 0,
    ppn_percent: 11,
    termins: [{ termin_no: 1, nama_termin: '', persentase: null, keterangan: '' }],
    biaya: null
});

// Client Modal Variables
const showClientModal = ref(false);
const clientSearch = ref('');
const clientList = ref([]);
const clientTotal = ref(0);
const clientLoading = ref(false);
const clientPage = ref(0);
const selectedClient = ref(null);
const clientRowsPerPage = ref(5);

// Client Sorting variables
const clientSortField = ref('name');
const clientSortOrder = ref(1);

/* =======================
   CLIENT MODAL LOGIC
=========================*/

const fetchClientList = async (page = 0, search = '') => {
    clientLoading.value = true;
    try {
        const response = await apiClient.get('/clients', {
            params: {
                search: search,
                page: page + 1,
                per_page: clientRowsPerPage.value, // ✅ ganti rows -> per_page
                sortBy: clientSortField.value,
                sortDesc: clientSortOrder.value === -1
            }
        });

        console.log('Client API response:', response.data);

        clientList.value = response.data.data || [];
        clientTotal.value = response.data.total || clientList.value.length;
    } catch (e) {
        clientList.value = [];
        clientTotal.value = 0;
    } finally {
        clientLoading.value = false;
    }
};

const onClientPage = (event) => {
    clientPage.value = event.page;
    fetchClientList(clientPage.value, clientSearch.value);
};

const onClientRowsPerPageChange = (newRows) => {
    clientRowsPerPage.value = newRows;
    clientPage.value = 0;
    fetchClientList(clientPage.value, clientSearch.value);
};

const onClientSort = (event) => {
    clientSortField.value = event.sortField;
    clientSortOrder.value = event.sortOrder;
    fetchClientList(clientPage.value, clientSearch.value);
};

const onClientRowSelect = (event) => {
    selectedClient.value = event.data;
};

const getClientRowClass = (data) => {
    return selectedClient.value && selectedClient.value.id === data.id ? 'p-highlight' : '';
};

const openClientModal = () => {
    selectedClient.value = null;
    showClientModal.value = true;
    fetchClientList();
};

const closeClientModal = () => {
    showClientModal.value = false;
    selectedClient.value = null;
};

const confirmClient = () => {
    if (selectedClient.value) {
        form.value.client_id = selectedClient.value.id;
        form.value.client_name = selectedClient.value.name; // simpan nama
        form.value.pic_name = selectedClient.value.pic_name || selectedClient.value.pic || '';
        form.value.pic_phone = selectedClient.value.pic_phone || selectedClient.value.no_hp || '';
        showClientModal.value = false;
        selectedClient.value = null;
    }
};

// Watch untuk search Client
watch(clientSearch, (val) => {
    clientPage.value = 0;
    fetchClientList(clientPage.value, val);
});

// Helper function untuk mendapatkan nama client
const getClientName = (clientId) => {
    const client = clientOptions.value.find((c) => c.id === clientId);
    return client ? client.name : '';
};

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const addTask = () => {
    form.value.tasks.push({ task: '', estimasi_waktu: '' });
};

const removeTask = (idx) => {
    if (form.value.tasks.length > 1) {
        form.value.tasks.splice(idx, 1);
    }
};

const addDetail = () => {
    form.value.details.push({ modul: '', qty: 1, satuan: '', harga_satuan: null });
};

const removeDetail = (idx) => {
    if (form.value.details.length > 1) {
        form.value.details.splice(idx, 1);
    }
};

const addTermin = () => {
    form.value.termins.push({ termin_no: form.value.termins.length + 1, nama_termin: '', persentase: null, keterangan: '' });
};

const removeTermin = (idx) => {
    if (form.value.termins.length > 1) {
        form.value.termins.splice(idx, 1);
    }
};

const discountOptions = ref([
    { label: 'Persentase', value: 'percentage' },
    { label: 'Nominal', value: 'nominal' }
]);

const totalJob = computed(() => {
    return form.value.details.reduce((sum, job) => {
        const qty = parseFloat(job.qty) || 0;
        const harga = parseFloat(job.harga_satuan) || 0;
        return sum + qty * harga;
    }, 0);
});

const discountAmount = computed(() => {
    if (!form.value.discount_type || !form.value.discount_value) return 0;

    if (form.value.discount_type === 'percentage') {
        return Math.round((totalJob.value * form.value.discount_value) / 100);
    } else {
        return parseFloat(form.value.discount_value) || 0;
    }
});

const subtotalAfterDiscount = computed(() => {
    return totalJob.value - discountAmount.value;
});

const ppnValue = computed(() => {
    return Math.round((subtotalAfterDiscount.value * (form.value.ppn_percent || 0)) / 100);
});

const grandTotal = computed(() => {
    return subtotalAfterDiscount.value + ppnValue.value;
});

const isFormValid = computed(() => {
    return (
        form.value.type &&
        form.value.perihal &&
        form.value.tanggal_terbit &&
        form.value.client_id &&
        form.value.project_name &&
        form.value.tasks.some((task) => task.task && task.task.trim()) &&
        form.value.details.some((job) => job.modul && job.modul.trim()) &&
        form.value.termins.some((term) => term.persentase > 0) &&
        form.value.biaya &&
        form.value.biaya > 0
    );
});

const loadClients = async () => {
    try {
        const response = await apiClient.get('/clients');
        clientOptions.value = (response.data.data || []).map((c) => ({
            id: c.id,
            name: c.name,
            pic_name: c.pic_name || c.pic || '',
            pic_phone: c.pic_phone || c.no_hp || ''
        }));
    } catch (error) {
        console.error('Error loading clients:', error);
        clientOptions.value = [];
    }
};

const formatDate = (date) => {
    if (!date) return '';
    if (typeof date === 'string') return date;
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const fieldErrors = ref({});

const handleSubmit = async () => {
    fieldErrors.value = {};
    let valid = true;

    // Validasi manual per field
    if (!form.value.type) {
        fieldErrors.value.type = 'Tipe penawaran wajib diisi.';
        valid = false;
    }
    if (!form.value.perihal) {
        fieldErrors.value.perihal = 'Perihal wajib diisi.';
        valid = false;
    }
    if (!form.value.tanggal_terbit) {
        fieldErrors.value.tanggal_terbit = 'Tanggal terbit wajib diisi.';
        valid = false;
    }
    if (!form.value.client_id) {
        fieldErrors.value.client_id = 'Client wajib dipilih.';
        valid = false;
    }
    if (!form.value.project_name) {
        fieldErrors.value.project_name = 'Nama project wajib diisi.';
        valid = false;
    }
    if (!form.value.biaya || form.value.biaya <= 0) {
        fieldErrors.value.biaya = 'Besaran biaya wajib diisi dan lebih dari 0.';
        valid = false;
    }
    if (!form.value.tasks.some((task) => task.task && task.task.trim())) {
        fieldErrors.value.tasks = 'Minimal satu task wajib diisi.';
        valid = false;
    }
    if (!form.value.details.some((job) => job.modul && job.modul.trim())) {
        fieldErrors.value.details = 'Minimal satu detail pekerjaan wajib diisi.';
        valid = false;
    }
    if (!form.value.termins.some((term) => term.persentase > 0)) {
        fieldErrors.value.termins = 'Minimal satu termin dengan persentase > 0 wajib diisi.';
        valid = false;
    }

    if (!valid) {
        errorMessage.value = 'Mohon lengkapi data yang wajib diisi.';
        return;
    }

    processing.value = true;
    errorMessage.value = '';

    try {
        const payload = {
            type: form.value.type,
            number: form.value.number,
            perihal: form.value.perihal,
            lampiran: form.value.lampiran,
            tanggal_terbit: formatDate(form.value.tanggal_terbit),
            client_id: form.value.client_id,
            pic_name: form.value.pic_name,
            pic_phone: form.value.pic_phone,
            project_name: form.value.project_name,
            tasks: form.value.tasks.map((task) => ({
                task: task.task,
                estimasi_waktu: task.estimasi_waktu
            })),
            details: form.value.details.map((job) => ({
                modul: job.modul,
                qty: job.qty,
                satuan: job.satuan,
                harga_satuan: parseFloat(job.harga_satuan) || 0
            })),
            discount_type: form.value.discount_type,
            discount_value: parseFloat(form.value.discount_value) || 0,
            ppn_percent: form.value.ppn_percent,
            termins: form.value.termins.map((term) => ({
                termin_no: term.termin_no,
                nama_termin: term.nama_termin,
                persentase: term.persentase,
                keterangan: term.keterangan
            })),
            besaran_biaya: form.value.biaya
        };

        if (id) {
            await apiClient.put(`/penawarans/${id}`, payload);
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Penawaran berhasil diperbarui!', life: 3000 });
        } else {
            await apiClient.post('/penawarans', payload);
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Penawaran berhasil disimpan!', life: 3000 });
        }
        router.push({ name: 'penawaran_list' });
    } catch (error) {
        const message = error.response?.data?.message || 'Terjadi kesalahan saat menyimpan!';
        errorMessage.value = message;
        toast.add({ severity: 'error', summary: 'Gagal', detail: message, life: 5000 });
    } finally {
        processing.value = false;
    }
};

const loadData = async () => {
    if (!id) return;

    try {
        const response = await apiClient.get(`/penawarans/${id}`);
        const data = response.data;

        form.value = {
            ...form.value,
            ...data,
            tanggal_terbit: data.tanggal_terbit ? new Date(data.tanggal_terbit) : '',
            client_name: data.client?.name || '',
            pic_name: data.pic_name || '',
            pic_phone: data.pic_phone || '',
            project_name: data.project_name || '',
            discount_type: data.discount_type || null,
            discount_value: data.discount_value || 0,
            tasks: data.tasks?.length ? data.tasks.map((t) => ({ task: t.task, estimasi_waktu: t.estimasi_waktu })) : [{ task: '', estimasi_waktu: '' }],
            details: data.details?.length ? data.details.map((d) => ({ modul: d.modul, qty: d.qty, satuan: d.satuan, harga_satuan: d.harga_satuan })) : [{ modul: '', qty: 1, satuan: '', harga_satuan: null }],
            termins: data.termins?.length ? data.termins.map((t) => ({ termin_no: t.termin_no, nama_termin: t.nama_termin, persentase: t.persentase, keterangan: t.keterangan })) : [{ termin_no: 1, nama_termin: '', persentase: null, keterangan: '' }],
            terbilang: data.terbilang || '',
            biaya: data.biaya ?? data.besaran_biaya ?? null
        };
    } catch (error) {
        errorMessage.value = 'Gagal memuat data penawaran';
        toast.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal memuat data penawaran', life: 5000 });
        router.push({ name: 'penawaran_list' });
    }
};

onMounted(async () => {
    await loadClients();
    await loadData();
});
</script>

<style scoped>
.required {
    position: relative;
}
.required::after {
    content: ' *';
    color: #ef4444;
    font-weight: bold;
}

/* Custom styling untuk input dalam table */
.p-inputtext.border-0 {
    box-shadow: none !important;
    padding: 8px;
}

.p-inputtext.border-0:focus {
    border: 1px solid #10b981 !important;
    box-shadow: 0 0 0 1px #10b981 !important;
}

/* Styling untuk client modal input readonly */
.p-inputtext[readonly] {
    background-color: #f9fafb;
    cursor: pointer;
}
</style>
