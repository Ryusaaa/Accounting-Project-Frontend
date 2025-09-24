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

                <!-- Status Toggle -->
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
                                :title="processing ? 'Processing...' : `Click to ${form.status === 'active' ? 'deactivate' : 'activate'}`"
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
    nama: '',
    status: 'active' // Default to active
});

const statusUpdating = ref(false);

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
        // Prepare payload without status since it will be handled separately
        const payload = {
            nama: form.value.nama
        };
        let response;

        if (id) {
            // First update the basic info
            response = await apiClient.put(`/jenis-kontrak/${id}`, payload);

            // Then update the status using the correct endpoint
            await apiClient.patch(`/jenis-kontrak/${id}/${form.value.status === 'active' ? 'activate' : 'deactivate'}`);
        } else {
            // For new records, create first
            response = await apiClient.post('/jenis-kontrak', payload);

            // Then update status if needed (if it should be inactive)
            if (form.value.status === 'inactive') {
                await apiClient.patch(`/jenis-kontrak/${response.data.id}/deactivate`);
            }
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
            form.value.status = data.status || 'active';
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
