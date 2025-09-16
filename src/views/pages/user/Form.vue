<script setup>
import apiClient from '@/axios';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    user_group_id: '',
    nama_user_group: '',
    email: '',
    name: '',
    password: '',
    password_confirmation: ''
});

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');
const loading = ref(false);
const userGroupPagination = ref({
    page: 0,
    rows: 10
});
const userGroupFilters = ref('');
const userGroupSortField = ref('id');
const userGroupSortOrder = ref(1);
const userGroupData = ref(null);
const userGroupTotal = ref(0);
const modalUserGroup = ref(false);
const selectedUserGroup = ref({});
const user = ref({});

const getSchema = (id) =>
    yup.object({
        user_group_id: yup.string().required('User group harus di isi'),
        email: yup
            .string()
            .email('Format email tidak valid')
            .required('Email harus di isi')
            .test('unique-kode', 'Email sudah digunakan, silakan masukan email lain', async (value) => {
                // Menggunakan checkKodeUnik untuk memeriksa keunikan kode

                if (!id) {
                    const isUnique = await checkKodeUnik(value);
                    return isUnique;
                }

                if (id && form.value.email !== user.value.email) {
                    const isUnique = await checkKodeUnik(value);
                    return isUnique;
                }

                return true;
            }),
        name: yup.string().required('Nama harus di isi'),

        password: yup.string().when([], {
            is: () => !id,
            then: (schema) => schema.required('Password harus di isi').min(8, 'Password minimal 8 karakter'),
            otherwise: (schema) => schema.notRequired()
        }),

        password_confirmation: yup.string().when('password', {
            is: (val) => !!val,
            then: (schema) => schema.required('Konfirmasi password harus di isi').oneOf([yup.ref('password')], 'Konfirmasi password tidak cocok'),
            otherwise: (schema) => schema.notRequired()
        })
    });

const checkKodeUnik = async (email) => {
    if (id && form.value.email === user.value.email) {
        return true;
    }

    try {
        const response = await apiClient.get(`/user/check-email`, {
            params: { email }
        });
        return !response.data.exists; // Mengembalikan true jika email unik (tidak ada)
    } catch (error) {
        console.error('Error checking email uniqueness:', error);
        return false; // Jika terjadi error, anggap email tidak unik
    }
};

const validateForm = async () => {
    try {
        await getSchema(id).validate(form.value, { abortEarly: false });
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
        const response = id ? await apiClient.put(`/user/${id}`, form.value) : await apiClient.post('/user', form.value);
        if (response.status == 201 || response.status == 200) {
            router.push({ name: 'user_list' });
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

const getUser = async (modul_id) => {
    try {
        const response = await apiClient.get(`/user/${modul_id}`);
        if (response.status == 200) {
            user.value = response.data;
            form.value.name = response.data.name;
            form.value.email = response.data.email;
            form.value.user_group_id = response.data.user_group_id;
            form.value.nama_user_group = response.data.user_group.nama;
        } else {
            router.push({ name: 'user_list' });
            toast.add({ severity: 'danger', summary: 'Error!', detail: 'User Tidak Ditemukan!', life: 3000 });
        }
    } catch (error) {
        router.push({ name: 'user_list' });
        toast.add({ severity: 'danger', summary: 'Error!', detail: error, life: 3000 });
    }
};

const showUserGroup = () => {
    getUserGroup();
    modalUserGroup.value = true;
};

const onPageChange = (event) => {
    console.log(event);
    userGroupPagination.value.page = event.page;
    userGroupPagination.value.rows = event.rows;
};

const onSortUserGroup = (event) => {
    userGroupSortField.value = event.sortField;
    userGroupSortOrder.value = event.sortOrder;
    getUserGroup();
};

const getUserGroup = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/user/groups', {
            params: {
                search: userGroupFilters.value,
                page: userGroupPagination.value.page + 1,
                perPage: userGroupPagination.value.rows,
                sortBy: userGroupSortField.value,
                sortDesc: userGroupSortOrder.value === -1
            }
        });
        userGroupData.value = response?.data.data;
        userGroupTotal.value = response?.data.total;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
};

const selectDataCoa = () => {
    if (selectedUserGroup.value) {
        console.log(selectedUserGroup);
        form.value.user_group_id = selectedUserGroup.value.id;
        form.value.nama_user_group = selectedUserGroup.value.nama;
        modalUserGroup.value = false;
    } else {
        toast.add({ severity: 'warn', summary: 'Pilih Parent', detail: 'Tidak ada Parent yang dipilih.', life: 3000 });
    }
};

watch(
    [userGroupPagination, userGroupFilters],
    () => {
        getUserGroup();
    },
    { deep: true }
);

const checkAllChecked = (modulIndex) => {
    const allChecked = form.value.detail[modulIndex].modul_access.every((item) => item.status);
    return allChecked;
};

watch(
    () => form.value.detail,
    (newDetail) => {
        newDetail.forEach((modul, index) => {
            const allChecked = checkAllChecked(index);
            modul.allChecked = allChecked;
        });
    },
    { deep: true }
);

onMounted(() => {
    if (id) {
        getUser(id);
    }
});
</script>

<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} User</div>
            </header>
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>
            <div class="flex flex-col gap-4 mb-5">
                <div class="flex flex-row gap-1">
                    <div class="flex flex-col gap-2 w-8/12 sm:w-4/12">
                        <label for="user_group" class="required">User Group</label>
                        <InputText id="user_group" v-model="form.nama_user_group" type="text" placeholder="User Group" readonly />
                        <InputText id="user_group_id" v-model="form.user_group_id" type="hidden" placeholder="User Group" />
                        <p v-if="formErrors.user_group_id" class="text-red-500 text-sm mb-4">{{ formErrors.user_group_id }}</p>
                    </div>
                    <div class="flex flex-col gap-2 w-4/12">
                        <label>&nbsp;</label>
                        <Button type="button" icon="pi pi-search" @click="showUserGroup" />
                    </div>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="nama" class="required">Nama</label>
                    <InputText id="nama" v-model="form.name" type="text" placeholder="Nama" />
                    <p v-if="formErrors.name" class="text-red-500 text-sm mb-4">{{ formErrors.name }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="email" class="required">Email</label>
                    <InputText id="email" v-model="form.email" type="text" placeholder="Email" autocomplete="false" />
                    <p v-if="formErrors.email" class="text-red-500 text-sm mb-4">{{ formErrors.email }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="password" class="{id ? '' : 'required'} required">Password</label>
                    <InputText id="password" v-model="form.password" type="password" placeholder="Password" autocomplete="false" />
                    <p v-if="formErrors.password" class="text-red-500 text-sm mb-4">{{ formErrors.password }}</p>
                </div>
                <div class="flex flex-col gap-2 w-8/12">
                    <label for="password_confirmation" class="required {id ? '' : 'required'}">Password Confirmation</label>
                    <InputText id="password_confirmation" v-model="form.password_confirmation" type="password" placeholder="Password Confirmation" />
                    <p v-if="formErrors.password_confirmation" class="text-red-500 text-sm mb-4">{{ formErrors.password_confirmation }}</p>
                </div>
            </div>
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'user_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" :disabled="processing" @click="insertModul" />
            </footer>
            <Dialog :visible="modalUserGroup" :style="{ width: '50vw' }" header="Daftar User Group" :modal="true" :closable="false">
                <!-- eslint-disable -->
                <DataTable
                    ref="dt"
                    :value="userGroupData"
                    :totalRecords="userGroupTotal"
                    :lazy="true"
                    :loading="loading"
                    dataKey="id"
                    paginator
                    :rows="userGroupPagination.rows"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    :rowsPerPageOptions="[5, 10, 25]"
                    currentPageReportTemplate="Showing {first} to {last} of {totalRecords} User Groups"
                    v-model:selection="selectedUserGroup"
                    selectionMode="single"
                    @page="onPageChange"
                    @sort="onSortUserGroup"
                    @update:rows="userGroupPagination.rows = event"
                >
                    <template #header>
                        <div class="flex flex-wrap gap-2 items-center justify-between">
                            <h4 class="m-0">Daftar User Group</h4>
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search" />
                                </InputIcon>
                                <InputText v-model="userGroupFilters" placeholder="Search..." />
                            </IconField>
                        </div>
                    </template>
                    <template #empty>
                        <div class="text-center">Data User Group tidak ditemukan.</div>
                    </template>
                    <template #loading>
                        <div class="text-center">Memuat Data User Group. Mohon tunggu...</div>
                    </template>
                    <Column field="id" sortable header="No." style="width: 3rem">
                        <template #body="slotProps">
                            <span>{{ slotProps.index + 1 }}</span>
                        </template>
                    </Column>
                    <Column field="kode" header="Kode" sortable style="min-width: 12rem"></Column>
                    <Column field="nama" header="Nama" sortable style="min-width: 16rem"></Column>
                </DataTable>
                <template #footer>
                    <Button label="Tutup" text @click="modalUserGroup = false" />
                    <Button label="Pilih Data" @click="selectDataCoa" />
                </template>
            </Dialog>
        </div>
    </div>
</template>
