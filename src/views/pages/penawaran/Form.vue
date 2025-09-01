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
                    <InputText v-model="form.no_surat" placeholder="No. Surat" class="w-full" />
                    <small class="text-red-500 mt-1">Generate otomatis jika dikosongkan.</small>
                </div>

                <!-- Perihal -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Perihal</label>
                    <InputText v-model="form.perihal" placeholder="Perihal" class="w-full" />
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
                </div>

                <!-- Client -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Client</label>
                    <div class="relative">
                        <Dropdown v-model="form.client_id" :options="clientOptions" optionLabel="name" optionValue="id" placeholder="Client" class="w-full" filter @change="onClientChange" />
                        <i class="pi pi-search absolute right-3 top-1/2 transform -translate-y-1/2 text-teal-500"></i>
                    </div>
                </div>

                <!-- PIC & No HP -->
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col">
                        <label class="mb-2 font-medium">PIC</label>
                        <InputText v-model="form.pic" placeholder="PIC" class="w-full bg-gray-100" readonly />
                    </div>
                    <div class="flex flex-col">
                        <label class="mb-2 font-medium">No HP</label>
                        <InputText v-model="form.no_hp" placeholder="No HP" class="w-full bg-gray-100" readonly />
                    </div>
                </div>

                <!-- Nama Project -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Nama Project</label>
                    <InputText v-model="form.nama_project" placeholder="Nama Project" class="w-full" />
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
                                        <InputText v-model="task.name" placeholder="Task" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="task.estimasi" placeholder="Estimasi" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <Button icon="pi pi-trash" severity="danger" size="small" text rounded @click="removeTask(idx)" />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Besaran Biaya -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Besaran Biaya (Rp.)</label>
                    <InputNumber v-model="form.biaya" :min="0" mode="currency" currency="IDR" locale="id-ID" class="w-full" placeholder="Besaran Biaya" />
                </div>

                <!-- Terbilang -->
                <div class="flex flex-col">
                    <label class="required mb-2 font-medium">Terbilang</label>
                    <InputText v-model="form.terbilang" placeholder="Terbilang" class="w-full" />
                </div>

                <!-- Detail Pekerjaan -->
                <div class="flex flex-col">
                    <div class="flex justify-between items-center mb-4">
                        <label class="required font-medium text-gray-700">Detail Pekerjaan</label>
                        <Button label="+ Tambah Pekerjaan" class="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded border-0" size="small" @click="addJob" />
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
                        <div v-for="(job, idx) in form.jobs" :key="idx" class="grid grid-cols-12 border-b border-gray-200 hover:bg-gray-50">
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
                                <InputText v-model="job.biaya" placeholder="Biaya" class="w-full border border-gray-300 rounded px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                            </div>
                            <div class="col-span-2 p-3 border-r border-gray-300">
                                <div class="bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-right text-gray-600">
                                    {{ formatCurrency((job.qty || 0) * (job.biaya || 0)) }}
                                </div>
                            </div>
                            <div class="col-span-1 p-3 text-center flex items-center justify-center">
                                <Button icon="pi pi-trash" class="bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded flex items-center justify-center border-0" size="small" @click="removeJob(idx)" />
                            </div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!form.jobs || form.jobs.length === 0" class="p-8 text-center text-gray-500">
                            <i class="pi pi-inbox text-3xl mb-2 block"></i>
                            <p>Belum ada pekerjaan ditambahkan</p>
                            <p class="text-sm">Klik "Tambah Pekerjaan" untuk menambah item</p>
                        </div>
                    </div>

                    <!-- Summary Section -->
                    <div class="mt-4 bg-white border border-gray-300 rounded-lg overflow-hidden">
                        <!-- Total Row -->
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700">Total</div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(totalJob) }}
                            </div>
                        </div>

                        <!-- PPN Row - Fixed Alignment -->
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-300 items-center">
                            <div class="col-span-9 p-3 text-center font-medium text-gray-700 flex justify-center items-center">
                                <span>PPN</span>
                                <InputGroup class="w-32 ml-2">
                                    <InputNumber v-model="form.ppn" :min="0" :max="100" placeholder="11" class="text-center" />
                                    <InputGroupAddon>%</InputGroupAddon>
                                </InputGroup>
                            </div>
                            <div class="col-span-2 p-3 border-l border-gray-300 text-right font-medium text-gray-700">
                                {{ formatCurrency(ppnValue) }}
                            </div>
                        </div>

                        <!-- Grand Total Row -->
                        <div class="grid grid-cols-12 bg-gray-100 border-b border-gray-300">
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
                                        <InputText v-model="term.termin" placeholder="Termin" class="w-full border-0 bg-transparent" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="term.persen" placeholder="Persentase" class="w-full border-0 bg-transparent" />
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
                </div>

                <!-- Form Actions -->
                <footer class="flex justify-end gap-3 mt-8 pt-4">
                    <Button type="button" label="Kembali" severity="secondary" @click="router.push({ name: 'penawaran_list' })" />
                    <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing || !isFormValid" @click="handleSubmit" />
                </footer>
            </div>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import Button from 'primevue/button';
import Calendar from 'primevue/calendar';
import Dropdown from 'primevue/dropdown';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

const clientOptions = ref([]);

const form = ref({
    type: 'DIM',
    no_surat: '',
    perihal: '',
    lampiran: '',
    tanggal_terbit: '',
    client_id: '',
    pic: '',
    no_hp: '',
    nama_project: '',
    tasks: [{ name: '', estimasi: '' }],
    biaya: null,
    terbilang: '',
    jobs: [{ modul: '', qty: 1, satuan: '', biaya: null }],
    ppn: 11,
    termins: [{ termin: '', persen: null, keterangan: '' }]
});

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const onClientChange = () => {
    const selectedClient = clientOptions.value.find((client) => client.id === form.value.client_id);
    if (selectedClient) {
        form.value.pic = selectedClient.pic || '';
        form.value.no_hp = selectedClient.no_hp || '';
    }
};

const addTask = () => {
    form.value.tasks.push({ name: '', estimasi: '' });
};

const removeTask = (idx) => {
    if (form.value.tasks.length > 1) {
        form.value.tasks.splice(idx, 1);
    }
};

const addJob = () => {
    form.value.jobs.push({ modul: '', qty: 1, satuan: '', biaya: null });
};

const removeJob = (idx) => {
    if (form.value.jobs.length > 1) {
        form.value.jobs.splice(idx, 1);
    }
};

const addTermin = () => {
    form.value.termins.push({ termin: '', persen: null, keterangan: '' });
};

const removeTermin = (idx) => {
    if (form.value.termins.length > 1) {
        form.value.termins.splice(idx, 1);
    }
};

const totalJob = computed(() => {
    return form.value.jobs.reduce((sum, job) => {
        const qty = parseFloat(job.qty) || 0;
        const biaya = parseFloat(job.biaya) || 0;
        return sum + qty * biaya;
    }, 0);
});

const ppnValue = computed(() => {
    return Math.round((totalJob.value * (form.value.ppn || 0)) / 100);
});

const grandTotal = computed(() => {
    return totalJob.value + ppnValue.value;
});

const isFormValid = computed(() => {
    return (
        form.value.type &&
        form.value.perihal &&
        form.value.tanggal_terbit &&
        form.value.client_id &&
        form.value.nama_project &&
        form.value.tasks.some((task) => task.name.trim()) &&
        form.value.biaya > 0 &&
        form.value.terbilang &&
        form.value.jobs.some((job) => job.modul.trim()) &&
        form.value.termins.some((term) => term.termin.trim())
    );
});

const loadClients = async () => {
    try {
        const response = await apiClient.get('/clients');
        clientOptions.value = (response.data.data || []).map((c) => ({
            id: c.id,
            name: c.name,
            pic: c.pic || '',
            no_hp: c.no_hp || ''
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

const handleSubmit = async () => {
    if (!isFormValid.value) {
        errorMessage.value = 'Mohon lengkapi semua data yang wajib diisi.';
        return;
    }

    processing.value = true;
    errorMessage.value = '';

    try {
        const payload = {
            ...form.value,
            tanggal_terbit: formatDate(form.value.tanggal_terbit),
            jobs: form.value.jobs.map((job) => ({
                ...job,
                qty: parseFloat(job.qty) || 0,
                biaya: parseFloat(job.biaya) || 0,
                total: (parseFloat(job.qty) || 0) * (parseFloat(job.biaya) || 0)
            })),
            total: totalJob.value,
            ppn: form.value.ppn,
            ppn_value: ppnValue.value,
            grand_total: grandTotal.value
        };

        if (id) {
            await apiClient.put(`/penawaran/${id}`, payload);
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Penawaran berhasil diperbarui!', life: 3000 });
        } else {
            await apiClient.post('/penawaran', payload);
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Penawaran berhasil disimpan!', life: 3000 });
        }
        router.push({ name: 'penawaran-list' });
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
        const response = await apiClient.get(`/penawaran/${id}`);
        const data = response.data;

        form.value = {
            ...form.value,
            ...data,
            tanggal_terbit: data.tanggal_terbit ? new Date(data.tanggal_terbit) : '',
            tasks: data.tasks?.length ? data.tasks : [{ name: '', estimasi: '' }],
            jobs: data.jobs?.length ? data.jobs : [{ modul: '', qty: 1, satuan: '', biaya: null }],
            termins: data.termins?.length ? data.termins : [{ termin: '', persen: null, keterangan: '' }]
        };
    } catch (error) {
        errorMessage.value = 'Gagal memuat data penawaran';
        toast.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal memuat data penawaran', life: 5000 });
        router.push({ name: 'penawaran-list' });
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

/* Styling untuk dropdown dengan search icon */
.p-dropdown {
    position: relative;
}
</style>
