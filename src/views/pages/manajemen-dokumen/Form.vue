<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ isEdit ? 'Edit' : 'Tambah' }} Dokumen</div>
            </header>
            <div v-if="loading" class="flex justify-center items-center py-8">
                <i class="pi pi-spinner pi-spin text-2xl text-blue-600"></i>
                <div class="ml-2 text-gray-600">Memuat data...</div>
            </div>

            <div v-else class="space-y-4">
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="flex flex-col gap-1 mb-2">
                            <label for="noDokumen" class="font-medium">No Dokumen <span class="text-red-500">*</span></label>
                            <InputText id="noDokumen" v-model="dokumen.noDokumen" required :class="{ 'p-invalid': submitted && !dokumen.noDokumen }" />
                            <small class="p-error" v-if="submitted && !dokumen.noDokumen">No Dokumen harus diisi.</small>
                        </div>
                        <div class="flex flex-col gap-1 mb-2">
                            <label for="jenisArsip" class="font-medium">Jenis Arsip <span class="text-red-500">*</span></label>
                            <div class="flex gap-2">
                                <InputText id="jenisArsip" v-model="dokumen.jenisArsipName" required readonly :class="['flex-1', { 'p-invalid': submitted && !dokumen.jenisArsipId }]" placeholder="Pilih Jenis Arsip" />
                                <Button icon="pi pi-search" @click="openJenisArsipModal" class="min-w-[30px]" />
                            </div>
                            <small class="p-error" v-if="submitted && !dokumen.jenisArsipId">Jenis Arsip harus diisi.</small>
                        </div>
                        <div class="flex flex-col gap-1 mb-2 md:col-span-2">
                            <label for="keterangan" class="font-medium">Keterangan</label>
                            <Textarea id="keterangan" v-model="dokumen.keterangan" rows="3" placeholder="Masukkan keterangan dokumen (opsional)" />
                        </div>
                    </div>
                </div>

                <!-- Modal Jenis Arsip -->
                <Dialog v-model:visible="showJenisArsipModal" :style="{ width: '800px' }" header="Daftar Jenis Arsip" :modal="true">
                    <div>
                        <div class="flex justify-between items-center mb-4">
                            <div class="flex items-center gap-2">
                                <span>Show</span>
                                <Dropdown v-model="rows" :options="[5, 10, 25, 50]" class="w-16" @change="fetchJenisArsipList(0, jenisArsipSearch)" />
                                <span>entries</span>
                            </div>
                            <div>
                                <InputText v-model="jenisArsipSearch" placeholder="Search..." class="w-60" />
                            </div>
                        </div>

                        <DataTable
                            :value="jenisArsipList"
                            :paginator="true"
                            :rows="rows"
                            :totalRecords="jenisArsipTotal"
                            :loading="jenisArsipLoading"
                            dataKey="id"
                            :lazy="true"
                            selectionMode="single"
                            v-model:selection="selectedJenisArsip"
                            :rowClass="getJenisArsipRowClass"
                            @rowSelect="onJenisArsipRowSelect"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink "
                            @page="onJenisArsipPage"
                            :sortField="sortField"
                            :sortOrder="sortOrder"
                            @sort="onSort"
                        >
                            <template #empty>
                                <div class="text-center py-4">
                                    <p>Tidak ada data jenis arsip.</p>
                                </div>
                            </template>

                            <Column header="No." style="width: 80px">
                                <template #body="{ index }">
                                    {{ index + 1 }}
                                </template>
                            </Column>

                            <Column field="nama" header="Nama" :sortable="true">
                                <template #body="slotProps">
                                    {{ slotProps.data.nama }}
                                </template>
                            </Column>
                        </DataTable>

                        <div class="flex justify-end gap-2 mt-4">
                            <Button label="Tutup" @click="closeJenisArsipModal" severity="secondary" />
                            <Button label="Pilih Data" @click="confirmJenisArsip" :disabled="!selectedJenisArsip" />
                        </div>
                    </div>
                </Dialog>

                <!-- File Upload Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex flex-col gap-2">
                        <label for="fileDokumen" class="font-medium mb-1">File Dokumen <span class="text-red-500">*</span></label>
                        <FileUpload
                            mode="basic"
                            :auto="true"
                            accept="application/pdf,image/png,image/jpeg,image/jpg"
                            :maxFileSize="15728640"
                            @select="onFileSelect"
                            :class="['w-full', { 'p-invalid': submitted && !dokumen.fileDokumen && !isEdit }]"
                            chooseLabel="Pilih File"
                            class="mb-2"
                        />
                        <div v-if="dokumen.fileName" class="text-center text-lg font-medium mt-2">{{ dokumen.fileName }}</div>
                        <small class="block text-gray-500 mt-1">Format: PDF, PNG, JPG, JPEG. Maksimal 15MB</small>
                        <small class="p-error" v-if="submitted && !dokumen.fileDokumen && !isEdit">File Dokumen harus diupload.</small>

                        <!-- Preview Card -->
                        <div v-if="previewType && previewUrl" class="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl mt-4 p-4">
                            <div class="flex justify-between items-center mb-2">
                                <div class="font-medium p-1">Preview:</div>
                            </div>
                            <div v-if="previewType === 'pdf'">
                                <object :data="previewUrl" type="application/pdf" width="100%" height="400" class="border rounded">
                                    <div class="text-center p-8">
                                        <i class="pi pi-file-pdf text-4xl text-red-600 mb-3"></i>
                                        <p class="mb-3">PDF tidak dapat ditampilkan di browser ini</p>
                                        <Button label="Download untuk Lihat" icon="pi pi-download" @click="downloadFile" class="p-button-outlined" />
                                    </div>
                                </object>
                            </div>
                            <div v-else-if="previewType === 'image'" class="flex flex-col items-center justify-center">
                                <img :src="previewUrl" alt="Preview" class="rounded-lg border mb-2" style="max-width: 400px; max-height: 350px; object-fit: contain; display: block" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sticky Form Actions -->
                <div class="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-3 -mx-3 -mb-3 flex gap-2 justify-end">
                    <Button type="button" label="Batal" class="p-button-secondary" icon="pi pi-times" @click="goBack" :disabled="loading" />
                    <Button type="submit" :label="isEdit ? 'Update' : 'Simpan'" icon="pi pi-check" class="p-button-success" :loading="loading" @click="saveDokumen" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import JenisArsipService from '@/service/JenisArsipService';
import ManajemenDokumenService from '@/service/ManajemenDokumenService';
import Dropdown from 'primevue/dropdown';
import Textarea from 'primevue/textarea';
import { useToast } from 'primevue/usetoast';
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

export default {
    setup() {
        const route = useRoute();
        const router = useRouter();
        const toast = useToast();
        const dokumenService = new ManajemenDokumenService();

        const dokumen = ref({
            noDokumen: '',
            jenisArsipId: null,
            jenisArsipName: '',
            keterangan: '',
            fileDokumen: null,
            fileName: '',
            fileUrl: null
        });

        const jenisArsipService = new JenisArsipService();
        const showJenisArsipModal = ref(false);
        const jenisArsipSearch = ref('');
        const jenisArsipList = ref([]);
        const jenisArsipTotal = ref(0);
        const jenisArsipLoading = ref(false);
        const jenisArsipPage = ref(0);
        const selectedJenisArsip = ref(null);
        const rows = ref(5);

        const sortField = ref('nama');
        const sortOrder = ref(1);

        const fetchJenisArsipList = async (page = 0, search = '') => {
            jenisArsipLoading.value = true;
            try {
                const response = await jenisArsipService.getJenisArsips({
                    page: page + 1,
                    rows: rows.value,
                    search: search || '',
                    sortBy: sortField.value,
                    sortDesc: sortOrder.value === -1,
                    filter: {
                        status: 'active'
                    }
                });

                const activeItems = response.data.filter((item) => item.status === 'active');
                jenisArsipList.value = activeItems;
                jenisArsipTotal.value = activeItems.length;
            } catch (e) {
                console.error('Error fetching jenis arsip:', e);
                jenisArsipList.value = [];
                jenisArsipTotal.value = 0;
            } finally {
                jenisArsipLoading.value = false;
            }
        };

        const onJenisArsipPage = (event) => {
            jenisArsipPage.value = event.page;
            fetchJenisArsipList(jenisArsipPage.value, jenisArsipSearch.value);
        };

        const onSort = (event) => {
            sortField.value = event.sortField;
            sortOrder.value = event.sortOrder;
            fetchJenisArsipList(jenisArsipPage.value, jenisArsipSearch.value);
        };

        const onJenisArsipRowSelect = (event) => {
            selectedJenisArsip.value = event.data;
        };

        const getJenisArsipRowClass = (data) => {
            return selectedJenisArsip.value && selectedJenisArsip.value.id === data.id ? 'p-highlight' : '';
        };

        const openJenisArsipModal = () => {
            selectedJenisArsip.value = null;
            showJenisArsipModal.value = true;
            fetchJenisArsipList();
        };

        const closeJenisArsipModal = () => {
            showJenisArsipModal.value = false;
            selectedJenisArsip.value = null;
        };

        const confirmJenisArsip = () => {
            if (selectedJenisArsip.value) {
                dokumen.value.jenisArsipId = selectedJenisArsip.value.id;
                dokumen.value.jenisArsipName = selectedJenisArsip.value.nama;
                showJenisArsipModal.value = false;
                selectedJenisArsip.value = null;
            }
        };

        watch(jenisArsipSearch, (val) => {
            jenisArsipPage.value = 0;
            fetchJenisArsipList(jenisArsipPage.value, val);
        });

        const loading = ref(false);
        const submitted = ref(false);
        const isEdit = ref(false);
        const previewUrl = ref(null);
        const previewType = ref(null);

        const loadDokumen = async (id) => {
            try {
                loading.value = true;
                const data = await dokumenService.getDokumenById(id);

                dokumen.value = {
                    noDokumen: data.no_dokumen,
                    jenisArsipId: data.jenis_arsip_id,
                    jenisArsipName: data.jenis_arsip?.nama || '',
                    keterangan: data.keterangan || '',
                    fileDokumen: null,
                    fileName: data.file_dokumen ? data.file_dokumen.split('/').pop() : '',
                    fileUrl: data.file_dokumen
                };

                if (data.file_dokumen) {
                    try {
                        const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;
                        const fullUrl = `${baseUrl.replace('/api', '')}/storage/${data.file_dokumen}`;
                        previewUrl.value = fullUrl;

                        const fileExt = data.file_dokumen.toLowerCase();
                        if (fileExt.endsWith('.pdf')) {
                            previewType.value = 'pdf';
                        } else if (fileExt.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
                            previewType.value = 'image';
                        }
                    } catch (err) {
                        console.error('Error loading preview:', err);
                    }
                }
            } catch (error) {
                console.error('Error loading dokumen:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Gagal memuat data dokumen',
                    life: 3000
                });
            } finally {
                loading.value = false;
            }
        };

        const onFileSelect = async (event) => {
            if (event.files && event.files[0]) {
                const file = event.files[0];
                dokumen.value.fileDokumen = file;
                dokumen.value.fileName = file.name;

                if (previewUrl.value) {
                    URL.revokeObjectURL(previewUrl.value);
                }

                if (file.type === 'application/pdf') {
                    previewType.value = 'pdf';
                    previewUrl.value = URL.createObjectURL(file);
                } else if (file.type.startsWith('image/')) {
                    previewUrl.value = URL.createObjectURL(file);
                    previewType.value = 'image';
                } else {
                    previewUrl.value = null;
                    previewType.value = null;
                }
            }
        };

        const downloadFile = () => {
            if (previewUrl.value) {
                const a = document.createElement('a');
                a.href = previewUrl.value;
                a.download = dokumen.value.fileName || 'document.pdf';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }
        };

        const saveDokumen = async () => {
            submitted.value = true;

            let hasError = false;

            if (!dokumen.value.noDokumen) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No Dokumen harus diisi',
                    life: 3000
                });
                hasError = true;
            }

            if (!dokumen.value.jenisArsipId) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Jenis Arsip harus dipilih',
                    life: 3000
                });
                hasError = true;
            }

            if (!isEdit.value && !dokumen.value.fileDokumen) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'File Dokumen harus diupload',
                    life: 3000
                });
                hasError = true;
            }

            if (hasError) {
                return;
            }

            try {
                loading.value = true;

                const formData = new FormData();
                formData.append('no_dokumen', dokumen.value.noDokumen);
                formData.append('jenis_arsip_id', dokumen.value.jenisArsipId);
                if (dokumen.value.keterangan) {
                    formData.append('keterangan', dokumen.value.keterangan);
                }

                if (dokumen.value.fileDokumen) {
                    formData.append('file_dokumen', dokumen.value.fileDokumen);
                }

                if (isEdit.value) {
                    formData.append('_method', 'PUT');
                    await dokumenService.updateDokumen(route.params.id, formData);
                    toast.add({
                        severity: 'success',
                        summary: 'Berhasil',
                        detail: 'Dokumen berhasil diperbarui',
                        life: 3000
                    });
                } else {
                    await dokumenService.createDokumen(formData);
                    toast.add({
                        severity: 'success',
                        summary: 'Berhasil',
                        detail: 'Dokumen berhasil ditambahkan',
                        life: 3000
                    });
                }
                goBack();
            } catch (error) {
                console.error('Error saving dokumen:', error);
                let errorMessage = `Gagal ${isEdit.value ? 'memperbarui' : 'menambahkan'} dokumen`;
                if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                } else if (error.response?.data?.errors) {
                    errorMessage = Object.values(error.response.data.errors).flat().join(', ');
                }
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: errorMessage,
                    life: 5000
                });
            } finally {
                loading.value = false;
            }
        };

        const goBack = () => {
            router.push('/manajemen-dokumen');
        };

        onMounted(() => {
            if (route.params.id) {
                isEdit.value = true;
                loadDokumen(route.params.id);
            }
        });

        onBeforeUnmount(() => {
            if (previewUrl.value) {
                URL.revokeObjectURL(previewUrl.value);
            }
        });

        return {
            dokumen,
            loading,
            submitted,
            isEdit,
            onFileSelect,
            saveDokumen,
            goBack,
            previewUrl,
            previewType,
            showJenisArsipModal,
            jenisArsipSearch,
            jenisArsipList,
            jenisArsipTotal,
            jenisArsipLoading,
            selectedJenisArsip,
            openJenisArsipModal,
            closeJenisArsipModal,
            confirmJenisArsip,
            onJenisArsipPage,
            getJenisArsipRowClass,
            onJenisArsipRowSelect,
            rows,
            downloadFile
        };
    }
};
</script>
