<template>
    <div class="flex">
        <div class="card w-full">
            <header class="mb-6">
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Invoice</div>
            </header>

            <div v-if="errorMessage" class="bg-red-100 text-red-700 p-3 rounded mb-4">
                {{ errorMessage }}
            </div>

            <div class="grid gap-6 w-full max-w-4xl">
                <!-- Tanggal Terbit -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Tanggal Terbit</label>
                    <Calendar v-model="form.tanggal_terbit" dateFormat="dd-mm-yy" showIcon class="w-full" />
                    <span v-if="fieldErrors.tanggal_terbit" class="text-red-500 text-xs mt-1">{{ fieldErrors.tanggal_terbit }}</span>
                </div>

                <!-- Penawaran -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Penawaran</label>
                    <div class="flex gap-2 items-center">
                        <InputText v-model="form.penawaran_number" placeholder="Pilih Penawaran" class="w-full bg-gray-100" readonly />
                        <Button
                            icon="pi pi-search"
                            @click="
                                resetPenawaran();
                                showPenawaranModal = true;
                            "
                        />
                    </div>
                    <span v-if="fieldErrors.penawaran" class="text-red-500 text-xs mt-1">{{ fieldErrors.penawaran }}</span>
                </div>

                <!-- Modal Penawaran -->
                <Dialog v-model:visible="showPenawaranModal" header="Daftar Penawaran" :modal="true" :style="{ width: '800px' }">
                    <div>
                        <div class="flex justify-between items-center mb-4">
                            <div class="flex items-center gap-2">
                                <span class="text-sm text-gray-600">Show</span>
                                <Dropdown v-model="penawaranRowsPerPage" :options="[5, 10, 20]" class="w-20" />
                                <span class="text-sm text-gray-600">entries</span>
                            </div>
                            <InputText v-model="penawaranSearch" placeholder="Search..." class="w-60" />
                        </div>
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
                        >
                            <Column field="number" header="No Penawaran" />
                            <Column field="client_name" header="Client" />
                            <Column field="pic_name" header="PIC" />
                            <Column field="pic_phone" header="No HP" />
                            <Column field="termin" header="Termin" />
                        </DataTable>
                        <div class="flex justify-end gap-2 mt-4">
                            <Button label="Tutup" @click="showPenawaranModal = false" severity="secondary" />
                            <Button label="Pilih Data" @click="confirmPenawaran" :disabled="!selectedPenawaran" />
                        </div>
                    </div>
                </Dialog>

                <!-- Termin -->
                <div class="flex flex-col">
                    <label class="mb-2 font-medium">Termin</label>
                    <InputText v-model="form.termin" placeholder="Termin" class="w-full" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                </div>

                <!-- Client -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Client</label>
                    <InputText v-model="form.client_name" placeholder="Client" class="w-full" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                    <span v-if="fieldErrors.client_name" class="text-red-500 text-xs mt-1">{{ fieldErrors.client_name }}</span>
                </div>

                <!-- PIC & No HP -->
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col">
                        <label class="required mb-2 font-medium">PIC</label>
                        <InputText v-model="form.pic_name" placeholder="PIC" class="w-full" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                        <span v-if="fieldErrors.pic_name" class="text-red-500 text-xs mt-1">{{ fieldErrors.pic_name }}</span>
                    </div>
                    <div class="flex flex-col">
                        <label class="required mb-2 font-medium">No HP</label>
                        <InputText v-model="form.pic_phone" placeholder="No HP" class="w-full" :readonly="!!form.penawaran_number" :style="form.penawaran_number ? 'background-color: #f3f4f6;' : ''" />
                        <span v-if="fieldErrors.pic_phone" class="text-red-500 text-xs mt-1">{{ fieldErrors.pic_phone }}</span>
                    </div>
                </div>

                <!-- Alamat Client -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Alamat Client</label>
                    <Textarea v-model="form.client_address" placeholder="Alamat Client" class="w-full" rows="2" :readonly="false" />
                    <span v-if="fieldErrors.client_address" class="text-red-500 text-xs mt-1">{{ fieldErrors.client_address }}</span>
                </div>

                <!-- No Invoice -->
                <div class="flex flex-col">
                    <label class="mb-2 font-medium">No Invoice</label>
                    <InputText v-model="form.invoice_number" placeholder="No Invoice" class="w-full" />
                    <small class="text-red-500 mt-1">Generate otomatis jika dikosongkan.</small>
                </div>

                <!-- Faktur Pajak -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Faktur Pajak</label>
                    <InputText v-model="form.faktur_pajak" placeholder="Faktur Pajak" class="w-full" />
                    <span v-if="fieldErrors.faktur_pajak" class="text-red-500 text-xs mt-1">{{ fieldErrors.faktur_pajak }}</span>
                </div>

                <!-- Faktur Kerja (Produk & Layanan) -->
                <div class="flex flex-col">
                    <div class="flex justify-between items-center mb-4">
                        <label class="required font-medium text-gray-700 mb-2">Faktur Kerja</label>
                        <Button label="+ Tambah Produk/Layanan" class="bg-teal-500 hover:bg-teal-600 text-white px-2 py-1 rounded border-0 mb-2 min-w-0 w-auto text-sm" size="small" @click="addFakturKerja" />
                    </div>
                    <div class="border border-gray-300 rounded-lg overflow-hidden bg-white">
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300">
                            <div class="col-span-1 p-3 border-r border-gray-300 text-center font-medium text-gray-700">No.</div>
                            <div class="col-span-3 p-3 border-r border-gray-300 text-left font-medium text-gray-700">Produk & Layanan</div>
                            <div class="col-span-1 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Qty.</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Satuan</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Harga Satuan</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 text-center font-medium text-gray-700">Total</div>
                            <div class="col-span-1 p-3 text-center font-medium text-gray-700">Aksi</div>
                        </div>
                        <div v-for="(item, idx) in form.faktur_kerja" :key="idx" class="grid grid-cols-12 border-b border-gray-200 hover:bg-gray-50">
                            <div class="col-span-1 p-3 border-r border-gray-300 text-center flex items-center justify-center">{{ idx + 1 }}</div>
                            <div class="col-span-3 p-3 border-r border-gray-300">
                                <InputText v-model="item.nama_produk" placeholder="Produk/Layanan" class="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                            </div>
                            <div class="col-span-1 p-3 border-r border-gray-300">
                                <InputNumber v-model="item.qty" placeholder="Qty" class="w-full text-center" :min="1" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <InputText v-model="item.satuan" placeholder="Satuan" class="w-full border border-gray-300 rounded px-3 py-2 text-sm text-center" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <InputNumber v-model="item.harga_satuan" placeholder="Harga Satuan" class="w-full text-right" :min="0" mode="currency" currency="IDR" locale="id-ID" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <div class="bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-right text-gray-600">
                                    {{ formatCurrency((item.qty || 0) * (item.harga_satuan || 0)) }}
                                </div>
                            </div>
                            <div class="col-span-1 p-3 text-center flex items-center justify-center">
                                <Button icon="pi pi-trash" class="bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded flex items-center justify-center border-0" size="small" @click="removeFakturKerja(idx)" />
                            </div>
                        </div>
                        <div v-if="!form.faktur_kerja || form.faktur_kerja.length === 0" class="p-8 text-center text-gray-500">
                            <i class="pi pi-inbox text-3xl mb-2 block"></i>
                            <p>Belum ada produk/layanan ditambahkan</p>
                            <p class="text-sm">Klik "Tambah Produk/Layanan" untuk menambah item</p>
                        </div>
                    </div>
                    <span v-if="fieldErrors.faktur_kerja || fieldErrors.items" class="text-red-500 text-xs mt-1">
                        {{ fieldErrors.faktur_kerja || fieldErrors.items }}
                    </span>

                    <!-- Summary Section -->
                    <div class="mt-4 bg-white border border-gray-300 rounded-lg overflow-hidden">
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700">Total</div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(totalFakturKerja) }}
                            </div>
                        </div>
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300 items-center">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700 flex justify-center items-center">
                                <span>PPN</span>
                                <InputGroup class="w-32 ml-2">
                                    <InputNumber v-model="form.ppn_percent" :min="0" :max="100" placeholder="11" class="text-center" />
                                    <InputGroupAddon>%</InputGroupAddon>
                                </InputGroup>
                            </div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(ppnFakturKerja) }}
                            </div>
                        </div>
                        <div class="grid grid-cols-12 bg-gray-100 border-b border-gray-300">
                            <div class="col-span-9 p-3 text-center font-bold text-gray-800">Grand Total</div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-bold text-gray-800">
                                {{ formatCurrency(grandTotalFakturKerja) }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tipe Jatuh Tempo -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Tipe Jatuh Tempo</label>
                    <div class="flex gap-4">
                        <label class="flex items-center gap-2">
                            <input type="radio" value="hari" v-model="form.tipe_jatuh_tempo" />
                            <span>Hari</span>
                        </label>
                        <label class="flex items-center gap-2">
                            <input type="radio" value="tanggal" v-model="form.tipe_jatuh_tempo" />
                            <span>Tanggal</span>
                        </label>
                    </div>
                    <span v-if="fieldErrors.tipe_jatuh_tempo" class="text-red-500 text-xs mt-1">{{ fieldErrors.tipe_jatuh_tempo }}</span>
                </div>

                <!-- Jatuh Tempo -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Jatuh Tempo</label>
                    <div v-if="form.tipe_jatuh_tempo === 'hari'">
                        <InputNumber v-model="form.jatuh_tempo" placeholder="Masukkan jumlah hari" class="w-full" :min="1" />
                        <small class="text-gray-500 mt-1">Contoh: 30 (berarti 30 hari dari tanggal terbit)</small>
                    </div>
                    <div v-else>
                        <Calendar v-model="form.jatuh_tempo" :minDate="id ? null : new Date()" dateFormat="dd-mm-yy" placeholder="Pilih tanggal" showIcon class="w-full" />
                        <small class="text-gray-500 mt-1">Pilih tanggal jatuh tempo invoice</small>
                    </div>
                    <span v-if="fieldErrors.jatuh_tempo_days || fieldErrors.jatuh_tempo_date || fieldErrors.jatuh_tempo" class="text-red-500 text-xs mt-1">
                        {{ fieldErrors.jatuh_tempo_days || fieldErrors.jatuh_tempo_date || fieldErrors.jatuh_tempo }}
                    </span>
                </div>

                <!-- Form Actions -->
                <footer class="flex justify-end gap-3 mt-8 pt-4">
                    <Button type="button" label="Kembali" severity="secondary" @click="router.push({ name: 'invoice_list' })" />
                    <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" @click="handleSubmit" />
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

const filteredPenawaranList = computed(() => {
    // Filter out penawaran with status 'void'
    let list = penawaranList.value.filter((item) => item.status !== 'void');
    if (!penawaranSearch.value) return list;
    const s = penawaranSearch.value.toLowerCase();
    return list.filter(
        (item) =>
            (item.number && item.number.toLowerCase().includes(s)) ||
            (item.client_name && item.client_name.toLowerCase().includes(s)) ||
            (item.pic_name && item.pic_name.toLowerCase().includes(s)) ||
            (item.pic_phone && item.pic_phone.toLowerCase().includes(s)) ||
            (item.termin && item.termin.toLowerCase().includes(s))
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
            const res = await axios.get('/penawarans', { params: { per_page: 100 } });
            // Ambil array penawaran dari res.data.data
            penawaranList.value = (res.data.data || []).map((item) => ({
                id: item.id,
                number: item.no_surat,
                client_id: item.client?.id,
                client_name: item.client?.name || '',
                pic_name: item.pic_name,
                pic_phone: item.pic_phone,
                termin: item.termins?.[0]?.nama_termin || item.termins?.[0]?.termin_no || '',
                termin_id: item.termins?.[0]?.id,
                status: item.status || ''
            }));
            console.log('Fetched penawaran:', penawaranList.value);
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
        }
    }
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

        selectedPenawaran.value = {
            ...e.data,
            termin: detailPenawaran.termins?.[0]?.nama_termin || detailPenawaran.termins?.[0]?.termin_no || '',
            termin_id: detailPenawaran.termins?.[0]?.id,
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

// Helper function to parse date strings to Date objects
function parseDate(dateString) {
    if (!dateString) return null;

    // Handle different date formats
    if (dateString instanceof Date) {
        return dateString;
    }

    // Try parsing ISO format first
    const isoDate = new Date(dateString);
    if (!isNaN(isoDate.getTime())) {
        return isoDate;
    }

    // Try parsing DD-MM-YYYY format
    if (typeof dateString === 'string') {
        // Handle format with dashes (DD-MM-YYYY)
        if (dateString.includes('-')) {
            const parts = dateString.split('-');
            if (parts.length === 3) {
                const day = parseInt(parts[0]);
                const month = parseInt(parts[1]) - 1; // Month is 0-based
                const year = parseInt(parts[2]);
                const result = new Date(year, month, day);
                if (!isNaN(result.getTime())) {
                    return result;
                }
            }
        }

        // Handle format with slashes (DD/MM/YYYY)
        if (dateString.includes('/')) {
            const parts = dateString.split('/');
            if (parts.length === 3) {
                const day = parseInt(parts[0]);
                const month = parseInt(parts[1]) - 1; // Month is 0-based
                const year = parseInt(parts[2]);
                const result = new Date(year, month, day);
                if (!isNaN(result.getTime())) {
                    return result;
                }
            }
        }
    }

    console.warn('Failed to parse date:', dateString);
    return null;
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

            // Scroll to first error
            const firstError = document.querySelector('.text-red-500');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Pastikan client_id ada saat edit
        const clientId = id ? selectedPenawaran.value?.client_id || form.value.client_id : selectedPenawaran.value?.client_id;

        const payload = {
            tanggal_terbit: form.value.tanggal_terbit,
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
            jatuh_tempo_date: form.value.tipe_jatuh_tempo === 'tanggal' ? form.value.jatuh_tempo : null,
            items: form.value.faktur_kerja.map((item) => ({
                nama: item.nama_produk, // Changed from nama_produk to nama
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
            console.log('Loading invoice data for ID:', id);
            const response = await axios.get(`/invoices/${id}`);
            const invoice = response.data;
            console.log('Loaded invoice data:', invoice);

            // Get penawaran details if exists
            let penawaranDetails = null;
            if (invoice.penawaran?.id) {
                try {
                    const penawaranResponse = await axios.get(`/penawarans/${invoice.penawaran.id}`);
                    penawaranDetails = penawaranResponse.data;
                    console.log('Loaded penawaran details:', penawaranDetails);
                } catch (err) {
                    console.error('Error fetching penawaran details:', err);
                }
            }

            // Parse dates properly
            let tanggalTerbit = null;
            if (invoice.tanggal_terbit) {
                tanggalTerbit = parseDate(invoice.tanggal_terbit);
            }

            // Handle jatuh tempo based on type
            let jatuhTempo = null;
            const tipeJatuhTempo = invoice.tipe_jatuh_tempo || 'hari';

            if (tipeJatuhTempo === 'hari') {
                // Untuk tipe hari, langsung gunakan nilai days
                jatuhTempo = invoice.jatuh_tempo_days !== null ? parseInt(invoice.jatuh_tempo_days) : 30;
            } else if (tipeJatuhTempo === 'tanggal') {
                // Untuk tipe tanggal, parse tanggal dari jatuh_tempo_date
                const parsedDate = parseDate(invoice.jatuh_tempo_date);
                if (parsedDate) {
                    jatuhTempo = parsedDate;
                } else {
                    console.warn('Failed to parse jatuh_tempo_date:', invoice.jatuh_tempo_date);
                    // Fallback ke tanggal hari ini jika parsing gagal
                    jatuhTempo = new Date();
                }
            }

            console.log('Parsed jatuh tempo:', {
                type: tipeJatuhTempo,
                value: jatuhTempo,
                original_days: invoice.jatuh_tempo_days,
                original_date: invoice.jatuh_tempo_date
            });

            // Log data sebelum mengisi form
            console.log('Raw invoice data:', {
                tipe_jatuh_tempo: invoice.tipe_jatuh_tempo,
                jatuh_tempo_days: invoice.jatuh_tempo_days,
                jatuh_tempo_date: invoice.jatuh_tempo_date
            });

            // Tentukan nilai jatuh tempo yang benar
            let finalJatuhTempo = null;
            const finalTipeJatuhTempo = invoice.tipe_jatuh_tempo || 'tanggal';

            if (finalTipeJatuhTempo === 'hari') {
                finalJatuhTempo = invoice.jatuh_tempo_days ? parseInt(invoice.jatuh_tempo_days) : 30;
            } else {
                // Untuk tipe tanggal
                if (invoice.jatuh_tempo_date) {
                    finalJatuhTempo = parseDate(invoice.jatuh_tempo_date);
                    if (!finalJatuhTempo) {
                        // Jika parsing gagal, coba parse sebagai ISO string
                        finalJatuhTempo = new Date(invoice.jatuh_tempo_date);
                    }
                }
                // Jika masih null, gunakan tanggal default (hari ini)
                if (!finalJatuhTempo) {
                    finalJatuhTempo = new Date();
                }
            }

            console.log('Final jatuh tempo values:', {
                type: finalTipeJatuhTempo,
                value: finalJatuhTempo
            });

            // Populate form with invoice data
            form.value = {
                tanggal_terbit: tanggalTerbit,
                penawaran_number: invoice.penawaran?.no_surat || '',
                termin: invoice.termin?.nama_termin || penawaranDetails?.termins?.[0]?.nama_termin || '',
                client_name: invoice.client_name || penawaranDetails?.client?.name || '',
                client_address: invoice.client_address || '', // Hanya mengambil dari invoice
                client_id: invoice.client_id, // Simpan client_id di form juga
                pic_name: invoice.client_pic || penawaranDetails?.pic_name || '',
                pic_phone: invoice.client_phone || penawaranDetails?.pic_phone || '',
                invoice_number: invoice.no_invoice,
                faktur_pajak: invoice.faktur_pajak,
                faktur_kerja:
                    invoice.details?.map((detail) => ({
                        nama_produk: detail.nama || detail.nama_produk,
                        qty: parseInt(detail.qty) || 1,
                        satuan: detail.satuan,
                        harga_satuan: parseFloat(detail.harga_satuan) || 0
                    })) || [],
                ppn_percent: invoice.ppn_percent || 11,
                tipe_jatuh_tempo: finalTipeJatuhTempo,
                jatuh_tempo: finalJatuhTempo
            };

            // Set selected penawaran if exists
            if (invoice.penawaran) {
                selectedPenawaran.value = {
                    id: invoice.penawaran.id,
                    number: invoice.penawaran.no_surat,
                    client_id: invoice.client_id || penawaranDetails?.client?.id,
                    client_name: invoice.client_name,
                    client_address: invoice.client_address,
                    pic_name: invoice.client_pic,
                    pic_phone: invoice.client_phone,
                    termin: invoice.termin?.nama_termin || '',
                    termin_id: invoice.termin?.id
                };
            }

            console.log('Final form data:', form.value);
            console.log('Final selected penawaran:', selectedPenawaran.value);
        } catch (err) {
            errorMessage.value = 'Gagal memuat data invoice';
            console.error('Error loading invoice:', err);
        }
    } else {
        // Set default values for create mode
        form.value.tanggal_terbit = new Date();
        form.value.tipe_jatuh_tempo = 'hari';
        form.value.jatuh_tempo = 30; // Default 30 days
        form.value.ppn_percent = 11; // Default PPN 11%

        // Add one empty item to faktur_kerja
        addFakturKerja();
    }
});

onMounted(async () => {
    if (id) {
        try {
            const res = await axios.get(`/invoices/${id}`);
            const invoice = res.data;

            form.value = {
                ...form.value,
                tanggal_terbit: parseDate(invoice.tanggal_terbit),
                penawaran_number: invoice.penawaran?.no_surat || '',
                termin: invoice.termin || '',
                client_name: invoice.client_name,
                client_address: invoice.client_address,
                pic_name: invoice.client_pic,
                pic_phone: invoice.client_phone,
                invoice_number: invoice.no_invoice,
                faktur_pajak: invoice.faktur_pajak,
                faktur_kerja: invoice.items.map((item) => ({
                    nama_produk: item.nama,
                    qty: item.qty,
                    satuan: item.satuan,
                    harga_satuan: item.harga_satuan
                })),
                ppn_percent: invoice.ppn_percent,
                tipe_jatuh_tempo: invoice.tipe_jatuh_tempo,
                jatuh_tempo: invoice.tipe_jatuh_tempo === 'hari' ? invoice.jatuh_tempo_days : parseDate(invoice.jatuh_tempo_date),
                client_id: invoice.client_id
            };
        } catch (err) {
            console.error('Gagal fetch invoice:', err);
            errorMessage.value = 'Gagal mengambil data invoice';
        }
    }
});
</script>
