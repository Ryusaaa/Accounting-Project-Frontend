<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Jurnal Umum</div>
            </header>

            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <div class="flex flex-col gap-4 mb-5">
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="entry_date" class="required">Tanggal Jurnal</label>
                    <Calendar id="entry_date" v-model="form.entry_date" dateFormat="dd/mm/yy" showIcon />
                    <p v-if="formErrors.entry_date" class="text-red-500 text-sm mb-4">{{ formErrors.entry_date }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="entry_no" class="required">Kode Jurnal Umum</label>
                    <InputText id="entry_no" v-model="form.entry_no" type="text" placeholder="Kode Jurnal Umum" />
                    <p v-if="formErrors.entry_no" class="text-red-500 text-sm mb-4">{{ formErrors.entry_no }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="reference" class="required">Nama Jurnal Umum</label>
                    <InputText id="reference" v-model="form.reference" type="text" placeholder="Nama Jurnal Umum" />
                    <p v-if="formErrors.reference" class="text-red-500 text-sm mb-4">{{ formErrors.reference }}</p>
                </div>

                <div class="flex flex-col gap-2 w-8/12">
                    <label for="description">Deskripsi</label>
                    <Textarea id="description" v-model="form.description" rows="4" placeholder="Deskripsi" autoResize />
                </div>
            </div>

            <div class="flex flex-col gap-2 w-8/12">
                <label class="required">Detail Transaksi</label>
                <DataTable :value="form.lines" class="mb-2">
                    <Column field="account_id" header="Akun">
                        <template #body="slotProps">
                            <Dropdown v-model="slotProps.data.account_id" :options="coaOptions" optionLabel="name" optionValue="id" placeholder="Pilih Akun" class="w-44" />
                        </template>
                    </Column>
                    <Column field="debit" header="Debit">
                        <template #body="slotProps">
                            <InputNumber v-model="slotProps.data.debit" :min="0" mode="decimal" />
                        </template>
                    </Column>
                    <Column field="credit" header="Kredit">
                        <template #body="slotProps">
                            <InputNumber v-model="slotProps.data.credit" :min="0" mode="decimal" />
                        </template>
                    </Column>
                    <Column header="Action">
                        <template #body="slotProps">
                            <Button icon="pi pi-trash" severity="danger" rounded @click="removeEntry(slotProps.index)" />
                        </template>
                    </Column>
                </DataTable>
                <Button label="Tambah Baris" icon="pi pi-plus" class="mb-2" @click="addEntry" />
                <div v-if="debitCreditError" class="text-red-500 text-sm mb-2">{{ debitCreditError }}</div>
            </div>
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'jurnal-umum-list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" :disabled="processing" @click="handleSubmit" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import Calendar from 'primevue/calendar';
import Dropdown from 'primevue/dropdown';
import InputNumber from 'primevue/inputnumber';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

// COA aktif untuk dropdown
const coaOptions = ref([]);

const loadCoaOptions = async () => {
    try {
        const response = await apiClient.get('/accounts');
        // Pastikan data akun memiliki id dan name, dan is_active === 1
        coaOptions.value = (response.data.data || [])
            .filter(acc => acc.is_active === true && acc.id && acc.name)
            .map(acc => ({ id: acc.id, name: acc.name }));
    } catch (error) {
        coaOptions.value = [];
    }
};

const form = ref({
    entry_no: '',
    entry_date: '',
    reference: '',
    description: '',
    lines: [] // { account_id, debit, credit, memo }
});

const debitCreditError = ref('');

const addEntry = () => {
    form.value.lines.push({ account_id: '', debit: 0, credit: 0, memo: '' });
};

const removeEntry = (idx) => {
    form.value.lines.splice(idx, 1);
};

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

const typeOptions = [
    { label: 'Asset', value: 'ASSET' },
    { label: 'Liability', value: 'LIABILITY' },
    { label: 'Equity', value: 'EQUITY' },
    { label: 'Income', value: 'INCOME' },
    { label: 'Expense', value: 'EXPENSE' }
];

const getSchema = () =>
    yup.object({
        entry_no: yup.string().nullable(),
        entry_date: yup.string().required('Tanggal jurnal harus di isi'),
        reference: yup.string().nullable(),
        description: yup.string().nullable(),
        lines: yup.array().of(
            yup.object({
                account_id: yup.string().required('Akun harus dipilih'),
                debit: yup.number().min(0),
                credit: yup.number().min(0)
            })
        ).min(2, 'Minimal 2 baris transaksi')
    });

const validateForm = async () => {
    try {
        await getSchema().validate(form.value, { abortEarly: false });
        formErrors.value = {}; // Clear previous errors
        // Validasi setiap baris harus memilih akun
        const invalidAccount = form.value.lines.some(e => !e.account_id);
        if (invalidAccount) {
            debitCreditError.value = 'Setiap baris transaksi harus memilih akun!';
            return false;
        }
        // Validasi debit = kredit
        const totalDebit = form.value.lines.reduce((sum, e) => sum + Number(e.debit), 0);
        const totalCredit = form.value.lines.reduce((sum, e) => sum + Number(e.credit), 0);
        if (totalDebit !== totalCredit) {
            debitCreditError.value = 'Total debit dan kredit harus sama!';
            return false;
        }
        debitCreditError.value = '';
        return true;
    } catch (err) {
        const errors = {};
        err.inner.forEach((error) => {
            errors[error.path] = error.message;
        });
        formErrors.value = errors;
        return false;
    }
};

// Helper untuk format tanggal ke 'YYYY-MM-DD'
const formatDate = (date) => {
    if (!date) return '';
    // Jika date sudah string, return langsung
    if (typeof date === 'string') return date;
    // Jika date adalah Date object
    const d = new Date(date);
    // Ambil tanggal lokal, bukan UTC
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const handleSubmit = async () => {
    processing.value = true;

    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return;
    }

    try {
        // Kirim data sesuai backend
        const payload = {
            entry_no: form.value.entry_no,
            entry_date: formatDate(form.value.entry_date),
            reference: form.value.reference,
            description: form.value.description,
            lines: form.value.lines.map(e => ({
                account_id: e.account_id,
                debit: e.debit,
                credit: e.credit,
                memo: e.memo || null
            }))
        };
        if (id) {
            await apiClient.put(`/journal-entries/${id}`, payload);
        } else {
            await apiClient.post('/journal-entries', payload);
        }
        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Jurnal Umum berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });
        router.push({ name: 'jurnal-umum-list' });
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Terjadi kesalahan! Silahkan hubungi admin.';
    } finally {
        processing.value = false;
    }
};

const loadJurnalUmum = async () => {
    try {
        const response = await apiClient.get(`/journal-entries/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.entry_no = data.entry_no || '';
            // Pastikan entry_date tetap Date object untuk Calendar
            form.value.entry_date = data.entry_date ? new Date(data.entry_date) : '';
            form.value.reference = data.reference || '';
            form.value.description = data.description || '';
            form.value.lines = (data.lines || []).map(line => ({
                account_id: line.account_id,
                debit: line.debit,
                credit: line.credit,
                memo: line.memo || ''
            }));
        }
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Failed to load Jurnal Umum data',
            life: 3000
        });
        router.push({ name: 'jurnal-umum-list' });
    }
};

onMounted(() => {
    loadCoaOptions();
    if (id) {
        loadJurnalUmum();
    }
});
</script>
