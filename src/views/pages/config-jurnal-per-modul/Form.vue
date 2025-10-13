<script setup>
import apiClient from '@/axios';
import Button from 'primevue/button';
import Checkbox from 'primevue/checkbox';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import InputText from 'primevue/inputtext';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as yup from 'yup';

const form = ref({
    nama: '',
    kode: '',
    url: '',
    details: [] // Disesuaikan dengan struktur backend
});

// Available condition handlers
const conditionHandlers = ref([]);

// Tipe options untuk dropdown
const tipeOptions = ref([
    { label: 'Debit', value: 'debit' },
    { label: 'Kredit', value: 'kredit' }
]);

// Daftar kode untuk validasi duplikat
const existingCodes = ref([]);

// COA Modal states
const showCoaModal = ref(false);
const coaSearch = ref('');
const coaList = ref([]);
const coaTotal = ref(0);
const coaLoading = ref(false);
const coaPage = ref(0);
const selectedCoa = ref(null);
const currentConfigIndex = ref(-1);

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
   CONFIG COA FUNCTIONS
=========================*/

const addConfigCoa = () => {
    const newConfig = {
        account_id: null,
        nama_coa: '',
        tipe: '',
        is_conditional: false,
        condition_handler: null,
        condition_config: {} // Always an empty object, never an array
    };
    form.value.details.push(newConfig);
    console.log('Added new config:', newConfig);
};

const removeConfigCoa = (index) => {
    form.value.details.splice(index, 1);
};

/* =======================
   COA MODAL LOGIC
=========================*/

const onRowsPerPageChange = () => {
    coaPage.value = 0; // Reset to first page
};

// All COA data
const allCoaList = ref([]);

// Computed property for filtered and sorted data
const filteredAndSortedCoa = computed(() => {
    let result = [...allCoaList.value];

    // Apply search filter
    if (coaSearch.value) {
        const searchLower = coaSearch.value.toLowerCase();
        result = result.filter((coa) => coa.code.toLowerCase().includes(searchLower) || coa.name.toLowerCase().includes(searchLower));
    }

    // Apply sorting
    if (sortField.value) {
        result.sort((a, b) => {
            let aVal = a[sortField.value];
            let bVal = b[sortField.value];

            // Natural sort for code field
            if (sortField.value === 'code') {
                return sortOrder.value === 1 ? aVal.localeCompare(bVal, undefined, { numeric: true }) : bVal.localeCompare(aVal, undefined, { numeric: true });
            }

            // Regular sort for other fields
            return sortOrder.value === 1 ? (aVal > bVal ? 1 : -1) : aVal < bVal ? 1 : -1;
        });
    }

    return result;
});

// Computed property for total records
const totalRecords = computed(() => filteredAndSortedCoa.value.length);

// Computed property for pagination state
const paginationState = computed(() => {
    const first = coaPage.value * rowsPerPage.value;
    return {
        first,
        rows: rowsPerPage.value,
        page: coaPage.value,
        pageCount: Math.ceil(totalRecords.value / rowsPerPage.value)
    };
});

const fetchCoaList = async () => {
    coaLoading.value = true;
    try {
        const response = await apiClient.get('/config-jurnal-moduls/accounts/list');
        allCoaList.value = response.data.data || [];
        selectedCoa.value = null;
    } catch (e) {
        console.error('Error fetching COA list:', e);
        allCoaList.value = [];
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar COA',
            life: 3000
        });
    } finally {
        coaLoading.value = false;
    }
};

const onCoaPage = (event) => {
    coaPage.value = event.page;
    rowsPerPage.value = event.rows;
    console.log('Page changed:', {
        page: event.page,
        rows: event.rows,
        first: event.first,
        totalRecords: totalRecords.value
    });
};

const onSort = (event) => {
    sortField.value = event.sortField;
    sortOrder.value = event.sortOrder;
    coaPage.value = 0; // Reset to first page when sorting
};

const onRowSelect = (event) => {
    selectedCoa.value = event.data;
};

const getRowClass = (data) => {
    return selectedCoa.value && selectedCoa.value.id === data.id ? 'p-highlight' : '';
};

const openCoaModal = (index) => {
    currentConfigIndex.value = index;
    selectedCoa.value = null;
    showCoaModal.value = true;
    fetchCoaList();
};

const closeCoaModal = () => {
    showCoaModal.value = false;
    selectedCoa.value = null;
    currentConfigIndex.value = -1;
};

const confirmCoa = () => {
    if (selectedCoa.value && currentConfigIndex.value >= 0) {
        form.value.details[currentConfigIndex.value].account_id = selectedCoa.value.id;
        form.value.details[currentConfigIndex.value].nama_coa = selectedCoa.value.name; // Menggunakan name dari response
        showCoaModal.value = false;
        selectedCoa.value = null;
        currentConfigIndex.value = -1;
    }
};

// Watch untuk search
watch(coaSearch, () => {
    coaPage.value = 0; // Reset ke halaman pertama saat search
});

/* =======================
   VALIDATION
=========================*/

const getSchema = () => {
    const configSchema = yup.object({
        account_id: yup.mixed().when('is_conditional', {
            is: true,
            then: (schema) => schema.nullable(),
            otherwise: (schema) => schema.required('COA harus dipilih')
        }),
        nama_coa: yup.string().when('is_conditional', {
            is: true,
            then: (schema) => schema.nullable(),
            otherwise: (schema) => schema.required('Nama COA harus diisi')
        }),
        tipe: yup.string().oneOf(['debit', 'kredit'], 'Tipe harus debit atau kredit').required('Tipe harus dipilih'),
        is_conditional: yup.boolean().default(false),
        condition_handler: yup
            .string()
            .nullable()
            .transform((value) => (value === '' ? null : value))
            .when('is_conditional', {
                is: true,
                then: (schema) => schema.required('Condition handler harus dipilih jika Is Conditional diaktifkan'),
                otherwise: (schema) => schema.nullable()
            }),
        condition_config: yup
            .mixed()
            .transform((value) => {
                // Convert array or null to empty object
                return Array.isArray(value) || value == null ? {} : value;
            })
            .default({})
    });

    return yup.object({
        nama: yup.string().required('Nama harus diisi'),
        kode: yup.string().required('Kode harus diisi'),
        url: yup.string().required('URL harus diisi'),
        condition_handler: yup
            .string()
            .nullable()
            .transform((value) => (value === '' ? null : value)),
        condition_config: yup
            .mixed()
            .transform((value) => {
                // Convert array or null to empty object
                return Array.isArray(value) || value == null ? {} : value;
            })
            .default({}),
        details: yup.array().of(configSchema).min(1, 'Minimal harus ada 1 konfigurasi COA')
    });
};

const validateForm = async () => {
    try {
        const schema = getSchema();

        // Log form data before validation
        console.log('Form data before validation:', JSON.stringify(form.value, null, 2));

        // Validate the form
        const validationResult = await schema.validate(form.value, {
            abortEarly: false,
            strict: false,
            stripUnknown: true
        });

        formErrors.value = {};
        console.log('Validation passed:', JSON.stringify(validationResult, null, 2));

        // Validasi kode duplikat
        if (id) {
            // Edit mode
            if (form.value.kode.trim() !== originalCode.value && existingCodes.value.includes(form.value.kode.trim())) {
                formErrors.value.kode = 'Kode sudah digunakan, silakan pilih kode lain.';
                errorMessage.value = 'Kode sudah digunakan, silakan pilih kode lain.';
                return false;
            }
        } else {
            // Create mode
            if (existingCodes.value.includes(form.value.kode.trim())) {
                formErrors.value.kode = 'Kode sudah digunakan, silakan pilih kode lain.';
                errorMessage.value = 'Kode sudah digunakan, silakan pilih kode lain.';
                return false;
            }
        }

        // Log final validation state
        console.log('Validation successful, no errors found');
        errorMessage.value = '';
        return true;
    } catch (err) {
        console.error('Validation error details:', err);

        const errors = {};
        const errorDetails = [];

        err.inner.forEach((error) => {
            errors[error.path] = error.message;
            errorDetails.push(`${error.path}: ${error.message}`);
        });

        formErrors.value = errors;
        console.log('Validation errors:', errorDetails);

        errorMessage.value = 'Ada beberapa field yang belum valid:\n' + errorDetails.join('\n');
        return false;
    }
};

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
            processing.value = false;
            return;
        }

        const payload = {
            nama: form.value.nama,
            kode: form.value.kode,
            url: form.value.url,
            details: form.value.details.map((detail) => ({
                account_id: detail.account_id,
                nama_coa: detail.nama_coa,
                tipe: detail.tipe,
                is_conditional: detail.is_conditional,
                condition_handler: detail.is_conditional ? detail.condition_handler : null,
                condition_config: detail.is_conditional ? detail.condition_config || {} : {}
            }))
        };

        console.log('Payload being sent:', payload);

        let response;
        if (id) {
            response = await apiClient.put(`/config-jurnal-moduls/${id}`, payload);
        } else {
            response = await apiClient.post('/config-jurnal-moduls', payload);
        }

        console.log('Response received:', response);

        toast.add({
            severity: 'success',
            summary: 'Sukses!',
            detail: `Config jurnal berhasil ${id ? 'diperbarui' : 'disimpan'}!`,
            life: 3000
        });

        router.push({ name: 'config-jurnal-per-modul_list' });
    } catch (error) {
        console.error('Error saat submit:', error);
        console.log('Error details:', error.response?.data);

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

const loadConfigJurnal = async () => {
    try {
        const response = await apiClient.get(`/config-jurnal-moduls/${id}`);
        if (response.status === 200) {
            const data = response.data;

            // Set form values
            form.value = {
                nama: data.nama || '',
                kode: data.kode || '',
                url: data.url || '',
                details: (data.details || []).map((detail) => ({
                    account_id: detail.account_id,
                    nama_coa: detail.nama_coa || '',
                    tipe: detail.tipe || '',
                    is_conditional: detail.is_conditional || false,
                    condition_handler: detail.condition_handler || null,
                    condition_config: Array.isArray(detail.condition_config) || !detail.condition_config ? {} : detail.condition_config
                }))
            };

            // Store original code for edit validation
            originalCode.value = data.kode || '';

            console.log('Loaded config jurnal:', form.value);
            formErrors.value = {}; // Clear any existing errors
            errorMessage.value = ''; // Clear any error message
        }
    } catch (error) {
        console.error('Error loading config jurnal:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat data config jurnal',
            life: 3000
        });
        router.push({ name: 'config-jurnal-per-modul_list' });
    }
};

// Ambil semua kode untuk validasi duplikat
const fetchAllCodes = async () => {
    try {
        const response = await apiClient.get('/config-jurnal-moduls', {
            params: {
                rows: 1000,
                active: 1
            }
        });
        existingCodes.value = (response.data.data || []).map((item) => item.kode);
    } catch (e) {
        existingCodes.value = [];
    }
};

const fetchConditionHandlers = async () => {
    try {
        const response = await apiClient.get('/journal-conditions/handlers');
        if (response.data.status === 'success') {
            conditionHandlers.value = response.data.data.map((handler) => ({
                label: handler.name,
                value: handler.identifier,
                description: handler.description
            }));
        }
    } catch (error) {
        console.error('Error fetching condition handlers:', error);
        toast.add({
            severity: 'error',
            summary: 'Error!',
            detail: 'Gagal memuat daftar condition handlers',
            life: 3000
        });
    }
};

const originalCode = ref('');

onMounted(() => {
    if (id) loadConfigJurnal();
    fetchAllCodes();
    fetchConditionHandlers();
});
</script>
<template>
    <div class="flex">
        <div class="card flex flex-col gap-4 w-full">
            <!-- Header -->
            <header>
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Create' }} Config Jurnal Per Modul</div>
            </header>

            <!-- Error Global -->
            <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 my-5 rounded relative" role="alert">
                <strong class="font-bold">Error!</strong>
                <span class="block">{{ errorMessage }}</span>
            </div>

            <!-- Form -->
            <div class="flex flex-col gap-6 mb-5">
                <!-- Row 1: Nama and Kode -->
                <div class="flex gap-6">
                    <!-- Nama -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="nama" class="required">Nama</label>
                        <InputText id="nama" v-model="form.nama" placeholder="Nama Modul" />
                        <p v-if="formErrors.nama" class="text-red-500 text-sm">{{ formErrors.nama }}</p>
                    </div>

                    <!-- Kode -->
                    <div class="flex flex-col gap-2 w-1/2">
                        <label for="kode" class="required">Kode</label>
                        <InputText id="kode" v-model="form.kode" placeholder="Kode Modul" />
                        <p v-if="formErrors.kode" class="text-red-500 text-sm">{{ formErrors.kode }}</p>
                    </div>
                </div>

                <!-- Row 2: URL -->
                <div class="flex gap-6">
                    <!-- URL -->
                    <div class="flex flex-col gap-2 w-full">
                        <label for="url" class="required">URL</label>
                        <InputText id="url" v-model="form.url" placeholder="Url" />
                        <p v-if="formErrors.url" class="text-red-500 text-sm">{{ formErrors.url }}</p>
                    </div>
                </div>

                <!-- Config COA Section -->
                <div class="flex flex-col gap-4">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold">Config COA</h3>
                        <Button icon="pi pi-plus" label="Tambah Config" @click="addConfigCoa" class="bg-orange-500 hover:bg-orange-600 text-white" />
                    </div>

                    <!-- Config COA Table -->
                    <div v-if="form.details.length > 0" class="border border-gray-200 rounded-lg overflow-hidden">
                        <div class="grid grid-cols-12 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-700">
                            <div class="col-span-4 px-4 py-3">COA <span class="text-red-500">*</span></div>
                            <div class="col-span-3 px-4 py-3">Tipe <span class="text-red-500">*</span></div>
                            <div class="col-span-3 px-4 py-3">Flag</div>
                            <div class="col-span-2 px-4 py-3">Aksi</div>
                        </div>

                        <div v-for="(detail, index) in form.details" :key="index" class="grid grid-cols-12 border-b border-gray-200 last:border-b-0">
                            <!-- COA -->
                            <div class="col-span-4 px-4 py-3">
                                <div class="flex gap-2">
                                    <InputText v-model="detail.nama_coa" placeholder="Nama COA" readonly class="flex-1" :class="{ 'p-invalid': formErrors[`details.${index}.account_id`] }" />
                                    <Button icon="pi pi-search" @click="openCoaModal(index)" size="small" class="bg-orange-500 hover:bg-orange-600 text-white" />
                                </div>
                                <p v-if="formErrors[`details.${index}.account_id`]" class="text-red-500 text-xs mt-1">
                                    {{ formErrors[`details.${index}.account_id`] }}
                                </p>
                            </div>

                            <!-- Tipe -->
                            <div class="col-span-3 px-4 py-3">
                                <Dropdown v-model="detail.tipe" :options="tipeOptions" optionLabel="label" optionValue="value" placeholder="Pilih Tipe" class="w-full" :class="{ 'p-invalid': formErrors[`details.${index}.tipe`] }" />
                                <p v-if="formErrors[`details.${index}.tipe`]" class="text-red-500 text-xs mt-1">
                                    {{ formErrors[`details.${index}.tipe`] }}
                                </p>
                            </div>

                            <!-- Flag & Condition -->
                            <div class="col-span-3 px-4 py-3">
                                <div class="flex flex-col gap-2">
                                    <div class="flex items-center">
                                        <Checkbox v-model="detail.is_conditional" :binary="true" :inputId="`conditional_${index}`" />
                                        <label :for="`conditional_${index}`" class="ml-2 text-sm">Is Conditional</label>
                                    </div>

                                    <!-- Condition Handler Dropdown - only shows when is_conditional is true -->
                                    <div v-if="detail.is_conditional" class="mt-2">
                                        <Dropdown
                                            v-model="detail.condition_handler"
                                            :options="conditionHandlers"
                                            optionLabel="label"
                                            optionValue="value"
                                            placeholder="Pilih Condition Handler"
                                            class="w-full"
                                            :class="{ 'p-invalid': formErrors[`details.${index}.condition_handler`] }"
                                        >
                                            <template #option="slotProps">
                                                <div class="flex flex-col">
                                                    <div>{{ slotProps.option.label }}</div>
                                                    <small class="text-gray-500">{{ slotProps.option.description }}</small>
                                                </div>
                                            </template>
                                        </Dropdown>
                                        <p v-if="formErrors[`details.${index}.condition_handler`]" class="text-red-500 text-xs mt-1">
                                            {{ formErrors[`details.${index}.condition_handler`] }}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <!-- Aksi -->
                            <div class="col-span-2 px-4 py-3">
                                <Button icon="pi pi-trash" @click="removeConfigCoa(index)" class="bg-green-500 hover:bg-green-600 !rounded-full !w-10 !h-10 !p-0 flex items-center justify-center text-lg" />
                            </div>
                        </div>
                    </div>

                    <!-- Empty State -->
                    <div v-else class="text-center py-8 text-gray-500">
                        <i class="pi pi-info-circle text-2xl mb-2"></i>
                        <p>Belum ada konfigurasi COA. Klik "Tambah Config" untuk menambahkan.</p>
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
                        :value="filteredAndSortedCoa"
                        :paginator="true"
                        :rows="rowsPerPage"
                        :loading="coaLoading"
                        @page="onCoaPage"
                        :lazy="false"
                        :first="paginationState.first"
                        :totalRecords="totalRecords"
                        selectionMode="single"
                        v-model:selection="selectedCoa"
                        :rowClass="getRowClass"
                        @rowSelect="onRowSelect"
                        :sortField="sortField"
                        :sortOrder="sortOrder"
                        @sort="onSort"
                        :paginator-template="'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport'"
                        :current-page-report-template="`Showing ${paginationState.first + 1} to ${Math.min(paginationState.first + paginationState.rows, totalRecords)} of ${totalRecords} entries`"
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
                <Button type="button" icon="pi pi-times" label="Batal" severity="secondary" @click="router.push({ name: 'config-jurnal-per-modul_list' })" />
                <Button type="button" icon="pi pi-check" :label="processing ? 'Mohon Tunggu...' : 'Simpan'" @click="handleSubmit" :disabled="processing" class="bg-orange-500 hover:bg-orange-600 text-white" />
            </footer>
        </div>
    </div>
</template>

<style scoped>
.card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    padding: 2rem;
}

.required::after {
    content: ' *';
    color: #ef4444;
}

/* Custom styling for orange buttons */
:deep(.p-button.bg-orange-500) {
    background-color: #22c55e !important;
    border-color: #22c55e !important;
}

:deep(.p-button.bg-orange-500:hover) {
    background-color: #1fa750 !important;
    border-color: #1fa750 !important;
}

/* Grid responsive adjustments */
@media (max-width: 768px) {
    .grid.grid-cols-12 {
        grid-template-columns: 1fr;
    }

    .col-span-4,
    .col-span-3,
    .col-span-2 {
        grid-column: span 1;
        border-bottom: 1px solid #e5e7eb;
        padding-bottom: 0.5rem;
        margin-bottom: 0.5rem;
    }

    .col-span-4:last-child,
    .col-span-3:last-child,
    .col-span-2:last-child {
        border-bottom: none;
        margin-bottom: 0;
    }
}
</style>
