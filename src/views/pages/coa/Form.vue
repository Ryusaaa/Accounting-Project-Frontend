<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Chart of Account</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-6 mb-5">
                <!-- Row 1: Parent COA and Kode COA -->
                <div class="flex gap-6">
                    <!-- Parent COA -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="parent">Parent</label>
                        <div class="flex gap-2">
                            <InputText id="parent" v-model="parentName" placeholder="Parent" readonly class="flex-1" />
                            <Button icon="pi pi-search" @click="openParentModal" />
                        </div>
                    </div>

                    <!-- Kode COA -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="code" class="required">Kode</label>
                        <InputText id="code" v-model="form.code" placeholder="Kode" />
                        <p v-if="formErrors.code" class="text-red-500 text-sm">{{ formErrors.code }}</p>
                    </div>
                </div>

                <!-- Row 2: Nama COA and Saldo -->
                <div class="flex gap-6">
                    <!-- Nama COA -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="name" class="required">Nama</label>
                        <InputText id="name" v-model="form.name" placeholder="Nama" />
                        <p v-if="formErrors.name" class="text-red-500 text-sm">{{ formErrors.name }}</p>
                    </div>

                    <!-- Saldo -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="saldo">Saldo</label>
                        <InputNumber id="saldo" v-model="form.saldo" :minFractionDigits="2" :maxFractionDigits="2" placeholder="0.00" mode="decimal" locale="id-ID" :allowEmpty="true" />
                        <p v-if="formErrors.saldo" class="text-red-500 text-sm">{{ formErrors.saldo }}</p>
                    </div>
                </div>
            </div>

            <!-- Modal Parent COA -->
            <Dialog v-model:visible="showParentModal" :style="{ width: '800px' }" header="Daftar COA" :modal="true">
                <div>
                    <div class="flex justify-between items-center mb-4">
                        <div class="flex items-center gap-2">
                            <span>Show</span>
                            <Dropdown v-model="rowsPerPage" :options="rowsPerPageOptions" class="w-20" @change="onRowsPerPageChange" />
                            <span>entries</span>
                        </div>
                        <InputText v-model="parentSearch" placeholder="Search..." class="w-60" />
                    </div>

                    <DataTable
                        :value="parentList"
                        :paginator="true"
                        :rows="rowsPerPage"
                        :totalRecords="parentTotal"
                        :loading="parentLoading"
                        @page="onParentPage"
                        :lazy="true"
                        selectionMode="single"
                        v-model:selection="selectedParent"
                        :rowClass="getRowClass"
                        @rowSelect="onRowSelect"
                        :sortField="sortField"
                        :sortOrder="sortOrder"
                        @sort="onSort"
                    >
                        <Column field="no" header="No." style="width: 80px">
                            <template #body="slotProps">
                                {{ slotProps.index + 1 + parentPage * 5 }}
                            </template>
                        </Column>

                        <Column field="code" header="Kode" :sortable="true">
                            <template #body="slotProps">
                                {{ slotProps.data.code }}
                            </template>
                        </Column>

                        <Column field="name" header="Nama" :sortable="true">
                            <template #body="slotProps">
                                {{ slotProps.data.name }}
                            </template>
                        </Column>
                    </DataTable>

                    <div class="flex justify-end gap-2 mt-4">
                        <Button label="Tutup" @click="closeParentModal" severity="secondary" />
                        <Button label="Pilih Data" @click="confirmParent" :disabled="!selectedParent" />
                    </div>
                </div>
            </Dialog>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'coa_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="handleSubmit" :disabled="processing" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import Dropdown from 'primevue/dropdown';
import InputNumber from 'primevue/inputnumber';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    code: '',
    name: '',
    saldo: null,
    parent_id: null
});

// Daftar kode COA untuk validasi duplikat
const existingCodes = ref([]);

const parentName = ref('');
const showParentModal = ref(false);
const parentSearch = ref('');
const parentList = ref([]);
const parentTotal = ref(0);
const parentLoading = ref(false);
const parentPage = ref(0);
const selectedParent = ref(null);

// Sorting variables
const sortField = ref('code');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

// Rows per page options and state
const rowsPerPageOptions = ref([5, 10, 25, 50]);
const rowsPerPage = ref(5);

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
        name: yup.string().required('Nama harus di isi'),
        saldo: yup
            .mixed()
            .nullable()
            .test('max-digits', 'Saldo tidak boleh lebih dari 13 digit', function (value) {
                if (value === null || value === undefined || value === '') return true;
                const numValue = Number(value);
                if (isNaN(numValue)) return true;
                return String(Math.abs(numValue)).replace('.', '').length <= 13;
            }),
        parent_id: yup.mixed().nullable()
    });

const validateForm = async () => {
    try {
        await getSchema().validate(form.value, { abortEarly: false });
        formErrors.value = {};

        // Validasi kode COA duplikat (frontend)
        if (existingCodes.value.includes(form.value.code.trim()) && (!id || form.value.code.trim() !== originalCode.value)) {
            formErrors.value.code = 'Kode COA sudah digunakan, silakan pilih kode lain.';
            errorMessage.value = 'Kode COA sudah digunakan, silakan pilih kode lain.';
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

/* =======================
   PARENT MODAL LOGIC
=========================*/

const onRowsPerPageChange = () => {
    parentPage.value = 0; // Reset to first page
    fetchParentList(0, parentSearch.value);
};

const fetchParentList = async (page = 0, search = '') => {
    parentLoading.value = true;
    try {
        parentLoading.value = true;
        const response = await apiClient.get('/accounts', {
            params: {
                search: search,
                page: page + 1,
                rows: rowsPerPage.value,
                active: 1,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        // Data sudah dipaginasi oleh backend, langsung gunakan
        parentList.value = response.data.data || [];
        parentTotal.value = response.data.total || parentList.value.length;
    } catch (e) {
        parentList.value = [];
        parentTotal.value = 0;
    } finally {
        parentLoading.value = false;
    }
};

const onParentPage = (event) => {
    parentPage.value = event.page;
    fetchParentList(parentPage.value, parentSearch.value);
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    fetchParentList(parentPage.value, parentSearch.value);
};

const onRowSelect = (event) => {
    selectedParent.value = event.data;
};

const getRowClass = (data) => {
    return selectedParent.value && selectedParent.value.id === data.id ? 'p-highlight' : '';
};

const openParentModal = () => {
    selectedParent.value = null;
    showParentModal.value = true;
    fetchParentList();
};

const closeParentModal = () => {
    showParentModal.value = false;
    selectedParent.value = null;
};

const confirmParent = () => {
    if (selectedParent.value) {
        form.value.parent_id = selectedParent.value.id;
        parentName.value = selectedParent.value.name;
        showParentModal.value = false;
        selectedParent.value = null;
    }
};

// Watch untuk search
watch(parentSearch, (val) => {
    parentPage.value = 0; // Reset ke halaman pertama saat search
    fetchParentList(parentPage.value, val);
});

const handleSubmit = async () => {
    if (processing.value) return; // Prevent multiple submissions

    processing.value = true;
    errorMessage.value = ''; // Clear previous errors

    try {
        const isValid = await validateForm();
        if (!isValid) {
            return;
        }

        // Prepare payload dengan handling saldo yang lebih baik
        const payload = {
            code: form.value.code,
            name: form.value.name,
            parent_id: form.value.parent_id,
            is_active: true
        };

        // Handle saldo - jika null atau undefined, set ke 0
        if (form.value.saldo === null || form.value.saldo === undefined || form.value.saldo === '') {
            payload.saldo = 0;
        } else {
            payload.saldo = Number(form.value.saldo);
        }

        console.log('Payload being sent:', payload);

        let response;
        if (id) {
            response = await apiClient.put(`/accounts/${id}`, payload);
        } else {
            response = await apiClient.post('/accounts', payload);
        }

        console.log('Response received:', response);

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `COA berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });

        router.push({ name: 'coa_list' });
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

const loadCoa = async () => {
    try {
        const response = await apiClient.get(`/accounts/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.code = data.code;
            form.value.name = data.name;
            // Handle saldo dengan lebih baik
            form.value.saldo = data.saldo !== undefined && data.saldo !== null && data.saldo !== '' ? Number(data.saldo) : null;
            form.value.parent_id = data.parent_id;
            parentName.value = data.parent_name || (data.parent && (data.parent.name || data.parent.nama)) || '';
            // Otomatis highlight parent yang sudah dipilih di modal
            if (form.value.parent_id) {
                selectedParent.value = {
                    id: form.value.parent_id,
                    name: parentName.value,
                    code: data.parent_code || ''
                    // tambahkan field lain jika perlu
                };
            }

            // Simpan kode asli untuk pengecualian edit
            originalCode.value = data.code;
        }
    } catch (error) {
        console.error('Error loading COA:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data COA',
            life: 3000
        });
        router.push({ name: 'coa_list' });
    }
};

// Ambil semua kode COA untuk validasi duplikat
const fetchAllCodes = async () => {
    try {
        const response = await apiClient.get('/accounts', {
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
    if (id) loadCoa();
    fetchAllCodes();
});
</script>
