<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Tambah' }} Client</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-6 mb-5">
                <!-- Row 1: PIC and Nama -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="pic">PIC <small class="text-gray-500">(Opsional)</small></label>
                        <InputText id="pic" v-model="form.pic" placeholder="PIC (Opsional)" />
                        <p v-if="formErrors.pic" class="text-red-500 text-sm">{{ formErrors.pic }}</p>
                    </div>

                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="name" class="required">Nama</label>
                        <InputText id="name" v-model="form.name" placeholder="Nama" />
                        <p v-if="formErrors.name" class="text-red-500 text-sm">{{ formErrors.name }}</p>
                    </div>
                </div>

                <!-- Row 2: No HP and Perusahaan -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="phone" class="required">No HP</label>
                        <InputText
                            id="phone"
                            type="text"
                            v-model="form.phone"
                            placeholder="No HP"
                            @keypress="
                                (e) => {
                                    if (!/[0-9]/.test(e.key)) {
                                        e.preventDefault();
                                    }
                                }
                            "
                            @paste.prevent="
                                (e) => {
                                    const pastedData = e.clipboardData.getData('text');
                                    if (/^\d+$/.test(pastedData)) {
                                        form.phone = pastedData;
                                    }
                                }
                            "
                        />
                        <p v-if="formErrors.phone" class="text-red-500 text-sm">{{ formErrors.phone }}</p>
                    </div>

                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="company">Perusahaan <small class="text-gray-500">(Opsional)</small></label>
                        <InputText id="company" v-model="form.company" placeholder="Perusahaan (Opsional)" />
                        <p v-if="formErrors.company" class="text-red-500 text-sm">{{ formErrors.company }}</p>
                    </div>
                </div>

                <!-- Row 3: Domisili and Kategori -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="domisili" class="required">Domisili</label>
                        <InputText id="domisili" v-model="form.domisili" placeholder="Domisili" />
                        <p v-if="formErrors.domisili" class="text-red-500 text-sm">{{ formErrors.domisili }}</p>
                    </div>

                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="kategori">Kategori <small class="text-gray-500">(Opsional)</small></label>
                        <InputText id="kategori" v-model="form.kategori" placeholder="Kategori (Opsional)" />
                        <p v-if="formErrors.kategori" class="text-red-500 text-sm">{{ formErrors.kategori }}</p>
                    </div>
                </div>

                <!-- Row 4: NPWP and NIK (BARU) -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="npwp">NPWP <small class="text-gray-500">(Opsional)</small></label>
                        <InputText 
                            id="npwp" 
                            v-model="form.npwp" 
                            placeholder="NPWP (Opsional)"
                            maxlength="20"
                        />
                        <p v-if="formErrors.npwp" class="text-red-500 text-sm">{{ formErrors.npwp }}</p>
                    </div>

                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="nik">NIK <small class="text-gray-500">(Opsional)</small></label>
                        <InputText 
                            id="nik" 
                            v-model="form.nik" 
                            placeholder="NIK (Opsional)"
                            maxlength="20"
                            @keypress="
                                (e) => {
                                    if (!/[0-9]/.test(e.key)) {
                                        e.preventDefault();
                                    }
                                }
                            "
                            @paste.prevent="
                                (e) => {
                                    const pastedData = e.clipboardData.getData('text');
                                    if (/^\d+$/.test(pastedData)) {
                                        form.nik = pastedData;
                                    }
                                }
                            "
                        />
                        <p v-if="formErrors.nik" class="text-red-500 text-sm">{{ formErrors.nik }}</p>
                    </div>
                </div>

                <!-- Row 5: Status -->
                <div class="flex gap-6">
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="status" class="required">Status</label>
                        <div class="flex items-center gap-3">
                            <ToggleSwitch v-model="form.status" />
                            <span class="font-medium" :class="form.status ? 'text-green-500' : 'text-red-500'">
                                {{ form.status ? 'Active' : 'Inactive' }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'client_list' })" />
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
    pic: '',
    name: '',
    phone: '',
    company: '',
    domisili: '',
    kategori: '',
    npwp: '',    // ← TAMBAHAN
    nik: '',     // ← TAMBAHAN
    status: true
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
        pic: yup.string().nullable(),
        name: yup.string().required('Nama harus di isi'),
        phone: yup.string().required('No HP harus di isi'),
        company: yup.string().nullable(),
        domisili: yup.string().required('Domisili harus di isi'),
        kategori: yup.string().nullable(),
        npwp: yup.string().nullable(),    // ← TAMBAHAN
        nik: yup.string().nullable()      // ← TAMBAHAN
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
        
        const requiredErrors = err.inner.filter(e => e.message.includes('harus'));
        requiredErrors.forEach((error) => {
            toast.add({
                severity: 'error',
                summary: 'Validasi Error!',
                detail: error.message,
                life: 3000
            });
        });
        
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
            return;
        }
        
        const payload = {
            name: form.value.name,
            pic_name: form.value.pic || null,
            pic_phone: form.value.phone,
            perusahaan: form.value.company || null,
            domisili: form.value.domisili,
            category: form.value.kategori || null,
            npwp: form.value.npwp || null,      // ← TAMBAHAN
            nik: form.value.nik || null,        // ← TAMBAHAN
            status: form.value.status ? 'active' : 'inactive'
        };
        
        let response;
        if (id) {
            response = await apiClient.put(`/clients/${id}`, payload);
        } else {
            response = await apiClient.post('/clients', payload);
        }
        
        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Client berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });
        router.push({ name: 'client_list' });
    } catch (error) {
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

const loadClient = async () => {
    try {
        const response = await apiClient.get(`/clients/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.pic = data.pic_name || '';
            form.value.name = data.name || '';
            form.value.phone = data.pic_phone || '';
            form.value.company = data.perusahaan || '';
            form.value.domisili = data.domisili || '';
            form.value.kategori = data.category || '';
            form.value.npwp = data.npwp || '';      // ← TAMBAHAN
            form.value.nik = data.nik || '';        // ← TAMBAHAN
            form.value.status = data.status === 'active';
        }
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Client',
            life: 3000
        });
        router.push({ name: 'client_list' });
    }
};

onMounted(() => {
    if (id) loadClient();
});
</script>

<style scoped>
.required::after {
    content: ' *';
    color: red;
}
</style>