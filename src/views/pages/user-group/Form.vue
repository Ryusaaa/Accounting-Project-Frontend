<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    kode: '',
    nama: '',
    status: true,
    detail: []
});

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

const schema = yup.object({
    kode: yup.string().required('Kode harus di isi'),
    nama: yup.string().required('Nama harus di isi')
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

const insertModul = async () => {
    processing.value = true;

    const isValid = await validateForm();
    if (!isValid) {
        processing.value = false;
        return;
    }

    try {
        console.log(form.value);
        const response = id ? await apiClient.put(`/user-group/${id}`, form.value) : await apiClient.post('/user-group', form.value);
        if (response.status == 201 || response.status == 200) {
            router.push({ name: 'user_group_list' });
            toast.add({ severity: 'success', summary: 'Sukses!', detail: 'User Group Berhasil Disimpan!', life: 3000 });
        } else {
            errorMessage.value = 'Terjadi Kesalahan! Silahkan hubungi admin.';
        }
    } catch (error) {
        errorMessage.value = 'Terjadi Kesalahan! Error : ' + error;
    } finally {
        processing.value = false;
    }
};

const getModul = async (id = null) => {
    try {
        const response = id ? await apiClient.get(`/user-group/moduls`, { params: { id: id } }) : await apiClient.get('/user-group/moduls');
        if (response.status == 200) {
            form.value.detail = response.data;

            // Jika mode edit, update checkbox status setelah data modul dimuat
            if (id) {
                await nextTick();
                updateCheckboxStates();
            }
        } else {
            router.push({ name: 'user_group_list' });
            toast.add({ severity: 'danger', summary: 'Error!', detail: 'Modul Tidak Ditemukan!', life: 3000 });
        }
    } catch (error) {
        router.push({ name: 'user_group_list' });
        toast.add({ severity: 'danger', summary: 'Error!', detail: error, life: 3000 });
    }
};

const getUserGroup = async (modul_id) => {
    try {
        const response = await apiClient.get(`/user-group/${modul_id}`);
        if (response.status == 200) {
            form.value.kode = response.data.kode;
            form.value.nama = response.data.nama;
            // Pastikan status adalah boolean
            form.value.status = Boolean(response.data.status);
            console.log(response);
        } else {
            router.push({ name: 'user_group_list' });
            toast.add({ severity: 'danger', summary: 'Error!', detail: 'User Group Tidak Ditemukan!', life: 3000 });
        }
    } catch (error) {
        router.push({ name: 'user_group_list' });
        toast.add({ severity: 'danger', summary: 'Error!', detail: error, life: 3000 });
    }
};

// Fungsi untuk update status checkbox berdasarkan data yang ada
const updateCheckboxStates = () => {
    form.value.detail.forEach((modul, index) => {
        if (modul.modul_access && modul.modul_access.length > 0) {
            // Set status checkbox berdasarkan data yang ada
            modul.modul_access.forEach((access) => {
                // Pastikan status adalah boolean
                access.status = Boolean(access.status);
            });

            // Update allChecked berdasarkan status individual checkbox
            const allChecked = modul.modul_access.every((item) => item.status);
            modul.allChecked = allChecked;
        }
    });
};

const onTypeChange = (modulIndex) => {
    // Ambil nilai allChecked setelah v-model terupdate
    const newAllChecked = form.value.detail[modulIndex].allChecked;

    // Set semua checkbox sesuai dengan status allChecked yang baru
    form.value.detail[modulIndex].modul_access.forEach((access) => {
        access.status = newAllChecked;
    });
};

const checkAllChecked = (modulIndex) => {
    if (!form.value.detail[modulIndex] || !form.value.detail[modulIndex].modul_access) {
        return false;
    }
    const allChecked = form.value.detail[modulIndex].modul_access.every((item) => item.status);
    return allChecked;
};

// Watch untuk update allChecked ketika checkbox individual berubah
watch(
    () => form.value.detail,
    (newDetail) => {
        newDetail.forEach((modul, index) => {
            if (modul.modul_access) {
                const allChecked = checkAllChecked(index);
                modul.allChecked = allChecked;
            }
        });
    },
    { deep: true }
);

onMounted(async () => {
    if (id) {
        // Ambil data user group terlebih dahulu
        await getUserGroup(id);
        // Kemudian ambil data modul dengan ID
        await getModul(id);
    } else {
        await getModul();
    }
});
</script>

<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} User Group</div>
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
                    <label for="status" class="required">Status</label>
                    <ToggleSwitch v-model="form.status" />
                    <span class="font-medium" :class="form.status ? 'text-green-500' : 'text-red-500'">
                        {{ form.status ? 'Aktif' : 'Tidak Aktif' }}
                    </span>
                </div>
                <div class="font-semibold text-lg">Modul Akses</div>
                <div class="flex flex-col gap-2 w-full overflow-x-auto">
                    <table class="min-w-full table-auto border-collapse border border-gray-300">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="py-3 px-6 text-left text-sm font-semibold text-gray-700 border border-gray-300 w-1">No</th>
                                <th class="py-3 px-6 text-left text-sm font-semibold text-gray-700 border border-gray-300">Nama Modul</th>
                                <th class="py-3 px-6 text-left text-sm font-semibold text-gray-700 border border-gray-300">Akses</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(modul, index) in form.detail" :key="index">
                                <td class="py-3 px-6 border border-gray-300">
                                    {{ index + 1 }}
                                </td>
                                <td class="py-3 px-6 border border-gray-300">{{ modul.nama }}</td>
                                <td class="flex flex-row gap-8 py-3 px-6 border border-gray-300">
                                    <div class="flex items-center gap-2">
                                        <Checkbox binary v-model="modul.allChecked" :inputId="'status-' + index" :name="'status-' + index" value="Status" size="large" @update:modelValue="onTypeChange(index)" />
                                        <label :for="'status-' + index" class="text-lg"> All </label>
                                    </div>
                                    <div class="flex items-center gap-2" v-for="(access, accessIndex) in modul.modul_access" :key="accessIndex">
                                        <Checkbox v-model="access.status" binary :inputId="'access-' + index + '-' + accessIndex" name="status" value="Status" size="large" />
                                        <label :for="'access-' + index + '-' + accessIndex" class="text-lg">{{ access.identifiers }}</label>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'user_group_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" :disabled="processing" @click="insertModul" />
            </footer>
        </div>
    </div>
</template>
