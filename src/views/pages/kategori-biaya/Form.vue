<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Kategori Biaya</div>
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
                    <!-- Kode Kategori Biaya -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="kode_kategori_biaya" class="required">Kode Kategori Biaya</label>
                        <InputText id="kode_kategori_biaya" v-model="form.kode_kategori_biaya" placeholder="Kode Kategori Biaya" />
                        <p v-if="formErrors.kode_kategori_biaya" class="text-red-500 text-sm">{{ formErrors.kode_kategori_biaya }}</p>
                    </div>

                    <!-- Nama Kategori Biaya -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="nama_kategori_biaya" class="required">Nama Kategori Biaya</label>
                        <InputText id="nama_kategori_biaya" v-model="form.nama_kategori_biaya" placeholder="Nama Kategori Biaya" />
                        <p v-if="formErrors.nama_kategori_biaya" class="text-red-500 text-sm">{{ formErrors.nama_kategori_biaya }}</p>
                    </div>
                </div>

                <!-- Row 2: COA Dropdown -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-full">
                        <label for="coa_id" class="required">COA</label>
                        <Dropdown
                            id="coa_id"
                            v-model="form.coa_id"
                            :options="coaList"
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Pilih COA"
                            :filter="true"
                            class="w-full"
                        />
                        <p v-if="formErrors.coa_id" class="text-red-500 text-sm">{{ formErrors.coa_id }}</p>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'kategori_biaya_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="handleSubmit" :disabled="processing" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import Dropdown from 'primevue/dropdown';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    kode_kategori_biaya: '',
    nama_kategori_biaya: '',
    coa_id: null
});

const coaList = ref([]);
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

const schema = yup.object({
    kode_kategori_biaya: yup.string().required('Kode Kategori Biaya harus di isi'),
    nama_kategori_biaya: yup.string().required('Nama Kategori Biaya harus di isi'),
    coa_id: yup.number().required('COA harus dipilih').typeError('COA harus dipilih')
});

const validateForm = async () => {
    try {
        await schema.validate(form.value, { abortEarly: false });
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
   DATA FETCHING
=========================*/

const fetchCoaList = async () => {
    try {
        const response = await apiClient.get('/accounts', {
            params: {
                rows: 1000, // Ambil semua COA aktif
                active: 1
            }
        });
        coaList.value = response.data.data || [];
    } catch (e) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar COA',
            life: 3000
        });
        coaList.value = [];
    }
};

const handleSubmit = async () => {
    if (processing.value) return;

    processing.value = true;
    errorMessage.value = '';

    try {
        const isValid = await validateForm();
        if (!isValid) {
            return;
        }

        const payload = {
            ...form.value
        };

        let response;
        if (id) {
            response = await apiClient.put(`/kategori-biaya/${id}`, payload);
        } else {
            response = await apiClient.post('/kategori-biaya', payload);
        }

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Kategori Biaya berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });

        router.push({ name: 'kategori_biaya_list' });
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
        } else {
            errorMessage.value = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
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

const loadData = async () => {
    try {
        const response = await apiClient.get(`/kategori-biaya/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.kode_kategori_biaya = data.kode_kategori_biaya;
            form.value.nama_kategori_biaya = data.nama_kategori_biaya;
            form.value.coa_id = data.coa_id;
        }
    } catch (error) {
        console.error('Error loading data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Kategori Biaya',
            life: 3000
        });
        router.push({ name: 'kategori_biaya_list' });
    }
};

onMounted(() => {
    fetchCoaList();
    if (id) {
        loadData();
    }
});
</script>