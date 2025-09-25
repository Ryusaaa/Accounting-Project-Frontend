<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Asset</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-6 mb-5">
                <!-- Row 1: Golongan Asset and Kode Asset -->
                <div class="flex gap-6">
                    <!-- Golongan Asset -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="asset_group" class="required">Golongan Asset</label>
                        <div class="flex gap-2">
                            <InputText id="asset_group" v-model="assetGroupName" placeholder="Pilih Golongan Asset" readonly class="flex-1" />
                            <Button icon="pi pi-search" @click="openAssetGroupModal" />
                        </div>
                        <p v-if="formErrors.golongan_asset_id" class="text-red-500 text-sm">{{ formErrors.golongan_asset_id }}</p>
                    </div>

                    <!-- Kode Asset -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="kode_asset" class="required">Kode Asset</label>
                        <InputText id="kode_asset" v-model="form.kode_asset" placeholder="Kode Asset" />
                        <p v-if="formErrors.kode_asset" class="text-red-500 text-sm">{{ formErrors.kode_asset }}</p>
                    </div>
                </div>

                <!-- Row 2: Nama Asset and Tanggal Perolehan -->
                <div class="flex gap-6">
                    <!-- Nama Asset -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="nama_asset" class="required">Nama Asset</label>
                        <InputText id="nama_asset" v-model="form.nama_asset" placeholder="Nama Asset" />
                        <p v-if="formErrors.nama_asset" class="text-red-500 text-sm">{{ formErrors.nama_asset }}</p>
                    </div>

                    <!-- Tanggal Perolehan -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="tanggal_perolehan" class="required">Tanggal Perolehan</label>
                        <Calendar id="tanggal_perolehan" v-model="form.tanggal_perolehan" :showIcon="true" dateFormat="dd/mm/yy" />
                        <p v-if="formErrors.tanggal_perolehan" class="text-red-500 text-sm">{{ formErrors.tanggal_perolehan }}</p>
                    </div>
                </div>

                <!-- Row 3: Umur Asset and Nilai Perolehan -->
                <div class="flex gap-6">
                    <!-- Umur Asset -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="umur_asset" class="required">Umur Asset</label>
                        <InputNumber id="umur_asset" v-model="form.umur_asset" placeholder="0" :min="0" :useGrouping="false" />
                        <p v-if="formErrors.umur_asset" class="text-red-500 text-sm">{{ formErrors.umur_asset }}</p>
                    </div>

                    <!-- Nilai Perolehan -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="nilai_perolehan" class="required">Nilai Perolehan</label>
                        <InputNumber id="nilai_perolehan" v-model="form.nilai_perolehan" mode="currency" currency="IDR" locale="id-ID" :minFractionDigits="0" />
                        <p v-if="formErrors.nilai_perolehan" class="text-red-500 text-sm">{{ formErrors.nilai_perolehan }}</p>
                    </div>
                </div>
            </div>

            <!-- Modal Golongan Asset -->
            <Dialog v-model:visible="showAssetGroupModal" :style="{ width: '800px' }" header="Daftar Golongan Asset" :modal="true">
                <div>
                    <div class="flex justify-between items-center mb-4">
                        <div class="flex items-center gap-2">
                            <span>Show</span>
                            <Dropdown v-model="rowsPerPage" :options="rowsPerPageOptions" class="w-24" @change="onRowsPerPageChange" />
                            <span>entries</span>
                        </div>
                        <InputText v-model="assetGroupSearch" placeholder="Search..." class="w-60" />
                    </div>

                    <DataTable
                        :value="assetGroupList"
                        :paginator="true"
                        :rows="rowsPerPage"
                        :totalRecords="assetGroupTotal"
                        :loading="assetGroupLoading"
                        @page="onAssetGroupPage"
                        :lazy="true"
                        selectionMode="single"
                        v-model:selection="selectedAssetGroup"
                        :rowClass="getRowClass"
                        @rowSelect="onRowSelect"
                        :sortField="sortField"
                        :sortOrder="sortOrder"
                        @sort="onSort"
                    >
                        <Column field="no" header="No." style="width: 80px">
                            <template #body="slotProps">
                                {{ slotProps.index + 1 + assetGroupPage * 5 }}
                            </template>
                        </Column>

                        <Column field="kode" header="Kode" :sortable="true">
                            <template #body="slotProps">
                                {{ slotProps.data.kode }}
                            </template>
                        </Column>

                        <Column field="nama_golongan" header="Nama" :sortable="true">
                            <template #body="slotProps">
                                {{ slotProps.data.nama_golongan }}
                            </template>
                        </Column>
                    </DataTable>

                    <div class="flex justify-end gap-2 mt-4">
                        <Button label="Tutup" @click="closeAssetGroupModal" severity="secondary" />
                        <Button label="Pilih Data" @click="confirmAssetGroup" :disabled="!selectedAssetGroup" />
                    </div>
                </div>
            </Dialog>

            <!-- Footer -->
            <footer class="flex flex-row gap-3 justify-end">
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'asset_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="handleSubmit" :disabled="processing" />
            </footer>
        </div>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import Calendar from 'primevue/calendar';
import Dropdown from 'primevue/dropdown';
import InputNumber from 'primevue/inputnumber';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    golongan_asset_id: null,
    kode_asset: '',
    nama_asset: '',
    tanggal_perolehan: new Date(), // Set default to today
    umur_asset: null,
    nilai_perolehan: null
});

// Daftar kode asset untuk validasi duplikat
const existingCodes = ref([]);

// Asset Group Modal
const assetGroupName = ref('');
const showAssetGroupModal = ref(false);
const assetGroupSearch = ref('');
const assetGroupList = ref([]);
const assetGroupTotal = ref(0);
const assetGroupLoading = ref(false);
const assetGroupPage = ref(0);
const selectedAssetGroup = ref(null);

// Rows per page options
const rowsPerPage = ref(5);
const rowsPerPageOptions = ref([5, 10, 25, 50]);

// Sorting variables
const sortField = ref('kode');
const sortOrder = ref(1); // 1 for ascending, -1 for descending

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
        golongan_asset_id: yup.number().required('Golongan Asset harus dipilih'),
        kode_asset: yup.string().required('Kode Asset harus di isi'),
        nama_asset: yup.string().required('Nama Asset harus di isi'),
        tanggal_perolehan: yup.date().required('Tanggal Perolehan harus di isi'),
        umur_asset: yup.number().required('Umur Asset harus di isi').min(0, 'Umur Asset tidak boleh negatif'),
        nilai_perolehan: yup.number().required('Nilai Perolehan harus di isi').min(0, 'Nilai Perolehan tidak boleh negatif')
    });

const validateForm = async () => {
    try {
        await getSchema().validate(form.value, { abortEarly: false });
        formErrors.value = {};

        // Validasi kode asset duplikat (frontend)
        if (existingCodes.value.includes(form.value.kode_asset.trim()) && (!id || form.value.kode_asset.trim() !== originalCode.value)) {
            formErrors.value.kode_asset = 'Kode Asset sudah digunakan, silakan pilih kode lain.';
            errorMessage.value = 'Kode Asset sudah digunakan, silakan pilih kode lain.';
            toast.add({
                severity: 'error',
                summary: 'Error!',
                detail: 'Kode Asset sudah digunakan, silakan pilih kode lain.',
                life: 3000
            });
            return false;
        }
        return true;
    } catch (err) {
        const errors = {};
        const missingFields = [];

        err.inner.forEach((error) => {
            errors[error.path] = error.message;
            missingFields.push(error.message);
        });

        formErrors.value = errors;

        // Show toast for each validation error
        missingFields.forEach((message) => {
            toast.add({
                severity: 'error',
                summary: 'Validasi Error!',
                detail: message,
                life: 3000
            });
        });

        return false;
    }
};

/* =======================
   ASSET GROUP MODAL LOGIC
=========================*/

const onRowsPerPageChange = () => {
    assetGroupPage.value = 0; // Reset to first page
    fetchAssetGroupList(0, assetGroupSearch.value);
};

const fetchAssetGroupList = async (page = 0, search = '') => {
    assetGroupLoading.value = true;
    try {
        const response = await apiClient.get('/golongan-assets', {
            params: {
                search: search,
                page: page + 1,
                rows: rowsPerPage.value,
                active: 1,
                sortBy: sortField.value,
                sortDesc: sortOrder.value === -1
            }
        });
        assetGroupList.value = response.data.data || [];
        assetGroupTotal.value = response.data.total; // Use total from API response
    } catch (e) {
        assetGroupList.value = [];
        assetGroupTotal.value = 0;
    } finally {
        assetGroupLoading.value = false;
    }
};

const onAssetGroupPage = (event) => {
    assetGroupPage.value = event.page;
    fetchAssetGroupList(assetGroupPage.value, assetGroupSearch.value);
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    fetchAssetGroupList(assetGroupPage.value, assetGroupSearch.value);
};

const onRowSelect = (event) => {
    selectedAssetGroup.value = event.data;
};

const getRowClass = (data) => {
    return selectedAssetGroup.value && selectedAssetGroup.value.id === data.id ? 'p-highlight' : '';
};

const openAssetGroupModal = () => {
    selectedAssetGroup.value = null;
    showAssetGroupModal.value = true;
    fetchAssetGroupList();
};

const closeAssetGroupModal = () => {
    showAssetGroupModal.value = false;
    selectedAssetGroup.value = null;
};

const confirmAssetGroup = () => {
    if (selectedAssetGroup.value) {
        form.value.golongan_asset_id = selectedAssetGroup.value.id;
        assetGroupName.value = `${selectedAssetGroup.value.kode} - ${selectedAssetGroup.value.nama_golongan}`;
        showAssetGroupModal.value = false;
        selectedAssetGroup.value = null;
    }
};

// Watch untuk search
watch(assetGroupSearch, (val) => {
    assetGroupPage.value = 0; // Reset ke halaman pertama saat search
    fetchAssetGroupList(assetGroupPage.value, val);
});

const handleSubmit = async () => {
    if (processing.value) return; // Prevent multiple submissions

    processing.value = true;
    errorMessage.value = ''; // Clear previous errors

    try {
        const isValid = await validateForm();
        if (!isValid) {
            processing.value = false;
            return;
        }

        // Prepare payload - match backend field names
        const payload = {
            golongan_asset_id: form.value.golongan_asset_id,
            kode_asset: form.value.kode_asset,
            nama_asset: form.value.nama_asset,
            tanggal_perolehan: form.value.tanggal_perolehan,
            umur_asset: form.value.umur_asset,
            nilai_perolehan: form.value.nilai_perolehan,
            is_active: true
        };

        let response;
        if (id) {
            response = await apiClient.put(`/assets/${id}`, payload);
        } else {
            response = await apiClient.post('/assets', payload);
        }

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Asset berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });

        router.push({ name: 'asset_list' });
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

const loadAsset = async () => {
    try {
        const response = await apiClient.get(`/assets/${id}`);
        if (response.status === 200) {
            const data = response.data;
            form.value.golongan_asset_id = data.golongan_asset_id;
            form.value.kode_asset = data.kode_asset;
            form.value.nama_asset = data.nama_asset;
            form.value.tanggal_perolehan = new Date(data.tanggal_perolehan);
            form.value.umur_asset = data.umur_asset;
            form.value.nilai_perolehan = data.nilai_perolehan;

            // Set asset group name dengan format kode - nama golongan
            if (data.golongan_asset) {
                assetGroupName.value = `${data.golongan_asset.kode} - ${data.golongan_asset.nama_golongan}`;
            }

            // Simpan kode asli untuk pengecualian edit
            originalCode.value = data.kode_asset;
        }
    } catch (error) {
        console.error('Error loading Asset:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data Asset',
            life: 3000
        });
        router.push({ name: 'asset_list' });
    }
};

// Ambil semua kode asset untuk validasi duplikat
const fetchAllCodes = async () => {
    try {
        const response = await apiClient.get('/golongan-assets', {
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
    if (id) loadAsset();
    fetchAllCodes();
});
</script>
