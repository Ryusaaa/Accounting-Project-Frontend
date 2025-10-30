<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ isEdit ? 'Edit' : 'Tambah' }} Kontrak</div>
            </header>
            <div v-if="loading" class="flex justify-center items-center py-8">
                <i class="pi pi-spinner pi-spin text-2xl text-blue-600"></i>
                <div class="ml-2 text-gray-600">Memuat data...</div>
            </div>

            <div v-else class="space-y-4">
                <!-- Info Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="flex flex-col gap-1 mb-2">
                            <label for="noKontrak" class="font-medium">No Kontrak <span class="text-red-500">*</span></label>
                            <InputText id="noKontrak" v-model="contract.noKontrak" required :class="{ 'p-invalid': submitted && !contract.noKontrak }" />
                            <small class="p-error" v-if="submitted && !contract.noKontrak">No Kontrak harus diisi.</small>
                        </div>
                        <div class="flex flex-col gap-1 mb-2">
                            <label for="jenisKontrak" class="font-medium">Jenis Kontrak <span class="text-red-500">*</span></label>
                            <div class="flex gap-2">
                                <InputText id="jenisKontrak" v-model="contract.jenisKontrakName" required readonly :class="['flex-1', { 'p-invalid': submitted && !contract.jenisKontrakId }]" placeholder="Pilih Jenis Kontrak" />
                                <Button icon="pi pi-search" @click="openJenisKontrakModal" class="min-w-[30px]" />
                            </div>
                            <small class="p-error" v-if="submitted && !contract.jenisKontrakId">Jenis Kontrak harus diisi.</small>
                        </div>
                        <div class="flex flex-col gap-1 mb-2">
                            <label for="tglAwalKontrak" class="font-medium">Tanggal Awal Kontrak <span class="text-red-500">*</span></label>
                            <Calendar id="tglAwalKontrak" v-model="contract.tglAwalKontrak" required dateFormat="dd/mm/yy" :showIcon="true" :class="{ 'p-invalid': submitted && !contract.tglAwalKontrak }" />
                            <small class="p-error" v-if="submitted && !contract.tglAwalKontrak">Tanggal Awal Kontrak harus diisi.</small>
                        </div>
                        <div class="flex flex-col gap-1 mb-2">
                            <label for="tglAkhirKontrak" class="font-medium">Tanggal Akhir Kontrak <span class="text-red-500">*</span></label>
                            <Calendar id="tglAkhirKontrak" v-model="contract.tglAkhirKontrak" required dateFormat="dd/mm/yy" :showIcon="true" :class="{ 'p-invalid': submitted && !contract.tglAkhirKontrak }" />
                            <small class="p-error" v-if="submitted && !contract.tglAkhirKontrak">Tanggal Akhir Kontrak harus diisi.</small>
                        </div>
                    </div>
                </div>

                <!-- Modal Jenis Kontrak -->
                <Dialog v-model:visible="showJenisKontrakModal" :style="{ width: '800px' }" header="Daftar Jenis Kontrak" :modal="true">
                    <div>
                        <div class="flex justify-between items-center mb-4">
                            <div class="flex items-center gap-2">
                                <span>Show</span>
                                <Dropdown v-model="rows" :options="[5, 10, 25, 50]" class="w-16" @change="fetchJenisKontrakList(0, jenisKontrakSearch)" />
                                <span>entries</span>
                            </div>
                            <div>
                                <InputText v-model="jenisKontrakSearch" placeholder="Search..." class="w-60" />
                            </div>
                        </div>

                        <DataTable
                            :value="jenisKontrakList"
                            :paginator="true"
                            :rows="rows"
                            :totalRecords="jenisKontrakTotal"
                            :loading="jenisKontrakLoading"
                            dataKey="id"
                            :lazy="true"
                            selectionMode="single"
                            v-model:selection="selectedJenisKontrak"
                            :rowClass="getJenisKontrakRowClass"
                            @rowSelect="onJenisKontrakRowSelect"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink "
                            @page="onJenisKontrakPage"
                            :sortField="sortField"
                            :sortOrder="sortOrder"
                            @sort="onSort"
                        >
                            <template #empty>
                                <div class="text-center py-4">
                                    <p>Tidak ada data jenis kontrak.</p>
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
                            <Button label="Tutup" @click="closeJenisKontrakModal" severity="secondary" />
                            <Button label="Pilih Data" @click="confirmJenisKontrak" :disabled="!selectedJenisKontrak" />
                        </div>
                    </div>
                </Dialog>

                <!-- File Upload Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex flex-col gap-2">
                        <label for="fileKontrak" class="font-medium mb-1">Bukti Kontrak <span class="text-red-500">*</span></label>
                        <FileUpload
                            mode="basic"
                            :auto="true"
                            accept="application/pdf,image/png,image/jpeg,image/jpg"
                            :maxFileSize="5000000"
                            @select="onFileSelect"
                            :class="['w-full', { 'p-invalid': submitted && !contract.fileKontrak && !isEdit }]"
                            chooseLabel="Pilih File"
                            class="mb-2"
                        />
                        <div v-if="contract.fileName" class="text-center text-lg font-medium mt-2">{{ contract.fileName }}</div>
                        <small class="block text-gray-500 mt-1">Format: PDF, PNG, JPG, JPEG. Maksimal 5MB</small>
                        <small class="p-error" v-if="submitted && !contract.fileKontrak && !isEdit">Bukti Kontrak harus diupload.</small>

                        <!-- Preview Card -->
                        <div v-if="previewType && previewUrl" class="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl mt-4 p-4">
                            <div class="flex justify-between items-center mb-2">
                                <div class="font-medium p-1">Preview:</div>
                            </div>
                            <div v-if="previewType === 'pdf'">
                                <object :data="previewUrl" type="application/pdf" width="100%" height="400" class="border rounded">
                                    <!-- Fallback jika object tidak support -->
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
                    <Button type="submit" :label="isEdit ? 'Update' : 'Simpan'" icon="pi pi-check" class="p-button-success" :loading="loading" @click="saveContract" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import JenisKontrakService from '@/service/JenisKontrakService';
import ManajemenKontrakService from '@/service/ManajemenKontrakService';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

export default {
    setup() {
        const route = useRoute();
        const router = useRouter();
        const toast = useToast();
        const kontrakService = new ManajemenKontrakService();

        const contract = ref({
            noKontrak: '',
            jenisKontrakId: null,
            jenisKontrakName: '',
            tglAwalKontrak: null,
            tglAkhirKontrak: null,
            fileKontrak: null,
            fileName: '',
            fileUrl: null
        });

        // Jenis Kontrak Modal
        const jenisKontrakService = new JenisKontrakService();
        const showJenisKontrakModal = ref(false);
        const jenisKontrakSearch = ref('');
        const jenisKontrakList = ref([]);
        const jenisKontrakTotal = ref(0);
        const jenisKontrakLoading = ref(false);
        const jenisKontrakPage = ref(0);
        const selectedJenisKontrak = ref(null);
        const rows = ref(5);

        // Sorting variables
        const sortField = ref('nama');
        const sortOrder = ref(1); // 1 for ascending, -1 for descending

        const fetchJenisKontrakList = async (page = 0, search = '') => {
            jenisKontrakLoading.value = true;
            try {
                const response = await jenisKontrakService.getJenisKontraks({
                    page: page + 1,
                    rows: rows.value,
                    search: search || '',
                    sortBy: sortField.value,
                    sortDesc: sortOrder.value === -1,
                    filter: {
                        status: 'active'
                    }
                });

                // Filter out inactive items
                const activeItems = response.data.filter((item) => item.status === 'active');
                jenisKontrakList.value = activeItems;
                jenisKontrakTotal.value = activeItems.length;
                console.log('Fetched data:', jenisKontrakList.value); // For debugging
            } catch (e) {
                console.error('Error fetching jenis kontrak:', e);
                jenisKontrakList.value = [];
                jenisKontrakTotal.value = 0;
            } finally {
                jenisKontrakLoading.value = false;
            }
        };

        const onJenisKontrakPage = (event) => {
            jenisKontrakPage.value = event.page;
            fetchJenisKontrakList(jenisKontrakPage.value, jenisKontrakSearch.value);
        };

        const onSort = (event) => {
            sortField.value = event.sortField;
            sortOrder.value = event.sortOrder;
            fetchJenisKontrakList(jenisKontrakPage.value, jenisKontrakSearch.value);
        };

        const onJenisKontrakRowSelect = (event) => {
            selectedJenisKontrak.value = event.data;
        };

        const getJenisKontrakRowClass = (data) => {
            return selectedJenisKontrak.value && selectedJenisKontrak.value.id === data.id ? 'p-highlight' : '';
        };

        const openJenisKontrakModal = () => {
            selectedJenisKontrak.value = null;
            showJenisKontrakModal.value = true;
            fetchJenisKontrakList();
        };

        const closeJenisKontrakModal = () => {
            showJenisKontrakModal.value = false;
            selectedJenisKontrak.value = null;
        };

        const confirmJenisKontrak = () => {
            if (selectedJenisKontrak.value) {
                contract.value.jenisKontrakId = selectedJenisKontrak.value.id;
                contract.value.jenisKontrakName = selectedJenisKontrak.value.nama;
                showJenisKontrakModal.value = false;
                selectedJenisKontrak.value = null;
            }
        };

        // Watch untuk search
        watch(jenisKontrakSearch, (val) => {
            jenisKontrakPage.value = 0; // Reset ke halaman pertama saat search
            fetchJenisKontrakList(jenisKontrakPage.value, val);
        });

        const loading = ref(false);
        const submitted = ref(false);
        const isEdit = ref(false);
        const previewUrl = ref(null);
        const previewType = ref(null);

        // PDF specific refs
        const pdfCanvas = ref(null);
        const pdfLoading = ref(false);
        const pdfError = ref(null);
        const currentPage = ref(1);
        const totalPages = ref(0);
        const pdfScale = ref(1);
        const pdfDoc = ref(null);

        const loadContract = async (id) => {
            try {
                loading.value = true;
                const data = await kontrakService.getKontrakById(id);

                console.log('Loaded contract data:', data); // Debug log

                contract.value = {
                    noKontrak: data.no_kontrak,
                    jenisKontrakId: data.jenis_kontrak_id,
                    jenisKontrakName: data.jenis_kontrak?.nama || '',
                    tglAwalKontrak: data.tgl_awal ? new Date(data.tgl_awal) : null,
                    tglAkhirKontrak: data.tgl_akhir ? new Date(data.tgl_akhir) : null,
                    fileKontrak: null, // File baru akan diisi jika user upload
                    fileName: data.file_kontrak ? data.file_kontrak.split('/').pop() : '',
                    fileUrl: data.file_kontrak
                };

                // Load preview if file exists
                if (data.file_kontrak) {
                    try {
                        const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;
                        const fullUrl = `${baseUrl.replace('/api', '')}/storage/${data.file_kontrak}`;
                        previewUrl.value = fullUrl;

                        const fileExt = data.file_kontrak.toLowerCase();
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
                console.error('Error loading contract:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Gagal memuat data kontrak',
                    life: 3000
                });
            } finally {
                loading.value = false;
            }
        };

        const loadPDFJS = () => {
            return new Promise((resolve, reject) => {
                if (window.pdfjsLib) {
                    resolve(window.pdfjsLib);
                    return;
                }

                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
                script.onload = () => {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                    resolve(window.pdfjsLib);
                };
                script.onerror = () => reject(new Error('Failed to load PDF.js'));
                document.head.appendChild(script);
            });
        };

        const renderPDFPage = async (pageNum = 1) => {
            if (!pdfDoc.value || !pdfCanvas.value) return;

            try {
                const page = await pdfDoc.value.getPage(pageNum);
                const viewport = page.getViewport({ scale: pdfScale.value });

                const canvas = pdfCanvas.value;
                const context = canvas.getContext('2d');

                canvas.height = viewport.height;
                canvas.width = viewport.width;

                const renderContext = {
                    canvasContext: context,
                    viewport: viewport
                };

                await page.render(renderContext).promise;
            } catch (error) {
                console.error('Error rendering PDF page:', error);
                pdfError.value = 'Error rendering PDF page';
            }
        };

        const loadPDF = async (file) => {
            try {
                pdfLoading.value = true;
                pdfError.value = null;

                const pdfjsLib = await loadPDFJS();
                const arrayBuffer = await file.arrayBuffer();

                pdfDoc.value = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                totalPages.value = pdfDoc.value.numPages;
                currentPage.value = 1;

                await nextTick();
                await renderPDFPage(1);
            } catch (error) {
                console.error('Error loading PDF:', error);
                pdfError.value = 'Failed to load PDF. Please try downloading the file instead.';
            } finally {
                pdfLoading.value = false;
            }
        };

        const onFileSelect = async (event) => {
            if (event.files && event.files[0]) {
                const file = event.files[0];
                contract.value.fileKontrak = file;
                contract.value.fileName = file.name;

                // Clean up previous preview
                if (previewUrl.value) {
                    URL.revokeObjectURL(previewUrl.value);
                }

                // Reset PDF state
                pdfDoc.value = null;
                pdfError.value = null;
                currentPage.value = 1;
                totalPages.value = 0;

                if (file.type === 'application/pdf') {
                    previewType.value = 'pdf';
                    previewUrl.value = URL.createObjectURL(file);
                    await loadPDF(file);
                } else if (file.type.startsWith('image/')) {
                    previewUrl.value = URL.createObjectURL(file);
                    previewType.value = 'image';
                } else {
                    previewUrl.value = null;
                    previewType.value = null;
                }
            }
        };

        const zoomIn = async () => {
            if (pdfScale.value < 2) {
                pdfScale.value += 0.25;
                await renderPDFPage(currentPage.value);
            }
        };

        const zoomOut = async () => {
            if (pdfScale.value > 0.5) {
                pdfScale.value -= 0.25;
                await renderPDFPage(currentPage.value);
            }
        };

        const nextPage = async () => {
            if (currentPage.value < totalPages.value) {
                currentPage.value++;
                await renderPDFPage(currentPage.value);
            }
        };

        const prevPage = async () => {
            if (currentPage.value > 1) {
                currentPage.value--;
                await renderPDFPage(currentPage.value);
            }
        };

        const downloadFile = () => {
            if (previewUrl.value) {
                const a = document.createElement('a');
                a.href = previewUrl.value;
                a.download = contract.value.fileName || 'document.pdf';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }
        };

        const saveContract = async () => {
            submitted.value = true;

            let hasError = false;

            if (!contract.value.noKontrak) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No Kontrak harus diisi',
                    life: 3000
                });
                hasError = true;
            }

            if (!contract.value.jenisKontrakId) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Jenis Kontrak harus dipilih',
                    life: 3000
                });
                hasError = true;
            }

            if (!contract.value.tglAwalKontrak) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Tanggal Awal Kontrak harus diisi',
                    life: 3000
                });
                hasError = true;
            }

            if (!contract.value.tglAkhirKontrak) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Tanggal Akhir Kontrak harus diisi',
                    life: 3000
                });
                hasError = true;
            }

            if (!isEdit.value && !contract.value.fileKontrak) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Bukti Kontrak harus diupload',
                    life: 3000
                });
                hasError = true;
            }

            if (hasError) {
                return;
            }

            try {
                loading.value = true;

                // Format data sebelum dikirim ke server
                const formData = new FormData();
                formData.append('no_kontrak', contract.value.noKontrak);
                formData.append('jenis_kontrak_id', contract.value.jenisKontrakId);

                // Format tanggal ke YYYY-MM-DD dengan timezone Jakarta
                if (contract.value.tglAwalKontrak) {
                    const tglAwal = new Date(contract.value.tglAwalKontrak);
                    // Set ke awal hari timezone Jakarta
                    const year = tglAwal.getFullYear();
                    const month = String(tglAwal.getMonth() + 1).padStart(2, '0');
                    const day = String(tglAwal.getDate()).padStart(2, '0');
                    formData.append('tgl_awal', `${year}-${month}-${day}`);
                }

                if (contract.value.tglAkhirKontrak) {
                    const tglAkhir = new Date(contract.value.tglAkhirKontrak);
                    // Set ke awal hari timezone Jakarta
                    const year = tglAkhir.getFullYear();
                    const month = String(tglAkhir.getMonth() + 1).padStart(2, '0');
                    const day = String(tglAkhir.getDate()).padStart(2, '0');
                    formData.append('tgl_akhir', `${year}-${month}-${day}`);
                }

                // Append file jika ada
                if (contract.value.fileKontrak) {
                    formData.append('file_kontrak', contract.value.fileKontrak);
                }

                if (isEdit.value) {
                    // Untuk update, gunakan _method PUT
                    formData.append('_method', 'PUT');
                    await kontrakService.updateKontrak(route.params.id, formData);
                    toast.add({
                        severity: 'success',
                        summary: 'Berhasil',
                        detail: 'Kontrak berhasil diperbarui',
                        life: 3000
                    });
                } else {
                    await kontrakService.createKontrak(formData);
                    toast.add({
                        severity: 'success',
                        summary: 'Berhasil',
                        detail: 'Kontrak berhasil ditambahkan',
                        life: 3000
                    });
                }
                goBack();
            } catch (error) {
                console.error('Error saving contract:', error);
                let errorMessage = `Gagal ${isEdit.value ? 'memperbarui' : 'menambahkan'} kontrak`;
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
            router.push('/manajemen-kontrak');
        };

        onMounted(() => {
            if (route.params.id) {
                isEdit.value = true;
                loadContract(route.params.id);
            }
        });

        onBeforeUnmount(() => {
            if (previewUrl.value) {
                URL.revokeObjectURL(previewUrl.value);
            }
        });

        return {
            contract,
            loading,
            submitted,
            isEdit,
            onFileSelect,
            saveContract,
            goBack,
            previewUrl,
            previewType,
            // Jenis Kontrak Modal
            showJenisKontrakModal,
            jenisKontrakSearch,
            jenisKontrakList,
            jenisKontrakTotal,
            jenisKontrakLoading,
            selectedJenisKontrak,
            openJenisKontrakModal,
            closeJenisKontrakModal,
            confirmJenisKontrak,
            onJenisKontrakPage,
            getJenisKontrakRowClass,
            onJenisKontrakRowSelect,
            rows,
            // PDF specific
            pdfCanvas,
            pdfLoading,
            pdfError,
            currentPage,
            totalPages,
            pdfScale,
            zoomIn,
            zoomOut,
            nextPage,
            prevPage,
            downloadFile
        };
    }
};
</script>

<style scoped>
.pdf-container {
    background: #f8f9fa;
}

.pdf-container canvas {
    display: block;
    margin: 0 auto;
}
</style>
