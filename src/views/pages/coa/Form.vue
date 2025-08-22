<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Chart of Account</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-4 mb-5">
                <!-- Kode COA -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="code" class="required">Kode COA</label>
                    <InputText id="code" v-model="form.code" placeholder="Kode COA" />
                    <p v-if="formErrors.code" class="text-red-500 text-sm mb-4">{{ formErrors.code }}</p>
                </div>

                <!-- Nama COA -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="name" class="required">Nama COA</label>
                    <InputText id="name" v-model="form.name" placeholder="Nama COA" />
                    <p v-if="formErrors.name" class="text-red-500 text-sm mb-4">{{ formErrors.name }}</p>
                </div>

                <!-- Tipe COA -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="type" class="required">Tipe COA</label>
                    <Dropdown id="type" v-model="form.type" :options="typeOptions" optionLabel="label" optionValue="value" placeholder="Pilih Tipe COA" />
                    <p v-if="formErrors.type" class="text-red-500 text-sm mb-4">{{ formErrors.type }}</p>
                </div>

                <!-- Saldo Normal -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="normal_balance" class="required">Saldo Normal</label>
                    <Dropdown id="normal_balance" v-model="form.normal_balance" :options="normalBalanceOptions" optionLabel="label" optionValue="value" placeholder="Pilih Saldo Normal" />
                    <p class="text-xs text-gray-500">Otomatis terisi berdasarkan Tipe COA (bisa diubah manual)</p>
                </div>

                <!-- Deskripsi -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="description">Deskripsi</label>
                    <Textarea id="description" v-model="form.description" rows="4" placeholder="Deskripsi" autoResize />
                </div>
            </div>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'coa_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" :disabled="processing" @click="handleSubmit" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    code: '',
    name: '',
    type: '',
    normal_balance: '',
    description: ''
});

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

/* =======================
   OPTIONS
=========================*/
const typeOptions = [
    { label: 'Asset', value: 'asset' },
    { label: 'Liability', value: 'liability' },
    { label: 'Equity', value: 'equity' },
    { label: 'Revenue', value: 'revenue' },
    { label: 'Expense', value: 'expense' }
];

const normalBalanceOptions = [
    { label: 'Debit', value: 'debit' },
    { label: 'Credit', value: 'credit' }
];

/* =======================
   AUTO NORMAL BALANCE
=========================*/
watch(
    () => form.value.type,
    (newType) => {
        if (['asset', 'expense'].includes(newType)) {
            form.value.normal_balance = 'debit';
        } else if (['liability', 'equity', 'revenue'].includes(newType)) {
            form.value.normal_balance = 'credit';
        } else {
            form.value.normal_balance = '';
        }
    }
);

/* =======================
   VALIDATION
=========================*/
const getSchema = () =>
    yup.object({
        code: yup.string().required('Kode COA harus di isi'),
        name: yup.string().required('Nama COA harus di isi'),
        type: yup.string().required('Tipe COA harus di isi'),
        normal_balance: yup.string().required('Saldo normal harus di isi'),
        description: yup.string().nullable()
    });

const validateForm = async () => {
    try {
        await getSchema().validate(form.value, { abortEarly: false });
        formErrors.value = {};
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

/* =======================
   SUBMIT FORM
=========================*/
const handleSubmit = async () => {
    processing.value = true;
    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return;
    }

    try {
        if (id) {
            await apiClient.put(`/accounts/${id}`, form.value);
        } else {
            await apiClient.post('/accounts', { ...form.value, is_active: true });
        }

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `COA berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });
        router.push({ name: 'coa_list' });
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Terjadi kesalahan! Silahkan hubungi admin.';
    } finally {
        processing.value = false;
    }
};

/* =======================
   LOAD DATA EDIT
=========================*/
const loadCoa = async () => {
    try {
        const response = await apiClient.get(`/accounts/${id}`);
        if (response.status === 200) {
            form.value = response.data;
        }
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data COA',
            life: 3000
        });
        router.push({ name: 'coa_list' });
    }
};

onMounted(() => {
    if (id) loadCoa();
});
</script>
