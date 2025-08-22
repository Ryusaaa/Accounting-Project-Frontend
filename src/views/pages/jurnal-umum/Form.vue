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
                    <label for="date" class="required">Tanggal Jurnal</label>
                    <Calendar id="date" v-model="form.date" dateFormat="dd/mm/yy" showIcon />
                    <p v-if="formErrors.date" class="text-red-500 text-sm mb-4">{{ formErrors.date }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="code" class="required">Kode Jurnal Umum</label>
                    <InputText id="code" v-model="form.code" type="text" placeholder="Kode Jurnal Umum" />
                    <p v-if="formErrors.code" class="text-red-500 text-sm mb-4">{{ formErrors.code }}</p>
                </div>

                <div class="flex flex-col gap-2 w-8/12">
                    <label for="name" class="required">Nama Jurnal Umum</label>
                    <InputText id="name" v-model="form.name" type="text" placeholder="Nama Jurnal Umum" />
                    <p v-if="formErrors.name" class="text-red-500 text-sm mb-4">{{ formErrors.name }}</p>
                </div>

                <div class="flex flex-col gap-2 w-8/12">
                    <label for="type" class="required">Tipe Jurnal Umum</label>
                    <Dropdown id="type" v-model="form.type" :options="typeOptions" optionLabel="label" optionValue="value" placeholder="Pilih Tipe Jurnal Umum" />
                    <p v-if="formErrors.type" class="text-red-500 text-sm mb-4">{{ formErrors.type }}</p>
                </div>

                <div class="flex flex-col gap-2 w-8/12">
                    <label for="description">Deskripsi</label>
                    <Textarea id="description" v-model="form.description" rows="4" placeholder="Deskripsi" autoResize />
                </div>
            </div>

            <div class="flex flex-col gap-2 w-8/12">
                <label class="required">Detail Transaksi</label>
                <DataTable :value="form.entries" class="mb-2">
                    <Column field="coa" header="Akun">
                        <template #body="slotProps">
                            <Dropdown v-model="slotProps.data.coa" :options="coaOptions" optionLabel="name" optionValue="id" placeholder="Pilih Akun" class="w-44" />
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
        const response = await apiClient.get('/coa', { params: { status: 'ACTIVE' } });
        coaOptions.value = response.data.data || [];
    } catch (error) {
        // fallback kosong
        coaOptions.value = [];
    }
};

const form = ref({
    code: '',
    name: '',
    type: '',
    description: '',
    date: '',
    entries: [] // { coa, debit, credit }
});

const debitCreditError = ref('');

const addEntry = () => {
    form.value.entries.push({ coa: '', debit: 0, credit: 0 });
};

const removeEntry = (idx) => {
    form.value.entries.splice(idx, 1);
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
        code: yup.string().required('Kode Jurnal Umum harus di isi'),
        name: yup.string().required('Nama Jurnal Umum harus di isi'),
        type: yup.string().required('Tipe Jurnal Umum harus di isi'),
        date: yup.string().required('Tanggal jurnal harus di isi')
    });

const validateForm = async () => {
    try {
        await getSchema().validate(form.value, { abortEarly: false });
        formErrors.value = {}; // Clear previous errors
        // Validasi debit = kredit
        const totalDebit = form.value.entries.reduce((sum, e) => sum + Number(e.debit), 0);
        const totalCredit = form.value.entries.reduce((sum, e) => sum + Number(e.credit), 0);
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

const handleSubmit = async () => {
    processing.value = true;

    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return;
    }

    try {
        if (id) {
            await apiClient.put(`/api/jurnal/${id}`, form.value);
        } else {
            await apiClient.post('/api/jurnal', form.value);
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
        const response = await apiClient.get(`/api/jurnal/${id}`);
        if (response.status === 200) {
            form.value = response.data;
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
