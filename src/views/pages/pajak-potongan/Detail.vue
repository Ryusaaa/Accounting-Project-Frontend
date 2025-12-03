<template>
    <div class="card">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
            <div>
                <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-100">Detail Pajak Potongan</h2>
            </div>
            
            <div class="flex gap-2">
                <Button label="Kembali" icon="pi pi-arrow-left" severity="secondary" outlined @click="router.push('/pajak-potongan')" />
                
                <template v-if="!loading && detailData">
                    <Button 
                        v-if="detailData.status === 'unvalidated'" 
                        label="Edit" 
                        icon="pi pi-pencil" 
                        severity="warning" 
                        @click="router.push(`/pajak-potongan/${detailData.id}/edit`)"
                        v-show="hasPermission('pajak_potongan.edit')"
                    />
                    
                    <Button 
                        v-if="detailData.status === 'unvalidated'" 
                        label="Validasi" 
                        icon="pi pi-check" 
                        severity="success" 
                        @click="showConfirmValidate = true"
                        v-show="hasPermission('pajak_potongan.edit')"
                    />

                    <Button 
                        v-if="detailData.status === 'validated'" 
                        label="Void / Batalkan" 
                        icon="pi pi-ban" 
                        severity="danger" 
                        @click="showConfirmVoid = true"
                        v-show="hasPermission('pajak_potongan.delete')"
                    />
                </template>
            </div>
        </div>

        <div v-if="loading" class="flex flex-col items-center justify-center py-12">
            <i class="pi pi-spin pi-spinner text-4xl text-blue-500 mb-4"></i>
            <span class="text-gray-500">Memuat detail transaksi...</span>
        </div>

        <div v-else-if="detailData" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div class="lg:col-span-2 space-y-6">
                <div 
                    class="p-4 rounded-lg flex items-center gap-3 border"
                    :class="{
                        'bg-blue-50 border-blue-200 text-blue-700': detailData.status === 'unvalidated',
                        'bg-green-50 border-green-200 text-green-700': detailData.status === 'validated',
                        'bg-red-50 border-red-200 text-red-700': detailData.status === 'void'
                    }"
                >
                    <i class="pi text-2xl" 
                       :class="{
                           'pi-info-circle': detailData.status === 'unvalidated',
                           'pi-check-circle': detailData.status === 'validated',
                           'pi-times-circle': detailData.status === 'void'
                       }"
                    ></i>
                    <div>
                        <div class="font-bold text-lg uppercase tracking-wide">{{ detailData.status }}</div>
                        <div class="text-sm opacity-90">
                            {{ getStatusDescription(detailData.status) }}
                        </div>
                    </div>
                </div>

                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600 font-semibold text-gray-700 dark:text-gray-200">
                        Informasi Transaksi
                    </div>
                    <div class="p-4 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">Tanggal Potongan</label>
                            <div class="text-gray-900 dark:text-gray-100 font-medium">
                                {{ formatDate(detailData.tanggal_potongan) }}
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">Client / Customer</label>
                            <div class="text-gray-900 dark:text-gray-100 font-medium">
                                {{ detailData.client?.name || '-' }}
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">Invoice Referensi</label>
                            <div class="text-blue-600 font-medium cursor-pointer hover:underline" @click="goToInvoice(detailData.invoice_id)">
                                {{ detailData.invoice?.no_invoice || '-' }} <i class="pi pi-external-link text-xs ml-1"></i>
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">Akun (COA)</label>
                            <div class="text-gray-900 dark:text-gray-100 font-medium">
                                {{ detailData.account?.code }} - {{ detailData.account?.name }}
                            </div>
                        </div>

                        <!-- <div class="md:col-span-2">
                            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">Keterangan</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 p-3 rounded border border-gray-100 dark:border-gray-700">
                                {{ detailData.keterangan || 'Tidak ada keterangan' }}
                            </div>
                        </div> -->
                    </div>
                </div>

                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                     <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600 flex justify-between items-center">
                        <span class="font-semibold text-gray-700 dark:text-gray-200">Bukti Potongan</span>
                        <Button 
                            v-if="detailData.bukti_potongan"
                            label="Download" 
                            icon="pi pi-download" 
                            size="small" 
                            text 
                            @click="downloadBukti"
                        />
                    </div>
                    <div class="p-4 flex justify-center bg-gray-100 dark:bg-gray-900 min-h-[300px] items-center">
                         <div v-if="previewUrl">
                            <img 
                                v-if="isImage" 
                                :src="previewUrl" 
                                alt="Bukti Potongan" 
                                class="max-w-full max-h-[500px] object-contain shadow-lg rounded"
                            />
                            <iframe 
                                v-else-if="isPdf" 
                                :src="previewUrl" 
                                class="w-full h-[600px] shadow-lg rounded"
                                title="PDF Viewer"
                            ></iframe>
                        </div>
                        <div v-else class="text-gray-400 flex flex-col items-center">
                            <i class="pi pi-image text-4xl mb-2"></i>
                            <span>Tidak ada bukti lampiran atau file tidak dapat dimuat.</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-1 space-y-6">
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
                    <label class="block text-sm font-medium text-gray-500 mb-2">Total Potongan</label>
                    <div class="text-3xl font-bold text-orange-600 dark:text-orange-400">
                        {{ formatCurrency(detailData.jumlah_potongan) }}
                    </div>
                    <div class="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500">
                        *Nominal ini mengurangi total tagihan invoice terkait.
                    </div>
                </div>

                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="font-semibold text-gray-700 dark:text-gray-200 mb-4 text-sm">Riwayat</h3>
                    <div class="space-y-4">
                        <div class="flex gap-3">
                            <div class="flex flex-col items-center">
                                <div class="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                                <div class="w-0.5 h-full bg-gray-200 dark:bg-gray-700 my-1"></div>
                            </div>
                            <div>
                                <div class="text-sm font-medium text-gray-800 dark:text-gray-200">Dibuat</div>
                                <div class="text-xs text-gray-500">{{ formatDate(detailData.created_at) }}</div>
                            </div>
                        </div>
                         <div class="flex gap-3" v-if="detailData.status === 'validated'">
                            <div class="flex flex-col items-center">
                                <div class="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                            </div>
                            <div>
                                <div class="text-sm font-medium text-gray-800 dark:text-gray-200">Divalidasi</div>
                                <div class="text-xs text-gray-500">{{ formatDate(detailData.updated_at) }}</div> 
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <Dialog v-model:visible="showConfirmValidate" :style="{ width: '450px' }" header="Konfirmasi Validasi" :modal="true">
        <div class="flex items-center gap-4">
            <i class="pi pi-check-circle text-3xl text-green-500" />
            <span>
                Yakin ingin memvalidasi transaksi ini?<br>
                <small class="text-gray-500">Jurnal akan dibuat otomatis dan nilai invoice akan berkurang.</small>
            </span>
        </div>
        <template #footer>
            <Button label="Batal" icon="pi pi-times" text @click="showConfirmValidate = false" />
            <Button label="Ya, Validasi" icon="pi pi-check" severity="success" @click="processValidate" :loading="actionLoading" />
        </template>
    </Dialog>

    <Dialog v-model:visible="showConfirmVoid" :style="{ width: '450px' }" header="Konfirmasi Pembatalan (Void)" :modal="true">
        <div class="flex items-center gap-4">
            <i class="pi pi-exclamation-triangle text-3xl text-red-500" />
            <span>
                Yakin ingin membatalkan (VOID) transaksi ini?<br>
                <small class="text-gray-500">Status invoice akan kembali Unpaid jika belum lunas total.</small>
            </span>
        </div>
        <template #footer>
            <Button label="Batal" icon="pi pi-times" text @click="showConfirmVoid = false" />
            <Button label="Ya, Void Transaksi" icon="pi pi-trash" severity="danger" @click="processVoid" :loading="actionLoading" />
        </template>
    </Dialog>
</template>

<script setup>
import apiClient from '@/axios';
import { hasPermission } from '@/store/permission';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(false);
const actionLoading = ref(false);
const detailData = ref(null);
const previewUrl = ref(null);

const showConfirmValidate = ref(false);
const showConfirmVoid = ref(false);

const isImage = computed(() => {
    if (!detailData.value?.bukti_potongan) return false;
    const ext = detailData.value.bukti_potongan.split('.').pop().toLowerCase();
    return ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
});

const isPdf = computed(() => {
    if (!detailData.value?.bukti_potongan) return false;
    const ext = detailData.value.bukti_potongan.split('.').pop().toLowerCase();
    return ext === 'pdf';
});

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2
    }).format(value || 0);
};

const getStatusDescription = (status) => {
    switch(status) {
        case 'unvalidated': return 'Transaksi belum divalidasi. Belum mempengaruhi jurnal akuntansi.';
        case 'validated': return 'Transaksi sah. Jurnal telah dibuat otomatis.';
        case 'void': return 'Transaksi dibatalkan. Tidak dihitung dalam laporan.';
        default: return '';
    }
};

const fetchDetail = async () => {
    loading.value = true;
    try {
        const id = route.params.id;
        const response = await apiClient.get(`/pajak-potongan/${id}`, {
            params: { with: ['invoice', 'client', 'account'] }
        });
        detailData.value = response.data;
        
        // Load preview URL
        if (detailData.value.bukti_potongan) {
            try {
                const prevRes = await apiClient.get(`/pajak-potongan/${id}/preview-bukti`);
                previewUrl.value = prevRes.data.url;
            } catch (e) {
                console.warn('Gagal load preview url');
            }
        }
    } catch (error) {
        console.error('Error fetching detail:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Data tidak ditemukan', life: 3000 });
        router.push('/pajak-potongan');
    } finally {
        loading.value = false;
    }
};

const downloadBukti = async () => {
    if (!detailData.value?.id) return;
    try {
        const response = await apiClient.get(`/pajak-potongan/${detailData.value.id}/download-bukti`, {
            responseType: 'blob'
        });
        
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        const ext = detailData.value.bukti_potongan.split('.').pop();
        link.setAttribute('download', `Bukti-Pajak-Potongan-${detailData.value.id}.${ext}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal mengunduh file', life: 3000 });
    }
};

const processValidate = async () => {
    actionLoading.value = true;
    try {
        const response = await apiClient.patch(`/pajak-potongan/${detailData.value.id}/validate`);
        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Validasi berhasil', life: 3000 });
        showConfirmValidate.value = false;
        fetchDetail();
    } catch (error) {
        console.error(error);
        const msg = error.response?.data?.message || 'Gagal validasi';
        toast.add({ severity: 'error', summary: 'Gagal', detail: msg, life: 3000 });
    } finally {
        actionLoading.value = false;
    }
};

const processVoid = async () => {
    actionLoading.value = true;
    try {
        await apiClient.delete(`/pajak-potongan/${detailData.value.id}`);
        toast.add({ severity: 'success', summary: 'Sukses', detail: 'Transaksi berhasil di-VOID', life: 3000 });
        showConfirmVoid.value = false;
        fetchDetail();
    } catch (error) {
        console.error(error);
        toast.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal membatalkan transaksi', life: 3000 });
    } finally {
        actionLoading.value = false;
    }
};

const goToInvoice = (invoiceId) => {
    if (invoiceId) {
        router.push({ name: 'invoice_detail', params: { id: invoiceId } });
    }
};

onMounted(() => {
    fetchDetail();
});
</script>