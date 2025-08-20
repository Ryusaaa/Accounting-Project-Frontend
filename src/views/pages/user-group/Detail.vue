<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';

const router = useRouter();
const route = useRoute();
const toast = useToast();

const form = ref({
    kode: '',
    nama: '',
    status: true,
    detail: []
});
const id = route.params?.id;

const getModul = async (id = null) => {
    try {
        const response = id ? await apiClient.get(`/user-group/moduls`, { params: { id: id } }) : await apiClient.get('/user-group/moduls');
        if (response.status == 200) {
            form.value.detail = response.data;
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
            form.value.status = response.data.status;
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

onMounted(() => {
    if (id) {
        getUserGroup(id);
        getModul(id);
    } else {
        getModul();
    }
});
</script>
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
                    <InputText id="kode" v-model="form.kode" type="text" placeholder="Kode" disabled />
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="required">Nama</label>
                    <InputText id="nama" v-model="form.nama" type="text" placeholder="Nama" disabled />
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="status" class="required">Status</label>
                    <ToggleSwitch v-model="form.status" disabled />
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
                                        <Checkbox binary v-model="modul.allChecked" :inputId="'status-' + index" :name="'status-' + index" value="Status" size="large" @update:modelValue="onTypeChange(index)" disabled />
                                        <label :for="'status-' + index" class="text-lg"> All </label>
                                    </div>
                                    <div class="flex items-center gap-2" v-for="(access, accessIndex) in modul.modul_access" :key="accessIndex">
                                        <Checkbox v-model="access.status" binary :inputId="'access-' + index + '-' + accessIndex" name="status" value="Status" size="large" disabled />
                                        <label :for="'access-' + index + '-' + accessIndex" class="text-lg">{{ access.identifiers }}</label>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-angle-left" label="Kembali" severity="secondary" @click="router.push({ name: 'user_group_list' })" />
            </footer>
        </div>
    </div>
</template>
