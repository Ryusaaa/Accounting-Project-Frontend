<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Jenis Kontrak</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-4 mb-5">
                <!-- Nama Jenis Kontrak -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="required">Nama Jenis Kontrak</label>
                    <InputText id="nama" v-model="form.nama" placeholder="Nama Jenis Kontrak" />
                    <p v-if="formErrors.nama" class="text-red-500 text-sm mb-4">{{ formErrors.nama }}</p>
                </div>
            </div>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'jenis-kontrak_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="handleSubmit" :disabled="processing" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    nama: ''
});

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

const getSchema = () =>
    yup.object({
        nama: yup.string().required('Nama jenis kontrak harus di isi').max(100, 'Nama jenis kontrak maksimal 100 karakter')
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

const handleSubmit = async () => {
    if (processing.value) return;
    processing.value = true;
    errorMessage.value = '';
    try {
        const isValid = await validateForm();
        if (!isValid) {
            processing.value = false;
            return;
        }
        const payload = {
            nama: form.value.nama
        };
        let response;
        if (id) {
            response = await apiClient.put(`/jenis-kontrak/${id}`, payload);
        } else {
            response = await apiClient.post('/jenis-kontrak', payload);
        }
        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Jenis Kontrak berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });
        router.push({ name: 'jenis-kontrak_list' });
    } catch (error) {
        console.error('Error saat submit:', error);
        if (error.response) {
            const serverMessage = error.response.data?.message || error.response.data?.error;
            if (error.response.status === 422 && error.response.data?.errors) {
                formErrors.value = error.response.data.errors;
                errorMessage.value = 'Terdapat kesalahan validasi. Silakan periksa form kembali.';
            } else {
                errorMessage.value = serverMessage || `Error ${error.response.status}: Terjadi kesalahan pada server.`;
            }
        } else if (error.request) {
            errorMessage.value = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
        } else {
            errorMessage.value = error.message || 'Terjadi kesalahan! Silahkan hubungi admin.';
        }
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: errorMessage.value,
            life: 5000
        });
    } finally {
        processing.value = false;
    }
};

const loadKontrakType = async () => {
    try {
        const response = await apiClient.get(`/jenis-kontrak/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.nama = data.nama;
        }
    } catch (error) {
        console.error('Error loading Jenis Kontrak:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Jenis Kontrak',
            life: 3000
        });
        router.push({ name: 'jenis-kontrak_list' });
    }
};

onMounted(() => {
    if (id) loadKontrakType();
});
</script>
