<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Menu</div>
            </header>
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>
            <div class="flex flex-col gap-4 mb-5">
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="kode" class="required">Kode</label>
                    <InputText id="kode" v-model="form.kode" type="text" placeholder="Kode" />
                    <p v-if="formErrors.kode" class="text-red-500 text-sm mb-4">{{ formErrors.kode }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="required">Nama</label>
                    <InputText id="nama" v-model="form.nama" type="text" placeholder="Nama" />
                    <p v-if="formErrors.nama" class="text-red-500 text-sm mb-4">{{ formErrors.nama }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <div class="flex flex-row gap-5 items-center">
                        <div>
                            <label for="icon" class="required">Icon</label>
                            <AutoComplete dropdown id="icon-autocomplete" v-model="form.icon" :suggestions="filteredIcons" placeholder="Type to search..." @complete="searchIcons" class="w-full">
                                <template #option="slotProps">
                                    <div class="flex items-center gap-5">
                                        <i :class="slotProps.option"></i>
                                        <span>{{ slotProps.option }}</span>
                                    </div>
                                </template>
                                <template #header>
                                    <div class="font-medium px-3 py-2">Available Icons</div>
                                </template>
                            </AutoComplete>
                        </div>
                        <div class="mt-4">
                            <label>Selected Icon:</label>
                            <div v-if="form.icon" class="flex items-center gap-2 mt-2">
                                <i :class="form.icon" class="text-2xl"></i>
                            </div>
                        </div>
                    </div>
                    <p v-if="formErrors.icon" class="text-red-500 text-sm mb-4">{{ formErrors.icon }}</p>
                </div>
            </div>
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="$router.push({ name: 'menu_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="insertMenu" :disabled="processing" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import iconsData from '@/assets/icons/icons.json';
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const icons = iconsData.icons;
const filteredIcons = ref([]);
const formErrors = ref({});
const processing = ref(false);
const router = useRouter();
const route = useRoute();
const errorMessage = ref('');
const toast = useToast();
const id = route.params?.id;
const menu = ref({});

const form = ref({
    kode: '',
    nama: '',
    icon: ''
});

// Yup validation schema
const schema = yup.object({
    kode: yup.string().required('Kode harus di isi'),
    nama: yup.string().required('Nama harus di isi'),
    icon: yup.string().required('Icon harus di isi')
});

const validateForm = async () => {
    try {
        await schema.validate(form.value, { abortEarly: false });
        formErrors.value = {}; // Clear previous errors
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

const insertMenu = async () => {
    processing.value = true;

    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return;
    }

    try {
        const response = id ? await apiClient.put(`/menu/${id}`, form.value) : await apiClient.post('/menu', form.value);
        if (response.status == 201 || response.status == 200) {
            router.push({ name: 'menu_list' });
            toast.add({ severity: 'success', summary: 'Sukses!', detail: 'Menu Berhasil Disimpan!', life: 3000 });
        } else {
            errorMessage.value = 'Terjadi Kesalahan! Silahkan hubungi admin.';
        }
    } catch (error) {
        errorMessage.value = 'Terjadi Kesalahan! Error : ' + error;
    } finally {
        processing.value = false;
    }
};

const getMenu = async (menu_id) => {
    try {
        const response = await apiClient.get(`/menu/${menu_id}`);
        if (response.status == 200) {
            menu.value = response.data;
            form.value.kode = menu.value.kode;
            form.value.nama = menu.value.nama;
            form.value.icon = menu.value.icon;
        } else {
            router.push({ name: 'menu_list' });
            toast.add({ severity: 'danger', summary: 'Error!', detail: 'Menu Tidak Ditemukan!', life: 3000 });
        }
    } catch (error) {
        router.push({ name: 'menu_list' });
        toast.add({ severity: 'danger', summary: 'Error!', detail: error, life: 3000 });
    }
};

const searchIcons = (event) => {
    const query = event.query.toLowerCase();
    filteredIcons.value = icons.filter((icon) => icon.toLowerCase().includes(query));
};

onMounted(() => {
    if (id) {
        getMenu(id);
    }
});
</script>
