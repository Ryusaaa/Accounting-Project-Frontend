<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Jenis Arsip</div>
            </header>

            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <div class="flex flex-col gap-4 mb-5">
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="required">Nama Jenis Arsip</label>
                    <InputText id="nama" v-model="form.nama" placeholder="Nama Jenis Arsip" />
                    <p v-if="formErrors.nama" class="text-red-500 text-sm mb-4">{{ formErrors.nama }}</p>
                </div>

                <div class="flex flex-col gap-2 w-8/12">
                    <label>Status</label>
                    <div class="flex items-center gap-3">
                        <div class="relative flex items-center gap-3">
                            <button
                                @click="toggleStatus"
                                :disabled="processing"
                                :class="[
                                    'relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                                    form.status === 'active' ? 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200' : 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200',
                                    processing ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'
                                ]"
                            >
                                <span :class="['inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ease-in-out', form.status === 'active' ? 'translate-x-6' : 'translate-x-1', processing ? 'animate-pulse' : '']">
                                    <i v-if="processing" class="pi pi-spin pi-spinner text-xs text-gray-400 absolute inset-0 flex items-center justify-center" style="font-size: 8px"></i>
                                </span>
                            </button>
                            <div class="text-sm font-medium">
                                <span v-if="processing" class="text-gray-500 animate-pulse">Processing...</span>
                                <span v-else-if="form.status === 'active'" class="text-green-600 font-semibold">Active</span>
                                <span v-else class="text-red-600 font-semibold">Inactive</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'jenis-arsip_list' })" />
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
    nama: '',
    status: 'active'
});

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

const toggleStatus = () => {
    if (!processing.value) {
        form.value.status = form.value.status === 'active' ? 'inactive' : 'active';
    }
};

const getSchema = () =>
    yup.object({
        nama: yup.string().required('Nama jenis arsip harus di isi').max(100, 'Nama jenis arsip maksimal 100 karakter')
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
            response = await apiClient.put(`/jenis-arsip/${id}`, payload);
            await apiClient.patch(`/jenis-arsip/${id}/${form.value.status === 'active' ? 'activate' : 'deactivate'}`);
        } else {
            response = await apiClient.post('/jenis-arsip', payload);
            if (form.value.status === 'inactive') {
                await apiClient.patch(`/jenis-arsip/${response.data.id}/deactivate`);
            }
        }
        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Jenis Arsip berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });
        router.push({ name: 'jenis-arsip_list' });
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

const loadJenisArsip = async () => {
    try {
        const response = await apiClient.get(`/jenis-arsip/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.nama = data.nama;
            form.value.status = data.status || 'active';
        }
    } catch (error) {
        console.error('Error loading Jenis Arsip:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Jenis Arsip',
            life: 3000
        });
        router.push({ name: 'jenis-arsip_list' });
    }
};

onMounted(() => {
    if (id) loadJenisArsip();
});
</script>

<style scoped>
button:not(:disabled):hover {
    transform: translateY(-1px);
}

button:not(:disabled):active {
    transform: translateY(0);
}

.shadow-green-200 {
    --tw-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.2), 0 4px 6px -2px rgba(34, 197, 94, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.shadow-red-200 {
    --tw-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.2), 0 4px 6px -2px rgba(239, 68, 68, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
</style>