<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { nextTick, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const toast = useToast();

const form = ref({
    kode: '',
    nama: '',
    status: true,
    detail: []
});

const errorMessage = ref('');
const id = route.params?.id;

const getModul = async (id = null) => {
    try {
        const response = id ? await apiClient.get(`/user-group/moduls`, { params: { id: id } }) : await apiClient.get('/user-group/moduls');
        if (response.status == 200) {
            form.value.detail = response.data;

            // Jika mode detail, update checkbox status setelah data modul dimuat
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
                <div class="font-semibold text-xl">Detail User Group</div>
            </header>
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>
            <div class="flex flex-col gap-4 mb-5">
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="kode" class="font-medium">Kode</label>
                    <InputText id="kode" v-model="form.kode" type="text" placeholder="Kode" disabled />
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="font-medium">Nama</label>
                    <InputText id="nama" v-model="form.nama" type="text" placeholder="Nama" disabled />
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="status" class="font-medium">Status</label>
                    <div class="relative inline-block w-12 h-6">
                        <!-- Custom toggle switch dengan styling hijau -->
                        <div class="w-12 h-6 rounded-full cursor-pointer" :class="form.status ? 'bg-green-500' : 'bg-gray-300'">
                            <div class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200" :class="form.status ? 'translate-x-6' : 'translate-x-0'"></div>
                        </div>
                        <!-- Overlay abu-abu normal -->
                        <div class="absolute top-0 left-0 w-12 h-6 bg-gray-400 bg-opacity-30 rounded-full pointer-events-none"></div>
                    </div>
                    <span class="font-medium text-gray-500">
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
                                        <div class="relative">
                                            <div
                                                class="flex items-center justify-center w-6 h-6 rounded border-2 pointer-events-none"
                                                :class="modul.allChecked ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'"
                                                style="filter: brightness(0.7) contrast(1.2)"
                                            >
                                                <i v-if="modul.allChecked" class="pi pi-check text-white text-sm"></i>
                                            </div>
                                            <!-- Overlay abu-abu transparan -->
                                            <div class="absolute inset-0 bg-gray-400 bg-opacity-20 rounded pointer-events-none"></div>
                                        </div>
                                        <label class="text-lg text-gray-500"> All </label>
                                    </div>
                                    <div class="flex items-center gap-2" v-for="(access, accessIndex) in modul.modul_access" :key="accessIndex">
                                        <div class="relative">
                                            <div
                                                class="flex items-center justify-center w-6 h-6 rounded border-2 pointer-events-none"
                                                :class="access.status ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'"
                                                style="filter: brightness(0.7) contrast(1.2)"
                                            >
                                                <i v-if="access.status" class="pi pi-check text-white text-sm"></i>
                                            </div>
                                            <!-- Overlay abu-abu transparan -->
                                            <div class="absolute inset-0 bg-gray-400 bg-opacity-20 rounded pointer-events-none"></div>
                                        </div>
                                        <label class="text-lg text-gray-500">{{ access.identifiers }}</label>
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
