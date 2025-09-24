<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Golongan Asset</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-6 mb-5">
                <!-- Row 1: Kode and Nama -->
                <div class="flex gap-6">
                    <!-- Kode Golongan -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="code" class="required">Kode</label>
                        <InputText id="code" v-model="form.code" placeholder="Kode" />
                        <p v-if="formErrors.code" class="text-red-500 text-sm">{{ formErrors.code }}</p>
                    </div>

                    <!-- Nama Golongan -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="name" class="required">Nama</label>
                        <InputText id="name" v-model="form.name" placeholder="Nama" />
                        <p v-if="formErrors.name" class="text-red-500 text-sm">{{ formErrors.name }}</p>
                    </div>
                </div>

                <!-- Row 2: Status -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="status">Status</label>
                        <ToggleSwitch v-model="form.status" />
                        <span class="font-medium" :class="form.status ? 'text-green-500' : 'text-red-500'">
                            {{ form.status ? 'Aktif' : 'Tidak Aktif' }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'golongan-asset_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="handleSubmit" :disabled="processing" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import ToggleSwitch from 'primevue/inputswitch';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    code: '',
    name: '',
    status: true
});

// Daftar kode golongan untuk validasi duplikat
const existingCodes = ref([]);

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
        code: yup.string().required('Kode harus di isi'),
        name: yup.string().required('Nama harus di isi')
    });

const validateForm = async () => {
    try {
        await getSchema().validate(form.value, { abortEarly: false });
        formErrors.value = {};

        // Validasi kode golongan duplikat (frontend)
        if (existingCodes.value.includes(form.value.code.trim()) && (!id || form.value.code.trim() !== originalCode.value)) {
            formErrors.value.code = 'Kode golongan sudah digunakan, silakan pilih kode lain.';
            errorMessage.value = 'Kode golongan sudah digunakan, silakan pilih kode lain.';
            return false;
        }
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
            return;
        }

        // Prepare payload
        const payload = {
            kode: form.value.code,
            nama_golongan: form.value.name,
            is_active: form.value.status
        };

        let response;
        if (id) {
            response = await apiClient.put(`/golongan-assets/${id}`, payload);
        } else {
            response = await apiClient.post('/golongan-assets', payload);
        }

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Golongan Asset berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });

        router.push({ name: 'golongan-asset_list' });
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

const loadAsset = async () => {
    try {
        const response = await apiClient.get(`/golongan-assets/${id}`);
        if (response.status === 200) {
            const data = response.data;

            // Debugging - cek struktur data yang diterima
            console.log('API Response:', data);

            // Mapping data sesuai dengan struktur response API
            // Sesuaikan dengan struktur data yang benar dari API
            form.value.code = data.kode || data.code || '';
            form.value.name = data.nama_golongan || data.name || '';
            form.value.status = data.is_active !== undefined ? data.is_active : true;

            // Simpan kode asli untuk pengecualian edit
            originalCode.value = data.kode || data.code || '';

            // Debugging - cek apakah form sudah terisi
            console.log('Form after loading:', form.value);
        }
    } catch (error) {
        console.error('Error loading Asset Group:', error);
        console.error('Error details:', error.response?.data);

        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Golongan Asset',
            life: 3000
        });
        router.push({ name: 'golongan-asset_list' });
    }
};

// Ambil semua kode golongan untuk validasi duplikat
const fetchAllCodes = async () => {
    try {
        const response = await apiClient.get('/golongan-assets', {
            params: {
                rows: 1000, // ambil banyak data, sesuaikan jika perlu
                active: 1
            }
        });
        existingCodes.value = (response.data.data || []).map((item) => item.code);
    } catch (e) {
        existingCodes.value = [];
    }
};

// Untuk edit, simpan kode asli agar tidak dianggap duplikat
const originalCode = ref('');

onMounted(() => {
    if (id) loadAsset();
    fetchAllCodes();
});
</script>
