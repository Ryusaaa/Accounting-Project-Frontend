<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    menu_id: '',
    nama_menu: '',
    kode: '',
    nama: '',
    url: '',
    modul_access: [
        {
            type: '',
            identifiers: ''
        }
    ]
});

const suggestions = ref([]);
const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');
const modul = ref({});

const schema = yup.object({
    menu_id: yup.string().required('Menu harus di isi'),
    kode: yup.string().required('Kode harus di isi'),
    nama: yup.string().required('Nama harus di isi'),
    url: yup.string().required('Url harus di isi'),
    modul_access: yup
        .array()
        .of(
            yup.object().shape({
                type: yup.string().required('Modul type harus di isi'),
                identifiers: yup.string().required('Identifiers harus di isi')
            })
        )
        .min(1, 'Setidaknya diperlukan satu akses modul')
});
const types = ref([
    { name: 'Elemen Standar', code: 'standart' },
    { name: 'Elemen Lainnya', code: 'lainnya' }
]);
const identifiers = ref([
    { name: 'View', code: 'view' },
    { name: 'Add', code: 'add' },
    { name: 'Edit', code: 'edit' },
    { name: 'Detail', code: 'detail' },
    { name: 'Delete', code: 'delete' },
    { name: 'Release', code: 'release' }
]);

const validateForm = async () => {
    try {
        await schema.validate(form.value, { abortEarly: false });
        formErrors.value = {}; // Clear previous errors
        return true;
    } catch (err) {
        const errors = {};
        err.inner.forEach((error) => {
            // Check for nested fields (e.g., 'modul_access[0].type')
            const path = error.path;
            if (path.includes('[')) {
                const match = path.match(/(\w+)\[(\d+)]\.(\w+)/); // Extract array field info
                if (match) {
                    const [, arrayName, index, fieldName] = match;
                    if (!errors[arrayName]) {
                        errors[arrayName] = [];
                    }
                    if (!errors[arrayName][index]) {
                        errors[arrayName][index] = {};
                    }
                    errors[arrayName][index][fieldName] = error.message;
                }
            } else {
                errors[path] = error.message; // Handle non-nested fields
            }
        });

        // Handle array-level errors (e.g., `.min()` validation)
        if (err.errors && err.errors.length > 0) {
            err.errors.forEach((error) => {
                if (error.includes('modul_access')) {
                    errors['modul_access'] = error; // Add array-level errors
                }
            });
        }

        formErrors.value = errors;
        console.log(formErrors);
        return false;
    }
};

const insertModul = async () => {
    processing.value = true;

    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return;
    }

    try {
        const response = id ? await apiClient.put(`/modul/${id}`, form.value) : await apiClient.post('/modul', form.value);
        if (response.status == 201 || response.status == 200) {
            router.push({ name: 'modul_list' });
            toast.add({ severity: 'success', summary: 'Sukses!', detail: 'Modul Berhasil Disimpan!', life: 3000 });
        } else {
            errorMessage.value = 'Terjadi Kesalahan! Silahkan hubungi admin.';
        }
    } catch (error) {
        errorMessage.value = 'Terjadi Kesalahan! Error : ' + error;
    } finally {
        processing.value = false;
    }
};

const addAccess = () => {
    form.value.modul_access.push({ type: '', identifiers: '' });
};

const removeAccess = (index) => {
    form.value.modul_access.splice(index, 1);
};

const searchMenu = async (event) => {
    try {
        const response = await apiClient.get('/menu', {
            params: {
                search: event.query
            }
        });
        suggestions.value = response?.data;
    } catch (error) {
        console.log(error);
    }
};

const getModul = async (modul_id) => {
    try {
        const response = await apiClient.get(`/modul/${modul_id}`);
        if (response.status == 200) {
            modul.value = response.data;
            form.value.menu_id = modul.value.menu_id;
            form.value.nama_menu = modul.value.menu.nama;
            form.value.kode = modul.value.kode;
            form.value.nama = modul.value.nama;
            form.value.url = modul.value.url;
            form.value.modul_access = modul.value.modul_access;
            console.log(modul);
        } else {
            router.push({ name: 'modul_list' });
            toast.add({ severity: 'danger', summary: 'Error!', detail: 'Modul Tidak Ditemukan!', life: 3000 });
        }
    } catch (error) {
        router.push({ name: 'modul_list' });
        toast.add({ severity: 'danger', summary: 'Error!', detail: error, life: 3000 });
    }
};

const onTypeChange = (index) => {
    form.value.modul_access[index].identifiers = '';
};

const valueUpdated = (selected) => {
    form.value.nama_menu = selected.nama;
    form.value.menu_id = selected.id;
};

onMounted(() => {
    if (id) {
        getModul(id);
    }
});
</script>

<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Modul</div>
            </header>
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>
            <div class="flex flex-col gap-4 mb-5">
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="menu" class="required">Menu</label>
                    <AutoComplete dropdown id="menu" v-model="form.nama_menu" :suggestions="suggestions" placeholder="Type to search..." @complete="searchMenu" class="w-full" @update:modelValue="(selected) => valueUpdated(selected)">
                        <template #option="slotProps">
                            <div class="flex items-center gap-5">
                                <span>{{ slotProps.option.nama }}</span>
                            </div>
                        </template>
                        <template #header>
                            <div class="font-medium px-3 py-2">Available Menu</div>
                        </template>
                    </AutoComplete>
                    <InputText id="menu_id" v-model="form.menu_id" type="hidden" placeholder="Menu ID" />
                    <p v-if="formErrors.menu_id" class="text-red-500 text-sm mb-4">{{ formErrors.menu_id }}</p>
                </div>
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
                    <label for="url" class="required">Url</label>
                    <InputText id="url" v-model="form.url" type="text" placeholder="Url" />
                    <p v-if="formErrors.url" class="text-red-500 text-sm mb-4">{{ formErrors.url }}</p>
                </div>
                <div class="font-semibold text-lg">Modul Akses</div>
                <div class="flex flex-col gap-2 w-full overflow-x-auto">
                    <div class="flex flex-row gap-3 justify-end">
                        <Button type="button" icon="pi pi-plus" label="Tambah Akses" @click="addAccess" />
                    </div>
                    <table class="min-w-full table-auto border-collapse border border-gray-300">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="py-3 px-6 text-left text-sm font-semibold text-gray-700 border border-gray-300">Tipe</th>
                                <th class="py-3 px-6 text-left text-sm font-semibold text-gray-700 border border-gray-300">Kode Akses</th>
                                <th class="py-3 px-6 text-left text-sm font-semibold text-gray-700 border border-gray-300">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(access, index) in form.modul_access" :key="index">
                                <td class="py-3 px-6 border border-gray-300">
                                    <Select v-model="access.type" :options="types" optionLabel="name" optionValue="code" placeholder="Pilih Tipe" class="w-full" @change="onTypeChange(index)" />
                                    <p v-if="formErrors.modul_access && formErrors.modul_access[index]?.type" class="text-red-500 text-sm">
                                        {{ formErrors.modul_access[index]?.type }}
                                    </p>
                                </td>
                                <td class="py-3 px-6 border border-gray-300">
                                    <InputText v-if="access.type == 'lainnya'" v-model="access.identifiers" id="identifiers" placeholder="Kode Akses" class="w-full" />
                                    <Select v-if="access.type == 'standart'" v-model="access.identifiers" :options="identifiers" optionLabel="name" optionValue="code" placeholder="Pilih Kode Akses" class="w-full" />
                                    <p v-if="formErrors.modul_access && formErrors.modul_access[index]?.identifiers" class="text-red-500 text-sm">
                                        {{ formErrors.modul_access[index]?.identifiers }}
                                    </p>
                                </td>
                                <td class="py-3 px-6 border border-gray-300">
                                    <Button type="button" icon="pi pi-trash" severity="danger" @click="removeAccess(index)" />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <p v-if="formErrors.modul_access && !Array.isArray(formErrors.modul_access)" class="text-red-500 text-sm">
                        {{ formErrors.modul_access }}
                    </p>
                </div>
            </div>
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'modul_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" :disabled="processing" @click="insertModul" />
            </footer>
        </div>
    </div>
</template>
