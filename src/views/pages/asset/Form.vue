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

                <!-- Row 4: Upload Foto -->
                <div class="flex flex-col gap-2">
                    <label for="photos" class="font-medium">Foto Asset (Maksimal 10 foto, masing-masing max 1MB)</label>

                    <!-- Hidden file input -->
                    <input ref="fileInput" type="file" multiple accept="image/jpeg,image/jpg,image/png" @change="onPhotoSelect" class="hidden" />

                    <!-- Custom upload button -->
                    <Button label="Pilih Foto" icon="pi pi-upload" @click="$refs.fileInput.click()" outlined :disabled="existingPhotos.length + newPhotos.length >= 10" />

                    <small class="text-gray-500">
                        Format: JPG, JPEG, PNG. Maksimal 1MB per foto.
                        <span class="font-semibold"> ({{ existingPhotos.length + newPhotos.length }}/10 foto) </span>
                    </small>
                    <p v-if="formErrors.photos" class="text-red-500 text-sm">{{ formErrors.photos }}</p>
                </div>

                <!-- Preview Foto Existing (untuk edit) -->
                <div v-if="existingPhotos.length > 0" class="flex flex-col gap-2">
                    <label class="font-medium">Foto Saat Ini ({{ existingPhotos.length }}):</label>

                    <!-- Loading indicator -->
                    <div v-if="loadingPhotos" class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-gray-400"></i>
                        <p class="text-sm text-gray-500 mt-2">Memuat foto...</p>
                    </div>

                    <!-- Photo grid -->
                    <div v-else class="grid grid-cols-5 gap-3">
                        <div v-for="(photo, index) in existingPhotos" :key="'existing-' + index" class="relative group">
                            <!-- Image dengan v-show untuk handle loading -->
                            <img
                                v-show="photoUrls[`${id}-${index}`]"
                                :src="photoUrls[`${id}-${index}`]"
                                :alt="'Asset Photo ' + (index + 1)"
                                class="w-full h-32 object-cover rounded border border-gray-300"
                                @error="
                                    (e) =>
                                        (e.target.src =
                                            'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23ddd%22 width=%22100%22 height=%22100%22/%3E%3Ctext fill=%22%23999%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22%3ENo Image%3C/text%3E%3C/svg%3E')
                                "
                            />

                            <!-- Placeholder saat loading -->
                            <div v-show="!photoUrls[`${id}-${index}`]" class="w-full h-32 bg-gray-200 rounded border border-gray-300 flex items-center justify-center">
                                <i class="pi pi-spin pi-spinner text-gray-400"></i>
                            </div>

                            <!-- Delete button -->
                            <Button icon="pi pi-times" class="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity" severity="danger" rounded size="small" @click="deleteExistingPhoto(photo, index)" v-tooltip="'Hapus foto'" />
                        </div>
                    </div>
                </div>

                <!-- Preview Foto Baru -->
                <div v-if="newPhotoPreviews.length > 0" class="flex flex-col gap-2">
                    <label class="font-medium">Foto Baru yang Akan Diupload ({{ newPhotoPreviews.length }}):</label>
                    <div class="grid grid-cols-5 gap-3">
                        <div v-for="(preview, index) in newPhotoPreviews" :key="'new-' + index" class="relative group">
                            <img :src="preview" :alt="'New Photo ' + (index + 1)" class="w-full h-32 object-cover rounded border border-gray-300" />
                            <Button icon="pi pi-times" class="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity" severity="danger" rounded size="small" @click="removeNewPhoto(index)" v-tooltip="'Hapus foto'" />
                        </div>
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
    tanggal_perolehan: new Date(),
    umur_asset: null,
    nilai_perolehan: null
});

// Photo management
const newPhotos = ref([]);
const newPhotoPreviews = ref([]);
const existingPhotos = ref([]);
const deletedPhotos = ref([]);
const fileInput = ref(null);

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

const rowsPerPage = ref(5);
const rowsPerPageOptions = ref([5, 10, 25, 50]);

const sortField = ref('kode');
const sortOrder = ref(1);

const formErrors = ref({});
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');
const originalCode = ref('');
const photoUrls = ref({});
const loadingPhotos = ref(false);

// Photo handling functions - FIXED VERSION
const onPhotoSelect = (event) => {
    const files = Array.from(event.target.files);

    if (files.length === 0) return;

    const totalPhotos = existingPhotos.value.length + newPhotos.value.length + files.length;

    // Validasi total maksimal 10 foto
    if (totalPhotos > 10) {
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: `Maksimal 10 foto. Saat ini ada ${existingPhotos.value.length + newPhotos.value.length} foto, tidak bisa menambah ${files.length} foto lagi.`,
            life: 4000
        });
        // Reset file input
        event.target.value = '';
        return;
    }

    let hasError = false;

    files.forEach((file) => {
        // Check file size (max 1MB)
        if (file.size > 1048576) {
            toast.add({
                severity: 'error',
                summary: 'Error!',
                detail: `File ${file.name} terlalu besar. Maksimal 1MB per foto.`,
                life: 3000
            });
            hasError = true;
            return;
        }

        // Check file type
        if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
            toast.add({
                severity: 'error',
                summary: 'Error!',
                detail: `File ${file.name} bukan format gambar yang didukung.`,
                life: 3000
            });
            hasError = true;
            return;
        }

        newPhotos.value.push(file);

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            newPhotoPreviews.value.push(e.target.result);
        };
        reader.readAsDataURL(file);
    });

    event.target.value = '';

    if (!hasError && files.length > 0) {
        toast.add({
            severity: 'success',
            summary: 'Berhasil!',
            detail: `${files.length} foto berhasil ditambahkan`,
            life: 2000
        });
    }
};

const removeNewPhoto = (index) => {
    newPhotos.value.splice(index, 1);
    newPhotoPreviews.value.splice(index, 1);

    toast.add({
        severity: 'info',
        summary: 'Info',
        detail: 'Foto dihapus dari daftar upload',
        life: 2000
    });
};

const deleteExistingPhoto = (photoPath, index) => {
    deletedPhotos.value.push(photoPath);
    existingPhotos.value.splice(index, 1);
    toast.add({
        severity: 'info',
        summary: 'Info',
        detail: 'Foto akan dihapus saat menyimpan',
        life: 2000
    });
};

const getPhotoUrl = (photo, index) => {
    // Return dari cache jika sudah ada
    const cacheKey = `${id}-${index}`;
    if (photoUrls.value[cacheKey]) {
        return photoUrls.value[cacheKey];
    }
    return '';
};

const loadExistingPhotos = async () => {
    if (!id || existingPhotos.value.length === 0) return;

    loadingPhotos.value = true;

    try {
        // Load semua foto secara parallel
        const photoPromises = existingPhotos.value.map(async (photo, index) => {
            try {
                const response = await apiClient.get(`/assets/${id}/photo-url/${index}`);
                if (response.data.success) {
                    const cacheKey = `${id}-${index}`;
                    photoUrls.value[cacheKey] = response.data.data;
                }
            } catch (error) {
                console.error(`Error loading photo ${index}:`, error);
                // Fallback ke storage path
                const baseUrl = import.meta.env.VITE_API_URL || window.location.origin;
                const cleanBaseUrl = baseUrl.replace(/\/api\/?$/, '');
                const cacheKey = `${id}-${index}`;
                photoUrls.value[cacheKey] = `${cleanBaseUrl}/storage/${photo}`;
            }
        });

        await Promise.all(photoPromises);
    } catch (error) {
        console.error('Error loading photos:', error);
    } finally {
        loadingPhotos.value = false;
    }
};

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
    assetGroupPage.value = 0;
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
        assetGroupTotal.value = response.data.total;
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

watch(assetGroupSearch, (val) => {
    assetGroupPage.value = 0;
    fetchAssetGroupList(assetGroupPage.value, val);
});

const handleSubmit = async () => {
    if (processing.value) return;

    processing.value = true;
    errorMessage.value = '';

    try {
        const isValid = await validateForm();
        if (!isValid) {
            processing.value = false;
            return;
        }

        // Create FormData for file upload
        const formData = new FormData();
        formData.append('golongan_asset_id', form.value.golongan_asset_id);
        formData.append('kode_asset', form.value.kode_asset);
        formData.append('nama_asset', form.value.nama_asset);
        formData.append('tanggal_perolehan', form.value.tanggal_perolehan.toISOString().split('T')[0]);
        formData.append('umur_asset', form.value.umur_asset);
        formData.append('nilai_perolehan', form.value.nilai_perolehan);
        formData.append('is_active', true);

        // Append new photos
        newPhotos.value.forEach((photo, index) => {
            formData.append(`photos[${index}]`, photo);
        });

        // Append deleted photos (for edit mode)
        if (id && deletedPhotos.value.length > 0) {
            deletedPhotos.value.forEach((photo, index) => {
                formData.append(`deleted_photos[${index}]`, photo);
            });
        }

        let response;
        if (id) {
            // For PUT request with FormData, we need to use POST with _method
            formData.append('_method', 'PUT');
            response = await apiClient.post(`/assets/${id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
        } else {
            response = await apiClient.post('/assets', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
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

            // Load existing photos
            if (data.photos && Array.isArray(data.photos)) {
                existingPhotos.value = [...data.photos];
            }

            if (data.golongan_asset) {
                assetGroupName.value = `${data.golongan_asset.kode} - ${data.golongan_asset.nama_golongan}`;
            }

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

const fetchAllCodes = async () => {
    try {
        const response = await apiClient.get('/golongan-assets', {
            params: {
                rows: 1000,
                active: 1
            }
        });
        existingCodes.value = (response.data.data || []).map((item) => item.code);
    } catch (e) {
        existingCodes.value = [];
    }
};

onMounted(async () => {
    if (id) {
        await loadAsset();
        await new Promise((resolve) => setTimeout(resolve, 100));
        await loadExistingPhotos();
    }
    fetchAllCodes();
});
</script>

<style scoped>
.required::after {
    content: ' *';
    color: red;
}

/* Photo grid responsive */
@media (max-width: 768px) {
    .grid-cols-5 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 480px) {
    .grid-cols-5 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

.hidden {
    display: none;
}
</style>
