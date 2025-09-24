<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Jenis Produk</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-4 mb-5">
                <!-- Nama Jenis Produk -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="required">Nama Jenis Produk</label>
                    <InputText id="nama" v-model="form.nama" placeholder="Nama Jenis Produk" />
                    <p v-if="formErrors.nama" class="text-red-500 text-sm mb-4">{{ formErrors.nama }}</p>
                </div>

                <!-- Status Toggle -->
                <div class="flex flex-col gap-2 w-8/12">
                    <label class="font-medium">Status</label>
                    <div class="flex items-center gap-3">
                        <button
                            type="button"
                            @click="toggleStatus"
                            :disabled="processing"
                            :class="[
                                'relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                                form.status === 'active' ? 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200' : 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200',
                                processing ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'
                            ]"
                        >
                            <span :class="['inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ease-in-out', form.status === 'active' ? 'translate-x-6' : 'translate-x-1']" />
                        </button>
                        <span class="text-sm font-medium">
                            <span v-if="processing" class="text-gray-500 animate-pulse">Updating...</span>
                            <span v-else-if="form.status === 'active'" class="text-green-600 font-semibold">Active</span>
                            <span v-else class="text-red-600 font-semibold">Inactive</span>
                        </span>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'jenis-product_list' })" />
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
    status: 'active' // Default to active
});

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

/* =======================
   VALIDATION
=========================*/

const getSchema = () =>
    yup.object({
        nama: yup.string().required('Nama jenis produk harus di isi').max(100, 'Nama jenis produk maksimal 100 karakter')
    });

const toggleStatus = () => {
    if (!processing.value) {
        form.value.status = form.value.status === 'active' ? 'inactive' : 'active';
    }
};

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
    if (processing.value) return; // Prevent multiple submissions

    processing.value = true;
    errorMessage.value = ''; // Clear previous errors

    try {
        const isValid = await validateForm();
        if (!isValid) {
            processing.value = false;
            return;
        }

        // Prepare payload
        const payload = {
            nama: form.value.nama,
            status: form.value.status
        };

        let response;
        if (id) {
            response = await apiClient.put(`/jenis-produk/${id}`, payload);
        } else {
            response = await apiClient.post('/jenis-produk', payload);
        }

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Jenis Produk berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });

        router.push({ name: 'jenis-product_list' });
    } catch (error) {
        console.error('Error saat submit:', error);

        // Handle different types of errors
        if (error.response) {
            // Server responded with error status
            const serverMessage = error.response.data?.message || error.response.data?.error;
            if (error.response.status === 422 && error.response.data?.errors) {
                // Validation errors from server
                formErrors.value = error.response.data.errors;
                errorMessage.value = 'Terdapat kesalahan validasi. Silakan periksa form kembali.';
            } else {
                errorMessage.value = serverMessage || `Error ${error.response.status}: Terjadi kesalahan pada server.`;
            }
        } else if (error.request) {
            // Network error
            errorMessage.value = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
        } else {
            // Other errors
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

/* =======================
   LOAD DATA EDIT
=========================*/

const loadProductType = async () => {
    try {
        const response = await apiClient.get(`/jenis-produk/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.nama = data.nama;
            form.value.status = data.status || 'active';
        }
    } catch (error) {
        console.error('Error loading Jenis Produk:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Jenis Produk',
            life: 3000
        });
        router.push({ name: 'jenis-product_list' });
    }
};

onMounted(() => {
    if (id) loadProductType();
});
</script>

<style scoped>
/* Enhanced button animations */
button:not(:disabled):hover {
    transform: translateY(-1px);
}

button:not(:disabled):active {
    transform: translateY(0);
}

/* Custom shadow effects */
.shadow-green-200 {
    --tw-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.2), 0 4px 6px -2px rgba(34, 197, 94, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.shadow-red-200 {
    --tw-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.2), 0 4px 6px -2px rgba(239, 68, 68, 0.1);
    box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
</style>
