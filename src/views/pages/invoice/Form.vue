<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header dengan spacing yang lebih compact -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ id ? 'Edit' : 'Create' }} Invoice</div>
            </header>

            <!-- Error message dengan styling yang lebih halus -->
            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 border border-red-200 dark:border-red-800">
                <i class="pi pi-exclamation-triangle mr-2"></i>
                {{ errorMessage }}
            </div>

            <div class="space-y-5">
                <!-- Basic Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-4">Informasi Dasar</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <!-- Tanggal Terbit -->
                        <div class="flex flex-col space-y-2">
                            <label class="required font-medium text-sm">Tanggal Terbit</label>
                            <Calendar v-model="form.tanggal_terbit" dateFormat="dd-mm-yy" showIcon class="w-full" :key="calendarKey" />
                            <span v-if="fieldErrors.tanggal_terbit" class="text-red-500 text-xs">{{ fieldErrors.tanggal_terbit }}</span>
                        </div>

                        <!-- Penawaran -->
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">Penawaran</label>
                            <div class="flex gap-2 items-center">
                                <InputText v-model="form.penawaran_number" placeholder="Pilih Penawaran" class="flex-1 bg-gray-50 dark:bg-gray-700 text-sm" readonly />
                                <Button icon="pi pi-search" @click="openPenawaranModal" />
                                <Button v-if="form.penawaran_number" icon="pi pi-times" severity="danger" @click="resetPenawaran" />
                            </div>
                            <span v-if="fieldErrors.penawaran" class="text-red-500 text-xs">{{ fieldErrors.penawaran }}</span>
                        </div>

                        <!-- Termin Penawaran -->
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">Termin Penawaran</label>
                            <Dropdown v-model="form.termin" :options="selectedPenawaranTermins" optionLabel="nama_termin" optionValue="id" placeholder="Pilih termin" :disabled="!form.penawaran_number || !selectedPenawaranTermins.length" />
                            <span v-if="fieldErrors.termin" class="text-red-500 text-xs">{{ fieldErrors.termin }}</span>
                            <small v-if="!selectedPenawaranTermins.length && form.penawaran_number" class="text-gray-500 dark:text-gray-400 text-xs"> Tidak ada termin tersedia pada penawaran ini </small>
                        </div>
                    </div>
                </div>

                <!-- Modal Penawaran -->
                <Dialog v-model:visible="showPenawaranModal" :style="{ width: '800px' }" header="Daftar Penawaran" :modal="true">
                    <div>
                        <div class="flex justify-between items-center mb-4">
                            <div class="flex items-center gap-2">
                                <span class="text-sm">Show</span>
                                <Dropdown v-model="penawaranRowsPerPage" :options="[5, 10, 20]" class="w-24" @change="penawaranPage = 0" />
                                <span class="text-sm">entries</span>
                            </div>
                            <InputText v-model="penawaranSearch" placeholder="Search..." class="w-60" />
                        </div>

                        <DataTable
                            :value="filteredPenawaranList"
                            :paginator="true"
                            :rows="penawaranRowsPerPage"
                            :totalRecords="filteredPenawaranList.length"
                            selectionMode="single"
                            v-model:selection="selectedPenawaran"
                            class="p-datatable-sm"
                            dataKey="id"
                            :metaKeySelection="false"
                            :rowHover="true"
                            @page="(e) => (penawaranPage = e.page)"
                        >
                            <Column field="no" header="No." style="width: 4rem; text-align: center">
                                <template #body="slotProps">
                                    <div class="text-center">
                                        {{ penawaranPage * penawaranRowsPerPage + slotProps.index + 1 }}
                                    </div>
                                </template>
                            </Column>
                            <Column field="no_surat" header="No. Penawaran" style="min-width: 12rem" />
                            <Column field="client_name" header="Nama Client" style="min-width: 14rem">
                                <template #body="slotProps">{{ slotProps.data.client?.name }}</template> </Column
                            ><Column field="pic_name" header="Perusahaan" style="min-width: 10rem">
                                <template #body="slotProps">
                                    {{ slotProps.data.client?.perusahaan || '-' }}
                                </template>
                            </Column>
                            <Column field="client_domisili" header="Domisili" style="min-width: 10rem">
                                <template #body="slotProps">
                                    {{ slotProps.data.client?.domisili || '-' }}
                                </template>
                            </Column>
                            <Column field="status" header="Status" style="min-width: 8rem">
                                <template #body>
                                    <span class="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Release</span>
                                </template>
                            </Column>
                        </DataTable>

                        <div class="flex justify-end gap-2 mt-4">
                            <Button label="Tutup" @click="showPenawaranModal = false" severity="secondary" size="small" />
                            <Button label="Pilih Data" @click="() => confirmPenawaran(route)" :disabled="!selectedPenawaran" size="small" />
                        </div>
                    </div>
                </Dialog>

                <!-- Client Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-medium text-gray-900 dark:text-gray-100">Informasi Client</h3>
                    </div>

                    <div class="space-y-4">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">Nama Client</label>
                                <InputText v-model="form.client_name" placeholder="Nama Client" class="w-full text-sm bg-gray-50 dark:bg-gray-700" readonly />
                                <span v-if="fieldErrors.client_name" class="text-red-500 text-xs">{{ fieldErrors.client_name }}</span>
                            </div>

                            <div class="flex flex-col space-y-2">
                                <label class="font-medium text-sm">Perusahaan</label>
                                <InputText v-model="form.pic_name" placeholder="Perusahaan" class="w-full text-sm bg-gray-50 dark:bg-gray-700" readonly />
                            </div>

                            <div class="flex flex-col space-y-2">
                                <label class="font-medium text-sm">Domisili</label>
                                <InputText v-model="form.client_domisili" placeholder="Domisili" class="w-full text-sm bg-gray-50 dark:bg-gray-700" readonly />
                            </div>
                        </div>

                        <!-- Baris 2: Alamat Client -->
                        <div class="flex flex-col space-y-2">
                            <label class="required font-medium text-sm">Alamat Client</label>
                            <Textarea v-model="form.client_address" placeholder="Alamat Client" class="w-full text-sm" rows="3" />
                            <span v-if="fieldErrors.client_address" class="text-red-500 text-xs">{{ fieldErrors.client_address }}</span>
                        </div>
                    </div>
                </div>

                <!-- Invoice Details Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-4">Detail Invoice</h3>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">No Invoice</label>
                            <InputText v-model="form.invoice_number" placeholder="No Invoice" class="w-full text-sm bg-gray-50 dark:bg-gray-700" />
                            <small class="text-gray-500 dark:text-gray-400 text-xs">Generate otomatis jika dikosongkan.</small>
                        </div>
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">Faktur Pajak</label>
                            <InputText v-model="form.faktur_pajak" placeholder="Faktur Pajak" class="w-full text-sm" />
                            <span v-if="fieldErrors.faktur_pajak" class="text-red-500 text-xs">{{ fieldErrors.faktur_pajak }}</span>
                        </div>
                    </div>

                    <!-- Modul Table -->
                    <div class="flex flex-col space-y-4">
                        <label class="font-medium text-sm">Rincian</label>
                        <div class="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
                            <!-- Table Header -->
                            <div class="grid grid-cols-12 bg-gray-50 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600">
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">No.</div>
                                <div class="col-span-3 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Jenis Produk</div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Produk & Layanan</div>
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Jumlah</div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Harga Satuan</div>
                                <div class="col-span-3 p-3 text-center font-medium text-gray-700 dark:text-gray-300">Harga Total</div>
                            </div>

                            <!-- Table Body -->
                            <div v-for="(item, idx) in form.faktur_kerja" :key="idx" class="grid grid-cols-12 border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center flex items-center justify-center">
                                    {{ idx + 1 }}
                                </div>
                                <div class="col-span-3 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <Dropdown v-model="item.jenis_produk_id" :options="jenisProdukList" optionLabel="nama" optionValue="id" placeholder="Pilih Jenis" class="w-full" @change="(e) => handleJenisProdukChange(e.value, idx)" />
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <Textarea v-model="item.modul" placeholder="Modul" class="w-full" rows="2" :readonly="!!form.penawaran_number" />
                                </div>
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <InputNumber v-model="item.qty" placeholder="Qty" class="w-full" :min="1" mode="decimal" :readonly="!!form.penawaran_number" />
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <InputNumber v-model="item.harga_satuan" placeholder="0" class="w-full" mode="currency" currency="IDR" locale="id-ID" :readonly="!!form.penawaran_number" @input="calculateSubTotal(item)" />
                                </div>
                                <div class="col-span-3 p-3">
                                    <InputNumber v-model="item.total" placeholder="0" class="w-full" mode="currency" currency="IDR" locale="id-ID" :readonly="!!form.penawaran_number" @input="item.manualTotal = true" />
                                </div>
                            </div>

                            <!-- Empty State -->
                            <div v-if="!form.faktur_kerja || form.faktur_kerja.length === 0" class="p-8 text-center text-gray-500 dark:text-gray-400">
                                <i class="pi pi-inbox text-3xl mb-2 block"></i>
                                <p>Belum ada modul ditambahkan</p>
                            </div>
                        </div>

                        <span v-if="fieldErrors.faktur_kerja || fieldErrors.items" class="text-red-500 text-xs">
                            {{ fieldErrors.faktur_kerja || fieldErrors.items }}
                        </span>

                        <!-- Summary Section -->
                        <div class="mt-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500">
                                <div class="p-3 text-center font-medium text-gray-700 dark:text-gray-300 w-full">Total</div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(totalFakturKerja) }}
                                </div>
                            </div>

                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800">
                                <div class="p-3 flex items-center justify-center text-center font-medium text-gray-700 dark:text-gray-300 w-full">
                                    <span>Diskon</span>
                                    <div class="flex items-center gap-2 ml-3">
                                        <Dropdown v-model="form.discount_type" :options="discountOptions" optionLabel="label" optionValue="value" class="w-28 text-xs" />
                                        <InputNumber v-model="form.discount_value" :suffix="form.discount_type === 'percentage' ? '%' : ''" :min="0" :max="form.discount_type === 'percentage' ? 100 : null" class="w-24" />
                                    </div>
                                </div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(discountAmount) }}
                                </div>
                            </div>

                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500">
                                <div class="p-3 text-center font-medium text-gray-700 dark:text-gray-300 w-full">Total Setelah Diskon</div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(totalAfterDiscount) }}
                                </div>
                            </div>

                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800">
                                <div class="p-3 flex items-center justify-center text-center font-medium text-gray-700 dark:text-gray-300 w-full">
                                    <span>PPN</span>
                                    <InputGroup class="w-28 ml-3">
                                        <InputNumber v-model="form.ppn_percent" :min="0" :max="100" placeholder="11" />
                                        <InputGroupAddon>%</InputGroupAddon>
                                    </InputGroup>
                                </div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(ppnAmount) }}
                                </div>
                            </div>

                            <div class="flex justify-between items-center bg-gradient-to-r from-green-500 to-green-600 text-white">
                                <div class="p-4 text-center font-bold w-full">Grand Total</div>
                                <div class="p-4 text-right font-bold text-lg min-w-[204px] border-l border-green-400">
                                    {{ formatCurrency(grandTotalFakturKerja) }}
                                </div>
                            </div>

                            <div class="flex justify-between items-center bg-blue-50 dark:bg-blue-900 border-t border-blue-200">
                                <div class="p-3 text-center font-medium text-blue-700 dark:text-blue-200 w-full">Total Pembayaran (Tanpa PPN)</div>
                                <div class="p-3 text-right font-medium text-blue-700 dark:text-blue-200 min-w-[204px] border-l border-blue-200">
                                    {{ formatCurrency(totalAfterDiscount) }}
                                </div>
                            </div>

                            <div class="flex justify-between items-center bg-orange-50 dark:bg-orange-900 border-t border-orange-200">
                                <div class="p-3 text-center font-medium text-orange-700 dark:text-orange-200 w-full">Total PPN untuk Potongan</div>
                                <div class="p-3 text-right font-medium text-orange-700 dark:text-orange-200 min-w-[204px] border-l border-orange-200">
                                    {{ formatCurrency(ppnAmount) }}
                                </div>
                            </div>

                            <div
                                v-if="form.termin && currentTerminPercent !== null"
                                class="flex justify-between items-center bg-gradient-to-r from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 border-t border-blue-200 dark:border-blue-700"
                            >
                                <div class="p-4 text-center font-semibold text-blue-700 dark:text-blue-200 w-full">Total Termin ({{ currentTerminPercent }}%)</div>
                                <div class="p-4 text-right font-semibold text-blue-700 dark:text-blue-200 min-w-[204px] border-l border-blue-200 dark:border-blue-700">
                                    {{ formatCurrency(totalTerminAmount) }}
                                </div>
                            </div>
                            <div v-else-if="!form.termin" class="flex justify-between items-center bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 border-t border-gray-200 dark:border-gray-500">
                                <div class="p-4 text-center font-semibold text-gray-700 dark:text-gray-200 w-full">Total Invoice (Tanpa Termin)</div>
                                <div class="p-4 text-right font-semibold text-gray-700 dark:text-gray-200 min-w-[204px] border-l border-gray-200 dark:border-gray-500">
                                    {{ formatCurrency(grandTotalFakturKerja) }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Payment Terms -->
                    <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mt-6">
                        <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-4">Ketentuan Pembayaran</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">Tipe Jatuh Tempo</label>
                                <Dropdown
                                    v-model="form.tipe_jatuh_tempo"
                                    :options="[
                                        { label: 'Hari', value: 'hari' },
                                        { label: 'Tanggal', value: 'tanggal' }
                                    ]"
                                    optionLabel="label"
                                    optionValue="value"
                                    placeholder="Pilih tipe"
                                    @change="handleJatuhTempoTypeChange"
                                />
                                <span v-if="fieldErrors.tipe_jatuh_tempo" class="text-red-500 text-xs">{{ fieldErrors.tipe_jatuh_tempo }}</span>
                            </div>
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">{{ form.tipe_jatuh_tempo === 'hari' ? 'Jumlah Hari' : 'Tanggal Jatuh Tempo' }}</label>
                                <InputNumber v-if="form.tipe_jatuh_tempo === 'hari'" v-model="form.jatuh_tempo" placeholder="30" :min="1" />
                                <Calendar v-else v-model="form.jatuh_tempo" dateFormat="dd-mm-yy" showIcon />
                                <span v-if="fieldErrors.jatuh_tempo" class="text-red-500 text-xs">{{ fieldErrors.jatuh_tempo }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Form Actions -->
                <div class="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 -mx-4">
                    <div class="flex justify-end gap-3">
                        <Button label="Kembali" severity="secondary" icon="pi pi-arrow-left" @click="router.push({ name: 'invoice_list' })" />
                        <Button :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" @click="onSubmit" icon="pi pi-check" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
// Imports
import axios from '@/axios';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// State
import { calendarKey, errorMessage, fieldErrors, form, jenisProdukList, penawaranList, penawaranPage, penawaranRowsPerPage, penawaranSearch, processing, selectedPenawaran, selectedPenawaranTermins, showPenawaranModal } from './js/state.js';

// Computed
import { currentTerminPercent, discountAmount, grandTotalFakturKerja, ppnAmount, totalAfterDiscount, totalFakturKerja, totalTerminAmount } from '@/views/pages/invoice/js/computed.js';

// Functions
import { confirmPenawaran, fetchJenisProduk, handleJatuhTempoTypeChange, handleJenisProdukChange, handleSubmit, loadInvoiceData, loadPenawaranData, openPenawaranModal, resetPenawaran } from '@/views/pages/invoice/js/functions.js';

// Helpers
import { filterAvailableTermins, formatCurrency } from '@/views/pages/invoice/js/helpers.js';

// PrimeVue Components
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
import Textarea from 'primevue/textarea';
import Toast from 'primevue/toast';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const id = route.params.id;
const penawaranIdFromQuery = route.query.penawaran_id;

const discountOptions = [
    { label: 'Persentase', value: 'percentage' },
    { label: 'Nominal', value: 'fixed' }
];

const filteredPenawaranList = computed(() => {
    if (!penawaranSearch.value) return penawaranList.value;
    const s = penawaranSearch.value.toLowerCase();
    return penawaranList.value.filter((item) => (item.no_surat && item.no_surat.toLowerCase().includes(s)) || (item.client?.name && item.client.name.toLowerCase().includes(s)) || (item.pic_name && item.pic_name.toLowerCase().includes(s)));
});

// Watch termin changes
watch(
    () => form.value.termin,
    (newVal) => {
        if (newVal && typeof newVal === 'object' && 'id' in newVal) {
            form.value.penawaran_termin_id = newVal.id;
        } else if (typeof newVal === 'number') {
            form.value.penawaran_termin_id = newVal;
        } else {
            form.value.penawaran_termin_id = null;
        }

        if (newVal && fieldErrors.value.termin) {
            delete fieldErrors.value.termin;
        }
    }
);

// Watch faktur_kerja for auto-calculation
watch(
    () => form.value.faktur_kerja,
    (items) => {
        items.forEach((item) => {
            if (!item.manualTotal) {
                const qty = Number(item.qty) || 0;
                const satuan = Number(item.satuan) || 0;
                item.total = qty * satuan;
            }
        });
    },
    { deep: true }
);

onMounted(async () => {
    console.log('onMounted called');
    await fetchJenisProduk();
    await loadPenawaranData();

    console.log('Penawaran list after load:', penawaranList.value);

    if (penawaranIdFromQuery && !id) {
        await confirmPenawaranFromQuery();
    }

    if (id) {
        await loadInvoiceData(id);
    }
});

async function confirmPenawaranFromQuery() {
    try {
        const res = await axios.get(`/penawarans/${penawaranIdFromQuery}`);
        const penawaran = res.data;

        let details = [];
        try {
            if (route.query.details) {
                details = JSON.parse(route.query.details);
            }
        } catch (e) {
            console.error('Error parsing details from query:', e);
        }

        let clientAddress = '';
        if (route.query.client_address) {
            clientAddress = route.query.client_address;
        } else if (penawaran.client?.address) {
            clientAddress = penawaran.client.address;
        } else if (penawaran.client_address) {
            clientAddress = penawaran.client_address;
        }

        let termins = [];
        try {
            if (route.query.termins) {
                termins = JSON.parse(route.query.termins);
            }
        } catch (e) {
            console.error('Error parsing termins from query:', e);
        }

        selectedPenawaranTermins.value = filterAvailableTermins(termins.length > 0 ? termins : penawaran.termins);

        const defaultTermin = selectedPenawaranTermins.value.length > 0 ? selectedPenawaranTermins.value[0].id : null;

        const mappedDetails = details.map((detail) => ({
            id: detail.id,
            penawaran_id: detail.penawaran_id,
            modul: detail.modul || detail.nama || '',
            qty: parseFloat(detail.qty) || 1,
            satuan: parseFloat(detail.satuan) || 0,
            total: parseFloat(detail.total) || 0,
            jenis_produk_id: detail.jenis_produk_id || null,
            manualTotal: true
        }));

        form.value = {
            ...form.value,
            penawaran_number: penawaran.no_surat || '',
            termin: defaultTermin,
            client_name: penawaran.client?.name || '',
            client_address: clientAddress,
            client_domisili: penawaran.client?.domicile || '',
            pic_name: penawaran.pic_name || '',
            pic_phone: penawaran.pic_phone || '',
            faktur_kerja: mappedDetails,
            ppn_percent: penawaran.ppn_percent || 11,
            tipe_jatuh_tempo: penawaran.tipe_jatuh_tempo || 'hari',
            jatuh_tempo: penawaran.jatuh_tempo_days || penawaran.jatuh_tempo_date || null,
            client_id: penawaran.client?.id || null,
            discount_type: penawaran.discount_type || 'percentage',
            discount_value: parseFloat(penawaran.discount_value) || 0
        };

        selectedPenawaran.value = {
            id: penawaran.id,
            number: penawaran.no_surat,
            client_id: penawaran.client?.id,
            client_name: penawaran.client?.name || '',
            client_domisili: penawaran.client?.domicile || '',
            pic_name: penawaran.pic_name || '',
            pic_phone: penawaran.pic_phone || '',
            termin: penawaran.termins?.[0]?.nama_termin || '',
            termin_id: penawaran.termins?.[0]?.id || null
        };

        calendarKey.value++;
    } catch (err) {
        console.error('Error loading penawaran from query:', err);
        errorMessage.value = 'Gagal mengambil data penawaran';
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data dari penawaran',
            life: 3000
        });
    }
}

// Wrap handleSubmit to pass required params
function onSubmit() {
    handleSubmit(router, toast, id);
}
</script>

<style scoped>
.required::after {
    content: ' *';
    color: #ef4444;
    font-weight: bold;
}

.p-inputtext[readonly] {
    background-color: #f9fafb !important;
    cursor: pointer;
}

.dark .p-inputtext[readonly] {
    background-color: #374151 !important;
    color: #d1d5db !important;
}

/* Pastikan input components tidak melebihi container */
:deep(.p-inputtext),
:deep(.p-inputnumber),
:deep(.p-inputnumber-input),
:deep(.p-dropdown) {
    width: 100%;
    box-sizing: border-box;
}

/* Mencegah overflow pada table cells */
.grid > div {
    overflow: hidden;
}

/* Pastikan input number dan dropdown fit dalam cell */
:deep(.p-inputnumber) {
    display: flex;
}

:deep(.p-inputnumber-input) {
    flex: 1;
    min-width: 0;
}
</style>
