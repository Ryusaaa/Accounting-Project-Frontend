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

                <!-- Row 2: COA Selection -->
                <div class="flex gap-6">
                    <!-- COA Debit -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="coa_debit" class="required">COA Debit</label>
                        <div class="flex gap-2">
                            <InputText id="coa_debit" v-model="coaDebitName" placeholder="COA Debit" readonly class="flex-1" />
                            <Button icon="pi pi-search" @click="openCoaModal('debit')" />
                        </div>
                        <p v-if="formErrors.coa_debit_id" class="text-red-500 text-sm">{{ formErrors.coa_debit_id }}</p>
                    </div>

                    <!-- COA Kredit -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="coa_kredit" class="required">COA Kredit</label>
                        <div class="flex gap-2">
                            <InputText id="coa_kredit" v-model="coaKreditName" placeholder="COA Kredit" readonly class="flex-1" />
                            <Button icon="pi pi-search" @click="openCoaModal('kredit')" />
                        </div>
                        <p v-if="formErrors.coa_kredit_id" class="text-red-500 text-sm">{{ formErrors.coa_kredit_id }}</p>
                    </div>
                </div>
            </div>

            <!-- Modal COA -->
            <Dialog v-model:visible="showCoaModal" :style="{ width: '800px' }" header="Daftar COA" :modal="true">
                <div>
                    <div class="flex justify-between items-center mb-4">
                        <div class="flex items-center gap-2">
                            <span>Show</span>
                            <Dropdown v-model="rowsPerPage" :options="rowsPerPageOptions" class="w-20" @change="onRowsPerPageChange" />
                            <span>entries</span>
                        </div>
                        <InputText v-model="coaSearch" placeholder="Search..." class="w-60" />
                    </div>

                    <DataTable
                        :value="coaList"
                        :paginator="true"
                        :rows="rowsPerPage"
                        :totalRecords="coaTotal"
                        :loading="coaLoading"
                        @page="onCoaPage"
                        :lazy="true"
                        selectionMode="single"
                        v-model:selection="selectedCoa"
                        :rowClass="getRowClass"
                        @rowSelect="onRowSelect"
                        :sortField="sortField"
                        :sortOrder="sortOrder"
                        @sort="onSort"
                    >
                        <Column field="no" header="No." style="width: 80px">
                            <template #body="slotProps">
                                {{ slotProps.index + 1 + coaPage * rowsPerPage }}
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
                        <Button label="Tutup" @click="closeCoaModal" severity="secondary" />
                        <Button label="Pilih Data" @click="confirmCoa" :disabled="!selectedCoa" />
                    </div>
                </div>
            </Dialog>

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
import Dialog from 'primevue/dialog';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Dropdown from 'primevue/dropdown';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    kode_kategori_biaya: '',
    nama_kategori_biaya: '',
    coa_debit_id: null,
    coa_kredit_id: null
});

const coaName = ref('');
const showCoaModal = ref(false);
const coaSearch = ref('');
const coaList = ref([]);
const coaTotal = ref(0);
const coaLoading = ref(false);
const coaPage = ref(0);
const selectedCoa = ref(null);
const coaDebitName = ref('');
const coaKreditName = ref('');
const coaModalType = ref('');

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

const schema = yup.object({
    kode_kategori_biaya: yup.string().required('Kode Kategori Biaya harus di isi'),
    nama_kategori_biaya: yup.string().required('Nama Kategori Biaya harus di isi'),
    coa_debit_id: yup.number().required('COA Debit harus dipilih').typeError('COA Debit harus dipilih'),
    coa_kredit_id: yup.number().required('COA Kredit harus dipilih').typeError('COA Kredit harus dipilih')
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
   COA MODAL LOGIC
=========================*/

const onRowsPerPageChange = () => {
    coaPage.value = 0; // Reset to first page
    fetchCoaList(0, coaSearch.value);
};

const fetchCoaList = async (page = 0, search = '') => {
    coaLoading.value = true;
    try {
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
        coaList.value = response.data.data || [];
        coaTotal.value = response.data.total || coaList.value.length;
    } catch (e) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar COA',
            life: 3000
        });
        coaList.value = [];
        coaTotal.value = 0;
    } finally {
        coaLoading.value = false;
    }
};

const onCoaPage = (event) => {
    coaPage.value = event.page;
    fetchCoaList(coaPage.value, coaSearch.value);
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    fetchCoaList(coaPage.value, coaSearch.value);
};

const onRowSelect = (event) => {
    selectedCoa.value = event.data;
};

const getRowClass = (data) => {
    return selectedCoa.value && selectedCoa.value.id === data.id ? 'p-highlight' : '';
};

const openCoaModal = (type) => {
    coaModalType.value = type;
    selectedCoa.value = null;
    showCoaModal.value = true;
    fetchCoaList();
};

const closeCoaModal = () => {
    showCoaModal.value = false;
    selectedCoa.value = null;
};

const confirmCoa = () => {
    if (selectedCoa.value) {
        if (coaModalType.value === 'debit') {
            form.value.coa_debit_id = selectedCoa.value.id;
            coaDebitName.value = selectedCoa.value.name;
        } else {
            form.value.coa_kredit_id = selectedCoa.value.id;
            coaKreditName.value = selectedCoa.value.name;
        }
        showCoaModal.value = false;
        selectedCoa.value = null;
    }
};

// Watch untuk search
watch(coaSearch, (val) => {
    coaPage.value = 0; // Reset ke halaman pertama saat search
    fetchCoaList(coaPage.value, val);
});

/* =======================
   SUBMIT HANDLER
=========================*/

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
            form.value.coa_debit_id = data.coa_debit_id;
            form.value.coa_kredit_id = data.coa_kredit_id;

            coaDebitName.value = data.coa_debit_name || '';
            coaKreditName.value = data.coa_kredit_name || '';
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
    if (id) {
        loadData();
    }
});
</script>
