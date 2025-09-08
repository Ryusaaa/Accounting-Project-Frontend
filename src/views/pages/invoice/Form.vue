<template>
    <div class="flex">
        <div class="card w-full max-w-full">
            <header class="mb-6">
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Invoice</div>
            </header>

            <div v-if="errorMessage" class="bg-red-100 text-red-700 p-3 rounded mb-4">
                {{ errorMessage }}
            </div>

            <div class="grid gap-4 w-full">
                <!-- Tanggal Terbit -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium text-sm">Tanggal Terbit</label>
                    <Calendar v-model="form.tanggal_terbit" dateFormat="dd-mm-yy" showIcon class="w-full max-w-xs" />
                    <span v-if="fieldErrors.tanggal_terbit" class="text-red-500 text-xs mt-1">{{ fieldErrors.tanggal_terbit }}</span>
                </div>

                <!-- Penawaran -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium text-sm">Penawaran</label>
                    <div class="flex gap-2 items-center max-w-md">
                        <InputText v-model="form.penawaran_number" placeholder="Pilih Penawaran" class="flex-1 bg-gray-100 text-sm" readonly />
                        <Button
                            icon="pi pi-search"
                            size="small"
                            @click="
                                resetPenawaran();
                                showPenawaranModal = true;
                            "
                        />
                    </div>
                    <span v-if="fieldErrors.penawaran" class="text-red-500 text-xs mt-1">{{ fieldErrors.penawaran }}</span>
                </div>

                <!-- Modal Penawaran -->
                <Dialog v-model:visible="showPenawaranModal" header="Daftar Penawaran" :modal="true" :style="{ width: '90vw', maxWidth: '800px' }">
                    <div class="w-full">
                        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                            <div class="flex items-center gap-2 text-sm">
                                <span class="text-gray-600">Show</span>
                                <Dropdown v-model="penawaranRowsPerPage" :options="[5, 10, 20]" class="w-16" />
                                <span class="text-gray-600">entries</span>
                            </div>
                            <InputText v-model="penawaranSearch" placeholder="Search..." class="w-full sm:w-48 text-sm" />
                        </div>
                        <div class="overflow-x-auto">
                            <DataTable
                                :value="filteredPenawaranList"
                                selectionMode="single"
                                v-model:selection="selectedPenawaran"
                                :rowClass="getPenawaranRowClass"
                                @rowSelect="onPenawaranSelect"
                                :paginator="true"
                                :rows="penawaranRowsPerPage"
                                :totalRecords="filteredPenawaranList.length"
                                :first="penawaranPage * penawaranRowsPerPage"
                                @page="onPenawaranPage"
                                class="text-sm"
                            >
                                <Column field="number" header="No Penawaran" class="min-w-[120px]" />
                                <Column field="nama_termin" header="Termin" class="min-w-[80px]">
                                    <template #body="slotProps">
                                        {{ slotProps.data.nama_termin || `Termin ${slotProps.data.termin_no}` }}
                                    </template>
                                </Column>
                                <Column field="persentase" header="Persentase" class="min-w-[100px]">
                                    <template #body="slotProps"> {{ slotProps.data.persentase }}% </template>
                                </Column>
                                <Column field="nominal" header="Total Termin" class="min-w-[120px]">
                                    <template #body="slotProps">
                                        {{ formatCurrency(slotProps.data.nominal) }}
                                    </template>
                                </Column>
                                <Column field="client_name" header="Nama Client" class="min-w-[120px]" />
                                <Column field="pic_name" header="PIC" class="min-w-[100px]" />
                            </DataTable>
                        </div>
                        <div class="flex justify-end gap-2 mt-4">
                            <Button label="Tutup" @click="showPenawaranModal = false" severity="secondary" size="small" />
                            <Button label="Pilih Data" @click="confirmPenawaran" :disabled="!selectedPenawaran" size="small" />
                        </div>
                    </div>
                </Dialog>

                <!-- Termin -->
                <div class="flex flex-col">
                    <label class="mb-2 font-medium text-sm">Termin</label>
                    <InputText v-model="form.termin" placeholder="Termin" class="w-full max-w-md text-sm" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                </div>

                <!-- Client -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium text-sm">Client</label>
                    <InputText v-model="form.client_name" placeholder="Client" class="w-full max-w-md text-sm" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                    <span v-if="fieldErrors.client_name" class="text-red-500 text-xs mt-1">{{ fieldErrors.client_name }}</span>
                </div>

                <!-- PIC & No HP -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="flex flex-col">
                        <label class="required mb-2 font-medium text-sm">PIC</label>
                        <InputText v-model="form.pic_name" placeholder="PIC" class="w-full text-sm" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                        <span v-if="fieldErrors.pic_name" class="text-red-500 text-xs mt-1">{{ fieldErrors.pic_name }}</span>
                    </div>
                    <div class="flex flex-col">
                        <label class="required mb-2 font-medium text-sm">No HP</label>
                        <InputText v-model="form.pic_phone" placeholder="No HP" class="w-full text-sm" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                        <span v-if="fieldErrors.pic_phone" class="text-red-500 text-xs mt-1">{{ fieldErrors.pic_phone }}</span>
                    </div>
                </div>

                <!-- Alamat Client -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium text-sm">Alamat Client</label>
                    <Textarea v-model="form.client_address" placeholder="Alamat Client" class="w-full text-sm" rows="2" :readonly="false" />
                    <span v-if="fieldErrors.client_address" class="text-red-500 text-xs mt-1">{{ fieldErrors.client_address }}</span>
                </div>

                <!-- No Invoice & Faktur Pajak -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="flex flex-col">
                        <label class="mb-2 font-medium text-sm">No Invoice</label>
                        <InputText v-model="form.invoice_number" placeholder="No Invoice" class="w-full text-sm" />
                        <small class="text-red-500 mt-1 text-xs">Generate otomatis jika dikosongkan.</small>
                    </div>
                    <div class="flex flex-col">
                        <label class="required mb-2 font-medium text-sm">Faktur Pajak</label>
                        <InputText v-model="form.faktur_pajak" placeholder="Faktur Pajak" class="w-full text-sm" />
                        <span v-if="fieldErrors.faktur_pajak" class="text-red-500 text-xs mt-1">{{ fieldErrors.faktur_pajak }}</span>
                    </div>
                </div>

                <!-- Faktur Kerja (Produk & Layanan) -->
                <div class="flex flex-col">
                    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                        <label class="required font-medium text-gray-700 text-sm">Faktur Kerja</label>
                        <Button label="+ Tambah Produk/Layanan" class="bg-teal-500 hover:bg-teal-600 text-white px-3 py-1 rounded border-0 text-xs" size="small" @click="addFakturKerja" />
                    </div>
                    <div class="border border-gray-300 rounded-lg overflow-x-auto bg-white">
                        <table class="w-full" style="min-width: 700px">
                            <thead>
                                <tr class="bg-gray-50 border-b border-gray-300">
                                    <th class="p-2 border-r border-gray-300 text-center font-medium text-gray-700 text-xs" style="width: 40px">No</th>
                                    <th class="p-2 border-r border-gray-300 text-left font-medium text-gray-700 text-xs" style="min-width: 160px">Produk & Layanan</th>
                                    <th class="p-2 border-r border-gray-300 text-center font-medium text-gray-700 text-xs" style="width: 60px">Qty</th>
                                    <th class="p-2 border-r border-gray-300 text-center font-medium text-gray-700 text-xs" style="width: 70px">Satuan</th>
                                    <th class="p-2 border-r border-gray-300 text-center font-medium text-gray-700 text-xs" style="min-width: 110px">Harga Satuan</th>
                                    <th class="p-2 border-r border-gray-300 text-center font-medium text-gray-700 text-xs" style="min-width: 110px">Total</th>
                                    <th class="p-2 text-center font-medium text-gray-700 text-xs" style="width: 50px">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item, idx) in form.faktur_kerja" :key="idx" class="border-b border-gray-200 hover:bg-gray-50">
                                    <td class="p-2 border-r border-gray-300 text-center text-xs">{{ idx + 1 }}</td>
                                    <td class="p-2 border-r border-gray-300">
                                        <InputText v-model="item.nama_produk" placeholder="Produk/Layanan" class="w-full border border-gray-300 rounded px-2 py-1 text-xs" />
                                    </td>
                                    <td class="p-2 border-r border-gray-300">
                                        <InputNumber v-model="item.qty" placeholder="Qty" class="w-full text-center text-xs" :min="1" />
                                    </td>
                                    <td class="p-2 border-r border-gray-300">
                                        <InputText v-model="item.satuan" placeholder="Satuan" class="w-full border border-gray-300 rounded px-2 py-1 text-xs text-center" />
                                    </td>
                                    <td class="p-2 border-r border-gray-300">
                                        <InputNumber v-model="item.harga_satuan" placeholder="0" class="w-full text-right text-xs" :min="0" mode="currency" currency="IDR" locale="id-ID" />
                                    </td>
                                    <td class="p-2 border-r border-gray-300">
                                        <div class="bg-gray-100 border border-gray-300 rounded px-2 py-1 text-xs text-right text-gray-600 overflow-hidden" style="white-space: nowrap; text-overflow: ellipsis">
                                            {{ formatCurrency((item.qty || 0) * (item.harga_satuan || 0)) }}
                                        </div>
                                    </td>
                                    <td class="p-2 text-center">
                                        <Button icon="pi pi-trash" class="bg-red-500 hover:bg-red-600 text-white rounded border-0 text-xs" style="width: 24px; height: 24px" @click="removeFakturKerja(idx)" />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        <div v-if="!form.faktur_kerja || form.faktur_kerja.length === 0" class="p-6 text-center text-gray-500">
                            <i class="pi pi-inbox text-2xl mb-2 block"></i>
                            <p class="text-sm">Belum ada produk/layanan ditambahkan</p>
                            <p class="text-xs">Klik "Tambah Produk/Layanan" untuk menambah item</p>
                        </div>
                    </div>
                    <span v-if="fieldErrors.faktur_kerja || fieldErrors.items" class="text-red-500 text-xs mt-1">
                        {{ fieldErrors.faktur_kerja || fieldErrors.items }}
                    </span>

                    <!-- Summary Section -->
                    <div class="mt-4 bg-white border border-gray-300 rounded-lg overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="w-full min-w-[400px]">
                                <tbody>
                                    <tr class="bg-gray-50 border-b border-gray-300">
                                        <td class="p-3 text-center font-medium text-gray-700 min-w-[200px]">Total</td>
                                        <td class="p-3 border-l border-gray-300 text-right font-medium text-gray-700 min-w-[120px]">
                                            {{ formatCurrency(totalFakturKerja) }}
                                        </td>
                                    </tr>
                                    <tr class="bg-gray-50 border-b border-gray-300">
                                        <td class="p-3 text-center font-medium text-gray-700">
                                            <div class="flex justify-center items-center gap-2">
                                                <span>PPN</span>
                                                <InputGroup class="w-20">
                                                    <InputNumber v-model="form.ppn_percent" :min="0" :max="100" placeholder="11" class="text-center" />
                                                    <InputGroupAddon>%</InputGroupAddon>
                                                </InputGroup>
                                            </div>
                                        </td>
                                        <td class="p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                            {{ formatCurrency(ppnFakturKerja) }}
                                        </td>
                                    </tr>
                                    <tr class="bg-gray-100 border-b border-gray-300">
                                        <td class="p-3 text-center font-bold text-gray-800">Grand Total</td>
                                        <td class="p-3 border-l border-gray-300 text-right font-bold text-gray-800">
                                            {{ formatCurrency(grandTotalFakturKerja) }}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Tipe Jatuh Tempo -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium text-sm">Tipe Jatuh Tempo</label>
                    <div class="flex gap-4">
                        <label class="flex items-center gap-2 text-sm">
                            <input type="radio" value="hari" v-model="form.tipe_jatuh_tempo" />
                            <span>Hari</span>
                        </label>
                        <label class="flex items-center gap-2 text-sm">
                            <input type="radio" value="tanggal" v-model="form.tipe_jatuh_tempo" />
                            <span>Tanggal</span>
                        </label>
                    </div>
                    <span v-if="fieldErrors.tipe_jatuh_tempo" class="text-red-500 text-xs mt-1">{{ fieldErrors.tipe_jatuh_tempo }}</span>
                </div>

                <!-- Jatuh Tempo -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium text-sm">Jatuh Tempo</label>
                    <div v-if="form.tipe_jatuh_tempo === 'hari'" class="max-w-xs">
                        <InputNumber v-model="form.jatuh_tempo" placeholder="Masukkan jumlah hari" class="w-full text-sm" :min="1" />
                        <small class="text-gray-500 mt-1 text-xs">Contoh: 30 (berarti 30 hari dari tanggal terbit)</small>
                    </div>
                    <div v-else class="max-w-xs">
                        <Calendar v-model="form.jatuh_tempo" :key="'calendar-jatuh-tempo-' + calendarKey" dateFormat="dd-mm-yy" placeholder="Pilih tanggal" showIcon class="w-full text-sm" />
                        <small class="text-gray-500 mt-1 text-xs">Pilih tanggal jatuh tempo invoice</small>
                    </div>
                    <span v-if="fieldErrors.jatuh_tempo_days || fieldErrors.jatuh_tempo_date || fieldErrors.jatuh_tempo" class="text-red-500 text-xs mt-1">
                        {{ fieldErrors.jatuh_tempo_days || fieldErrors.jatuh_tempo_date || fieldErrors.jatuh_tempo }}
                    </span>
                </div>
                <!-- Form Actions -->
                <footer class="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-4">
                    <Button type="button" label="Kembali" severity="secondary" @click="router.push({ name: 'invoice_list' })" size="small" />
                    <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" @click="handleSubmit" size="small" />
                </footer>
            </div>
        </div>
    </div>
</template>

<script setup>
import axios from '@/axios'; // pastikan path sesuai
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Import components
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

const route = useRoute();
const router = useRouter();
const id = route.params.id;
const showPenawaranModal = ref(false);
const penawaranList = ref([]); // Isi dari API penawaran
const selectedPenawaran = ref(null);
const penawaranSearch = ref('');
const penawaranRowsPerPage = ref(5);
const penawaranPage = ref(0);
const calendarKey = ref(0); // Key untuk force re-render Calendar

const filteredPenawaranList = computed(() => {
    if (!penawaranSearch.value) return penawaranList.value;
    const s = penawaranSearch.value.toLowerCase();
    return penawaranList.value.filter(
        (item) =>
            (item.number && item.number.toLowerCase().includes(s)) ||
            (item.client_name && item.client_name.toLowerCase().includes(s)) ||
            (item.pic_name && item.pic_name.toLowerCase().includes(s)) ||
            (item.nama_termin && item.nama_termin.toLowerCase().includes(s)) ||
            (item.persentase && item.persentase.toString().includes(s))
    );
});

function onPenawaranPage(event) {
    penawaranPage.value = event.page;
}

function getPenawaranRowClass(data) {
    return selectedPenawaran.value && selectedPenawaran.value.id === data.id ? 'p-highlight' : '';
}

// Fetch penawaran saat modal dibuka
watch(showPenawaranModal, async (val) => {
    if (val) {
        try {
            const res = await axios.get('/penawarans', { params: { per_page: 100, status: 'release' } });
            // Ambil array penawaran dari res.data.data, filter status release
            const penawarans = (res.data.data || []).filter((item) => item.status === 'release');

            // Flatten penawaran dengan termin untuk ditampilkan di tabel
            penawaranList.value = penawarans.flatMap((penawaran) =>
                (penawaran.termins || []).map((termin) => ({
                    id: penawaran.id,
                    number: penawaran.no_surat,
                    client_id: penawaran.client?.id,
                    client_name: penawaran.client?.name || '',
                    pic_name: penawaran.pic_name,
                    pic_phone: penawaran.pic_phone,
                    status: penawaran.status,
                    nama_termin: termin.nama_termin,
                    termin_no: termin.termin_no,
                    persentase: termin.persentase,
                    nominal: termin.nominal,
                    termin_id: termin.id
                }))
            );
            console.log('Fetched penawaran with termins:', penawaranList.value);
            penawaranPage.value = 0; // Reset ke halaman pertama setiap buka modal
        } catch (err) {
            errorMessage.value = 'Gagal mengambil data penawaran';
        }
    }
});

const form = ref({
    tanggal_terbit: '',
    penawaran_number: '',
    termin: '',
    client_name: '',
    client_address: '',
    pic_name: '',
    pic_phone: '',
    invoice_number: '',
    faktur_pajak: '',
    faktur_kerja: [],
    ppn_percent: 11,
    tipe_jatuh_tempo: 'hari',
    jatuh_tempo: null,
    client_id: null // Menambahkan client_id untuk tracking
});

// Watch untuk menghandle perubahan tipe jatuh tempo
watch(
    () => form.value.tipe_jatuh_tempo,
    (newType, oldType) => {
        // Hanya reset jika benar-benar berubah dan bukan saat pertama kali load
        if (oldType && newType !== oldType) {
            form.value.jatuh_tempo = null;
            calendarKey.value++; // Force re-render Calendar
        }
    }
);

// Tambahkan watch ini setelah watch yang sudah ada
watch(
    () => form.value.tipe_jatuh_tempo,
    async (newType) => {
        if (id && newType === 'tanggal' && !form.value.jatuh_tempo) {
            // Re-fetch data jika belum ada jatuh_tempo untuk tipe tanggal
            try {
                const res = await axios.get(`/invoices/${id}`);
                const invoice = res.data;
                if (invoice.jatuh_tempo_date) {
                    form.value.jatuh_tempo = parseDate(invoice.jatuh_tempo_date);
                    calendarKey.value++;
                }
            } catch (err) {
                console.error('Failed to reload jatuh_tempo:', err);
            }
        }
    },
    { immediate: true }
);

const fieldErrors = ref({});
const errorMessage = ref('');
const processing = ref(false);

// Fungsi validasi form
function validateForm() {
    const errors = {};

    // Required fields validation
    if (!form.value.tanggal_terbit) {
        errors.tanggal_terbit = 'Tanggal terbit harus diisi';
    }

    if (!form.value.penawaran_number && !form.value.client_name) {
        errors.client_name = 'Client harus diisi (pilih penawaran atau isi manual)';
    }

    if (!form.value.client_name) {
        errors.client_name = 'Nama client harus diisi';
    }

    if (!form.value.pic_name) {
        errors.pic_name = 'PIC harus diisi';
    }

    if (!form.value.pic_phone) {
        errors.pic_phone = 'No HP harus diisi';
    }

    if (!form.value.client_address) {
        errors.client_address = 'Alamat client harus diisi';
    }

    if (!form.value.faktur_pajak) {
        errors.faktur_pajak = 'Faktur pajak harus diisi';
    }

    // Faktur kerja validation
    if (!form.value.faktur_kerja || form.value.faktur_kerja.length === 0) {
        errors.items = 'Minimal harus ada 1 produk/layanan';
    } else {
        // Validate each item in faktur_kerja
        let hasItemError = false;
        form.value.faktur_kerja.forEach((item, index) => {
            if (!item.nama_produk || !item.qty || !item.satuan || !item.harga_satuan) {
                hasItemError = true;
            }
        });
        if (hasItemError) {
            errors.items = 'Semua field produk/layanan harus diisi lengkap';
        }
    }

    // Tipe jatuh tempo validation
    if (!form.value.tipe_jatuh_tempo) {
        errors.tipe_jatuh_tempo = 'Tipe jatuh tempo harus dipilih';
    }

    // Jatuh tempo validation
    if (!form.value.jatuh_tempo) {
        if (form.value.tipe_jatuh_tempo === 'hari') {
            errors.jatuh_tempo = 'Jumlah hari jatuh tempo harus diisi';
        } else {
            errors.jatuh_tempo = 'Tanggal jatuh tempo harus dipilih';
        }
    } else {
        // Additional validation for specific types
        if (form.value.tipe_jatuh_tempo === 'hari') {
            if (form.value.jatuh_tempo <= 0) {
                errors.jatuh_tempo = 'Jumlah hari harus lebih dari 0';
            }
        } else if (form.value.tipe_jatuh_tempo === 'tanggal') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const jatuhTempo = new Date(form.value.jatuh_tempo);
            jatuhTempo.setHours(0, 0, 0, 0);

            // Hanya validasi untuk create mode
            if (!id && jatuhTempo < today) {
                errors.jatuh_tempo = 'Tanggal jatuh tempo tidak boleh kurang dari hari ini';
            }
        }
    }

    return errors;
}

function formatCurrency(val) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val || 0);
}

function addFakturKerja() {
    form.value.faktur_kerja.push({ nama_produk: '', qty: 1, satuan: '', harga_satuan: 0 });
}

function removeFakturKerja(idx) {
    form.value.faktur_kerja.splice(idx, 1);
}

const totalFakturKerja = computed(() => {
    return form.value.faktur_kerja.reduce((sum, item) => sum + Number(item.qty) * Number(item.harga_satuan), 0);
});

const ppnFakturKerja = computed(() => {
    return (totalFakturKerja.value * (form.value.ppn_percent || 0)) / 100;
});

const grandTotalFakturKerja = computed(() => {
    return totalFakturKerja.value + ppnFakturKerja.value;
});

async function onPenawaranSelect(e) {
    try {
        // Fetch detail penawaran termasuk termins
        const response = await axios.get(`/penawarans/${e.data.id}`);
        const detailPenawaran = response.data;

        // Use the selected termin from e.data instead of always using the first one
        selectedPenawaran.value = {
            ...e.data,
            termin: e.data.nama_termin || e.data.termin || '',
            termin_id: e.data.termin_id,
            client_id: detailPenawaran.client?.id,
            client_name: detailPenawaran.client?.name || '',
            pic_name: detailPenawaran.pic_name || '',
            pic_phone: detailPenawaran.pic_phone || ''
        };
        console.log('Fetched penawaran detail:', detailPenawaran);

        // Auto-fill form with penawaran details
        form.value = {
            ...form.value,
            penawaran_number: detailPenawaran.no_surat || '',
            termin: selectedPenawaran.value.termin,
            client_name: selectedPenawaran.value.client_name,
            client_address: selectedPenawaran.value.client_address,
            pic_name: selectedPenawaran.value.pic_name,
            pic_phone: selectedPenawaran.value.pic_phone
        };
    } catch (err) {
        console.error('Error fetching penawaran detail:', err);
        selectedPenawaran.value = e.data;
    }
}

function confirmPenawaran() {
    if (selectedPenawaran.value) {
        console.log('Selected penawaran:', selectedPenawaran.value);
        form.value.penawaran_number = selectedPenawaran.value.number;
        form.value.termin = selectedPenawaran.value.termin || '';
        form.value.client_name = selectedPenawaran.value.client_name;
        // Tidak mengisi alamat client dari penawaran
        form.value.pic_name = selectedPenawaran.value.pic_name;
        form.value.pic_phone = selectedPenawaran.value.pic_phone;
        showPenawaranModal.value = false;

        // Clear validation errors when penawaran is selected
        fieldErrors.value = {};
    }
}

function resetPenawaran() {
    form.value.penawaran_number = '';
    form.value.termin = '';
    form.value.client_name = '';
    form.value.client_address = '';
    form.value.pic_name = '';
    form.value.pic_phone = '';
    selectedPenawaran.value = null;
}

// Improved parseDate function untuk parsing ISO dates
function parseDate(dateString) {
    if (!dateString) return null;
    if (dateString instanceof Date && !isNaN(dateString.getTime())) {
        return dateString;
    }
    if (typeof dateString !== 'string') {
        // Try to coerce to string
        dateString = String(dateString);
    }
    // ISO 8601 or with timezone (2025-09-03T00:00:00.000Z or 2025-09-03T00:00:00.000000Z)
    if (/^\d{4}-\d{2}-\d{2}T/.test(dateString)) {
        // Handle 6 digit microsecond (000000Z) to 3 digit (000Z)
        let fixedDateString = dateString;
        const isoMicroMatch = dateString.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z)$/);
        if (isoMicroMatch) {
            // Remove last 3 digits before 'Z'
            fixedDateString = dateString.replace(/(\.\d{3})\d{3}(Z)/, '$1$2');
        }
        const d = new Date(fixedDateString);
        if (!isNaN(d.getTime())) return d;
    }
    // YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        const [year, month, day] = dateString.split('-').map(Number);
        const d = new Date(year, month - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    // DD-MM-YYYY
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
        const [day, month, year] = dateString.split('-').map(Number);
        const d = new Date(year, month - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    // DD/MM/YYYY
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
        const [day, month, year] = dateString.split('/').map(Number);
        const d = new Date(year, month - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    // Fallback: try new Date directly
    const fallback = new Date(dateString);
    if (!isNaN(fallback.getTime())) return fallback;
    console.warn('Failed to parse date:', dateString);
    return null;
}

// Helper to format Date to YYYY-MM-DD string
function formatDateYMD(date) {
    if (!date) return '';
    if (typeof date === 'string') {
        // If already in YYYY-MM-DD, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
        // Try parse string to Date
        date = parseDate(date);
    }
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function handleSubmit() {
    processing.value = true;
    fieldErrors.value = {};
    errorMessage.value = '';
    try {
        // Validate form
        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            fieldErrors.value = validationErrors;
            errorMessage.value = 'Mohon lengkapi semua field yang wajib diisi';
            const firstError = document.querySelector('.text-red-500');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        const clientId = id ? selectedPenawaran.value?.client_id || form.value.client_id : selectedPenawaran.value?.client_id;
        const payload = {
            tanggal_terbit: formatDateYMD(form.value.tanggal_terbit),
            no_invoice: form.value.invoice_number || undefined,
            client_id: clientId,
            client_name: form.value.client_name,
            client_pic: form.value.pic_name,
            client_phone: form.value.pic_phone,
            client_address: form.value.client_address,
            faktur_pajak: form.value.faktur_pajak,
            ppn_percent: form.value.ppn_percent,
            tipe_jatuh_tempo: form.value.tipe_jatuh_tempo,
            jatuh_tempo_days: form.value.tipe_jatuh_tempo === 'hari' ? parseInt(form.value.jatuh_tempo) : null,
            jatuh_tempo_date: form.value.tipe_jatuh_tempo === 'tanggal' && form.value.jatuh_tempo ? formatDateYMD(form.value.jatuh_tempo) : null,
            items: form.value.faktur_kerja.map((item) => ({
                nama: item.nama_produk,
                qty: Number(item.qty),
                satuan: item.satuan,
                harga_satuan: Number(item.harga_satuan)
            }))
        };
        if (selectedPenawaran.value) {
            payload.penawaran_id = selectedPenawaran.value.id;
            if (selectedPenawaran.value.termin_id) {
                payload.penawaran_termin_id = selectedPenawaran.value.termin_id;
            }
        }
        let response;
        if (id) {
            response = await axios.put(`/invoices/${id}`, payload);
        } else {
            response = await axios.post('/invoices', payload);
        }
        router.push({
            name: 'invoice_list',
            query: { success: 'true' }
        });
    } catch (err) {
        console.error('Error submitting form:', err);
        if (err.response?.data?.errors) {
            fieldErrors.value = err.response.data.errors;
        } else {
            errorMessage.value = err.response?.data?.message || 'Terjadi kesalahan saat menyimpan data';
        }
        const firstError = document.querySelector('.text-red-500');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
        processing.value = false;
    }
}

onMounted(async () => {
    if (id) {
        try {
            const res = await axios.get(`/invoices/${id}`);
            const invoice = res.data;
            console.log('Invoice API response:', invoice);

            // Konversi jatuh_tempo_date ke Date object jika tipe tanggal
            let jatuhTempoValue = null;
            if (invoice.tipe_jatuh_tempo === 'hari') {
                jatuhTempoValue = invoice.jatuh_tempo_days;
            } else if (invoice.tipe_jatuh_tempo === 'tanggal') {
                if (invoice.jatuh_tempo_date) {
                    jatuhTempoValue = parseDate(invoice.jatuh_tempo_date);
                    if (!(jatuhTempoValue instanceof Date) || isNaN(jatuhTempoValue.getTime())) {
                        console.warn('Failed to parse jatuh_tempo_date:', invoice.jatuh_tempo_date);
                        jatuhTempoValue = null;
                    }
                } else {
                    jatuhTempoValue = null;
                }
            }

            // Fallback: cari items atau details
            let fakturKerjaArr = [];
            if (Array.isArray(invoice.details) && invoice.details.length > 0) {
                fakturKerjaArr = invoice.details.map((item) => ({
                    nama_produk: item.nama || item.nama_produk || item.product_name || '',
                    qty: parseFloat(item.qty) || item.quantity || 1,
                    satuan: item.satuan || item.unit || '',
                    harga_satuan: parseFloat(item.harga_satuan) || item.price || 0
                }));
            } else if (Array.isArray(invoice.items) && invoice.items.length > 0) {
                fakturKerjaArr = invoice.items.map((item) => ({
                    nama_produk: item.nama || item.nama_produk || item.product_name || '',
                    qty: parseFloat(item.qty) || item.quantity || 1,
                    satuan: item.satuan || item.unit || '',
                    harga_satuan: parseFloat(item.harga_satuan) || item.price || 0
                }));
            }

            // Simpan referensi selectedPenawaran untuk edit mode
            if (invoice.penawaran) {
                selectedPenawaran.value = {
                    id: invoice.penawaran.id,
                    number: invoice.penawaran.no_surat,
                    client_id: invoice.client_id,
                    client_name: invoice.client_name,
                    pic_name: invoice.client_pic,
                    pic_phone: invoice.client_phone,
                    termin: invoice.termin?.nama_termin || '',
                    termin_id: invoice.penawaran_termin_id
                };
            }

            // Set form value DENGAN jatuh_tempo langsung
            form.value = {
                ...form.value,
                tanggal_terbit: parseDate(invoice.tanggal_terbit),
                penawaran_number: invoice.penawaran?.no_surat || '',
                termin: invoice.termin?.nama_termin || invoice.termin || '',
                client_name: invoice.client_name,
                client_address: invoice.client_address,
                pic_name: invoice.client_pic,
                pic_phone: invoice.client_phone,
                invoice_number: invoice.no_invoice,
                faktur_pajak: invoice.faktur_pajak,
                faktur_kerja: fakturKerjaArr,
                ppn_percent: invoice.ppn_percent || 11,
                tipe_jatuh_tempo: invoice.tipe_jatuh_tempo,
                client_id: invoice.client_id,
                jatuh_tempo: jatuhTempoValue // LANGSUNG SET DI SINI
            };

            console.log('Form after mapping:', form.value);
            console.log('Parsed jatuh_tempo:', jatuhTempoValue);

            // Force update calendar setelah semua data di-set
            await new Promise((resolve) => setTimeout(resolve, 50));
            calendarKey.value++;
        } catch (err) {
            console.error('Gagal fetch invoice:', err);
            errorMessage.value = 'Gagal mengambil data invoice';
        }
    }
});
</script>
