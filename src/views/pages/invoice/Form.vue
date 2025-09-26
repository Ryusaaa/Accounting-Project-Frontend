<template>
    <div class="flex">
        <Toast />
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header dengan spacing yang lebih compact -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ id ? 'Edit' : 'Create' }} Invoice</div>
            </header>

            <!-- Error message dengan styling yang lebih halus -->
            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 border border-red-200 dark:border-red-800">
                <i class="pi pi-exclamation-triangle mr-2"></i>
                {{ errorMessage }}
            </div>

            <div class="space-y-5">
                <!-- Basic Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-4">Informasi Dasar</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <!-- Tanggal Terbit -->
                        <div class="flex flex-col space-y-2">
                            <label class="required font-medium text-sm">Tanggal Terbit</label>
                            <Calendar v-model="form.tanggal_terbit" dateFormat="dd-mm-yy" showIcon class="w-full" />
                            <span v-if="fieldErrors.tanggal_terbit" class="text-red-500 text-xs">{{ fieldErrors.tanggal_terbit }}</span>
                        </div>

                        <!-- Penawaran -->
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">Penawaran</label>
                            <div class="flex gap-2 items-center">
                                <InputText v-model="form.penawaran_number" placeholder="Pilih Penawaran" class="flex-1 bg-gray-50 dark:bg-gray-700 text-sm" readonly />
                                <Button icon="pi pi-search" @click="openPenawaranModal" />
                                <Button v-if="form.penawaran_number" icon="pi pi-times" severity="danger" @click="resetPenawaran" />
                            </div>
                            <span v-if="fieldErrors.penawaran" class="text-red-500 text-xs">{{ fieldErrors.penawaran }}</span>
                        </div>

                        <!-- Termin Penawaran -->
                        <div class="flex flex-col space-y-2">
                            <label class="required font-medium text-sm">Termin Penawaran</label>
                            <Dropdown
                                v-model="form.termin"
                                :options="selectedPenawaranTermins"
                                optionLabel="nama_termin"
                                optionValue="id"
                                placeholder="Pilih termin"
                                :disabled="!form.penawaran_number || !selectedPenawaranTermins.length"
                                @change="
                                    (e) => {
                                        console.log('Termin selected:', e);
                                        form.value.penawaran_termin_id = e.value;
                                    }
                                "
                            />
                            <span v-if="fieldErrors.termin" class="text-red-500 text-xs">{{ fieldErrors.termin }}</span>
                            <small v-if="!selectedPenawaranTermins.length && form.penawaran_number" class="text-gray-500 dark:text-gray-400 text-xs"> Tidak ada termin tersedia pada penawaran ini </small>
                        </div>
                    </div>
                </div>

                <!-- Modal Penawaran -->
                <Dialog v-model:visible="showPenawaranModal" :style="{ width: '800px' }" header="Daftar Penawaran" :modal="true">
                    <div>
                        <div class="flex justify-between items-center mb-4">
                            <div class="flex items-center gap-2">
                                <span class="text-sm">Show</span>
                                <Dropdown v-model="penawaranRowsPerPage" :options="[5, 10, 20]" class="w-24" optionLabel="" @change="penawaranPage = 0" />
                                <span class="text-sm">entries</span>
                            </div>
                            <InputText v-model="penawaranSearch" placeholder="Search..." class="w-60" />
                        </div>

                        <DataTable
                            :value="filteredPenawaranList"
                            :paginator="true"
                            :rows="penawaranRowsPerPage"
                            :totalRecords="filteredPenawaranList.length"
                            selectionMode="single"
                            v-model:selection="selectedPenawaran"
                            class="p-datatable-sm"
                            tableStyle="min-width: 50rem"
                            style="margin-top: 0.5rem"
                            dataKey="id"
                            :metaKeySelection="false"
                            :rowHover="true"
                            @page="(e) => (penawaranPage = e.page)"
                        >
                            <Column field="no" header="No." style="width: 4rem; text-align: center">
                                <template #body="slotProps">
                                    <div class="text-center">{{ penawaranPage * penawaranRowsPerPage + slotProps.index + 1 }}</div>
                                </template>
                            </Column>

                            <Column field="no_surat" header="No. Penawaran" style="min-width: 12rem">
                                <template #body="slotProps">
                                    <div class="py-2">{{ slotProps.data.no_surat }}</div>
                                </template>
                            </Column>

                            <Column field="client_name" header="Client" style="min-width: 14rem">
                                <template #body="slotProps">
                                    <div class="py-2">{{ slotProps.data.client?.name }}</div>
                                </template>
                            </Column>

                            <Column field="pic_name" header="PIC" style="min-width: 10rem">
                                <template #body="slotProps">
                                    <div class="py-2">{{ slotProps.data.pic_name }}</div>
                                </template>
                            </Column>

                            <Column field="status" header="Status" style="min-width: 8rem">
                                <template #body>
                                    <div class="py-2">
                                        <span class="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Release</span>
                                    </div>
                                </template>
                            </Column>
                        </DataTable>

                        <div class="flex justify-end gap-2 mt-4">
                            <Button label="Tutup" @click="showPenawaranModal = false" severity="secondary" size="small" />
                            <Button label="Pilih Data" @click="confirmPenawaran" :disabled="!selectedPenawaran" size="small" />
                        </div>
                    </div>
                </Dialog>

                <!-- Client Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-medium text-gray-900 dark:text-gray-100">Informasi Client</h3>
                    </div>

                    <div class="space-y-4">
                        <!-- Client Info Grid -->
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
                            <!-- PIC -->
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">PIC</label>
                                <InputText v-model="form.pic_name" placeholder="PIC" class="w-full text-sm bg-gray-50 dark:bg-gray-700" :readonly="!!form.penawaran_number" />
                                <span v-if="fieldErrors.pic_name" class="text-red-500 text-xs">{{ fieldErrors.pic_name }}</span>
                            </div>

                            <!-- No HP -->
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">No HP</label>
                                <InputText v-model="form.pic_phone" placeholder="No HP" class="w-full text-sm bg-gray-50 dark:bg-gray-700" :readonly="!!form.penawaran_number" />
                                <span v-if="fieldErrors.pic_phone" class="text-red-500 text-xs">{{ fieldErrors.pic_phone }}</span>
                            </div>
                        </div>

                        <!-- Alamat Client (Full Width) -->
                        <div class="flex flex-col space-y-2">
                            <label class="required font-medium text-sm">Alamat Client</label>
                            <Textarea v-model="form.client_address" placeholder="Alamat Client" class="w-full text-sm !cursor-not-allowed" :class="{ '!bg-gray-50 dark:!bg-gray-700': !!form.penawaran_number }" rows="3" readonly />
                            <span v-if="fieldErrors.client_address" class="text-red-500 text-xs">{{ fieldErrors.client_address }}</span>
                        </div>
                    </div>
                </div>

                <!-- Invoice Details Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-4">Detail Invoice</h3>

                    <!-- No Invoice & Faktur Pajak -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">No Invoice</label>
                            <InputText v-model="form.invoice_number" placeholder="No Invoice" class="w-full text-sm bg-gray-50 dark:bg-gray-700" />
                            <small class="text-gray-500 dark:text-gray-400 text-xs">Generate otomatis jika dikosongkan.</small>
                        </div>
                        <div class="flex flex-col space-y-2">
                            <label class="font-medium text-sm">Faktur Pajak</label>
                            <InputText v-model="form.faktur_pajak" placeholder="Faktur Pajak" class="w-full text-sm" />
                            <span v-if="fieldErrors.faktur_pajak" class="text-red-500 text-xs">{{ fieldErrors.faktur_pajak }}</span>
                        </div>
                    </div>

                    <!-- Modul -->
                    <div class="flex flex-col space-y-4">
                        <label class="font-medium text-sm">Modul</label>

                        <!-- Table Container (using same structure as Detail Pekerjaan) -->
                        <div class="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
                            <!-- Table Header -->
                            <div class="grid grid-cols-12 bg-gray-50 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600">
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">No.</div>
                                <div class="col-span-3 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Jenis Produk</div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Produk & Layanan</div>
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Qty.</div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Satuan</div>
                                <div class="col-span-3 p-3 text-center font-medium text-gray-700 dark:text-gray-300">Sub Total</div>
                            </div>

                            <!-- Table Body -->
                            <div v-for="(item, idx) in form.faktur_kerja" :key="idx" class="grid grid-cols-12 border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center flex items-center justify-center">
                                    {{ idx + 1 }}
                                </div>
                                <div class="col-span-3 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <Dropdown
                                        v-model="item.jenis_produk_id"
                                        :options="jenisProdukList"
                                        optionLabel="nama"
                                        optionValue="id"
                                        placeholder="Pilih Jenis"
                                        class="w-full"
                                        @change="(e) => handleJenisProdukChange(e.value, idx)"
                                        :key="`jenis-produk-${idx}`"
                                    />
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <div class="w-full">
                                        <InputText
                                            v-model="item.modul"
                                            placeholder="Modul"
                                            class="!w-full !border !border-gray-300 dark:!border-gray-600 !rounded !px-3 !py-2 !text-sm"
                                            :class="{ '!bg-gray-100 dark:!bg-gray-700 !cursor-not-allowed': !!form.penawaran_number }"
                                            :readonly="!!form.penawaran_number"
                                        />
                                    </div>
                                </div>
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <div class="w-full">
                                        <InputNumber
                                            v-model="item.qty"
                                            placeholder="Qty"
                                            class="!w-full"
                                            :min="1"
                                            :step="1"
                                            mode="decimal"
                                            :readonly="!!form.penawaran_number"
                                            inputClass="!w-full !text-center !text-sm !border !border-gray-300 dark:!border-gray-600 !rounded !px-3 !py-2"
                                            :class="{ '!bg-gray-100 dark:!bg-gray-700 !cursor-not-allowed': !!form.penawaran_number }"
                                        />
                                    </div>
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <div class="w-full">
                                        <InputText
                                            v-model="item.satuan"
                                            placeholder="Satuan"
                                            :readonly="!!form.penawaran_number"
                                            class="!w-full !border !border-gray-300 dark:!border-gray-600 !rounded !px-3 !py-2 !text-sm !text-center"
                                            :class="{ '!bg-gray-100 dark:!bg-gray-700 !cursor-not-allowed': !!form.penawaran_number }"
                                        />
                                    </div>
                                </div>

                                <div class="col-span-3 p-3">
                                    <div class="w-full">
                                        <InputNumber
                                            v-model="item.total"
                                            placeholder="0"
                                            class="!w-full"
                                            :min="0"
                                            mode="currency"
                                            currency="IDR"
                                            locale="id-ID"
                                            :minFractionDigits="2"
                                            :maxFractionDigits="2"
                                            :step="1000"
                                            :readonly="!!form.penawaran_number"
                                            inputClass="!w-full !text-right !text-sm !border !border-gray-300 dark:!border-gray-600 !rounded !px-3 !py-2"
                                            :class="{ '!bg-gray-100 dark:!bg-gray-700 !cursor-not-allowed': !!form.penawaran_number }"
                                            @input="item.manualTotal = true"
                                        />
                                    </div>
                                </div>
                            </div>

                            <!-- Empty State -->
                            <div v-if="!form.faktur_kerja || form.faktur_kerja.length === 0" class="p-8 text-center text-gray-500 dark:text-gray-400">
                                <i class="pi pi-inbox text-3xl mb-2 block"></i>
                                <p>Belum ada modul ditambahkan</p>
                                <p class="text-sm">Klik "Tambah Modul" untuk menambah item</p>
                            </div>
                        </div>

                        <span v-if="fieldErrors.faktur_kerja || fieldErrors.items" class="text-red-500 text-xs mt-2 block">
                            {{ fieldErrors.faktur_kerja || fieldErrors.items }}
                        </span>

                        <!-- Summary Section (compact version) -->
                        <div class="mt-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                            <!-- Total Row -->
                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500">
                                <div class="p-3 text-center font-medium text-gray-700 dark:text-gray-300 w-full">Total</div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(totalFakturKerja) }}
                                </div>
                            </div>

                            <!-- Discount Row -->
                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800">
                                <div class="p-3 flex items-center justify-center text-center font-medium text-gray-700 dark:text-gray-300 w-full">
                                    <span>Diskon</span>
                                    <div class="flex items-center gap-2 ml-3">
                                        <Dropdown v-model="form.discount_type" :options="discountOptions" optionLabel="label" optionValue="value" placeholder="Tipe" class="w-28 text-xs" />
                                        <InputNumber
                                            v-model="form.discount_value"
                                            :minFractionDigits="0"
                                            :maxFractionDigits="2"
                                            :suffix="form.discount_type === 'percentage' ? '%' : ''"
                                            :min="0"
                                            :max="form.discount_type === 'percentage' ? 100 : null"
                                            class="w-24"
                                        />
                                    </div>
                                </div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(discountAmount) }}
                                </div>
                            </div>

                            <!-- Subtotal After Discount Row -->
                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500">
                                <div class="p-3 text-center font-medium text-gray-700 dark:text-gray-300 w-full">Total Setelah Diskon</div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(totalAfterDiscount) }}
                                </div>
                            </div>

                            <!-- PPN Row -->
                            <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800">
                                <div class="p-3 flex items-center justify-center text-center font-medium text-gray-700 dark:text-gray-300 w-full">
                                    <span>PPN</span>
                                    <InputGroup class="w-28 ml-3">
                                        <InputNumber v-model="form.ppn_percent" :min="0" :max="100" placeholder="11" class="text-center" />
                                        <InputGroupAddon>%</InputGroupAddon>
                                    </InputGroup>
                                </div>
                                <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                    {{ formatCurrency(ppnAmount) }}
                                </div>
                            </div>

                            <!-- Grand Total Row -->
                            <div class="flex justify-between items-center bg-gradient-to-r from-green-500 to-green-600 text-white">
                                <div class="p-4 text-center font-bold w-full">Grand Total</div>
                                <div class="p-4 text-right font-bold text-lg min-w-[204px] border-l border-green-400">
                                    {{ formatCurrency(grandTotalFakturKerja) }}
                                </div>
                            </div>
                            <!-- Total Termin Row (jika ada termin dan persentase) -->
                            <div
                                v-if="form.termin && selectedPenawaranTermins && selectedPenawaranTermins.length > 0"
                                class="flex justify-between items-center bg-gradient-to-r from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 border-t border-blue-200 dark:border-blue-700"
                            >
                                <div class="p-4 text-center font-semibold text-blue-700 dark:text-blue-200 w-full">
                                    Total Termin
                                    <span v-if="currentTerminPercent !== null">({{ currentTerminPercent }}%)</span>
                                </div>
                                <div class="p-4 text-right font-semibold text-blue-700 dark:text-blue-200 min-w-[204px] border-l border-blue-200 dark:border-blue-700">
                                    {{ formatCurrency(totalTerminAmount) }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Payment Terms Card -->
                    <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mt-6">
                        <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-4">Ketentuan Pembayaran</h3>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <!-- Tipe Jatuh Tempo -->
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">Tipe Jatuh Tempo</label>
                                <Dropdown
                                    v-model="form.tipe_jatuh_tempo"
                                    :options="[
                                        { label: 'Hari', value: 'hari' },
                                        { label: 'Tanggal', value: 'tanggal' }
                                    ]"
                                    optionLabel="label"
                                    optionValue="value"
                                    placeholder="Pilih tipe jatuh tempo"
                                    class="w-full"
                                    :disabled="!form.termin"
                                    @change="handleJatuhTempoTypeChange"
                                />
                                <span v-if="fieldErrors.tipe_jatuh_tempo" class="text-red-500 text-xs">{{ fieldErrors.tipe_jatuh_tempo }}</span>
                            </div>

                            <!-- Jatuh Tempo -->
                            <div class="flex flex-col space-y-2">
                                <label class="required font-medium text-sm">{{ form.tipe_jatuh_tempo === 'hari' ? 'Jumlah Hari' : 'Tanggal Jatuh Tempo' }}</label>
                                <div v-if="form.tipe_jatuh_tempo === 'hari'">
                                    <InputNumber v-model="form.jatuh_tempo" placeholder="Masukkan jumlah hari" class="w-full" :min="1" :disabled="!form.termin" />
                                    <small class="text-gray-500 dark:text-gray-400 text-xs mt-1 block">Contoh: 30 (berarti 30 hari dari tanggal terbit)</small>
                                </div>
                                <div v-else-if="form.tipe_jatuh_tempo === 'tanggal'">
                                    <Calendar v-model="form.jatuh_tempo" dateFormat="dd-mm-yy" placeholder="Pilih tanggal" showIcon class="w-full" :disabled="!form.termin" />
                                    <small class="text-gray-500 dark:text-gray-400 text-xs mt-1 block">Pilih tanggal jatuh tempo invoice</small>
                                </div>
                                <span v-if="fieldErrors.jatuh_tempo" class="text-red-500 text-xs">
                                    {{ fieldErrors.jatuh_tempo }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sticky Form Actions -->
                <div class="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 mt-6 -mx-4">
                    <div class="flex flex-col sm:flex-row justify-end gap-3">
                        <Button type="button" label="Kembali" severity="secondary" icon="pi pi-arrow-left" @click="router.push({ name: 'invoice_list' })" />
                        <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" @click="handleSubmit" icon="pi pi-check" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import axios from '@/axios'; // pastikan path sesuai
import { useToast } from 'primevue/usetoast';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Import components
import Button from 'primevue/button';
import Calendar from 'primevue/calendar';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import InputGroup from 'primevue/inputgroup';
import InputGroupAddon from 'primevue/inputgroupaddon';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import Toast from 'primevue/toast';

// Helper function to filter available termins
const filterAvailableTermins = (termins, currentTerminId = null) => {
    if (!Array.isArray(termins)) return [];
    return termins.filter((termin) => {
        // If termin is not invoiced, show it
        if (!termin.is_invoiced) return true;
        // If we're editing and this is the current termin, show it
        if (currentTerminId && termin.id === currentTerminId) return true;
        // Otherwise, don't show invoiced termins
        return false;
    });
};

// Helper function to map penawaran details to faktur_kerja items
const mapPenawaranDetailToFakturKerja = (detail) => {
    console.log('Mapping detail from penawaran:', detail);

    // Extract and validate modul - use nama for penawaran details
    const modul = detail.nama || detail.modul || '';

    // Parse numeric values
    const qty = parseFloat(detail.qty) || 1;
    let total = parseFloat(detail.total) || 0;

    // Calculate harga_satuan from total if available, otherwise use provided harga_satuan
    const hargaSatuan = total > 0 ? total / qty : parseFloat(detail.harga_satuan) || parseFloat(detail.harga) || 0;

    // If no total was provided but we have harga_satuan, calculate total
    if (total === 0 && hargaSatuan > 0) {
        total = qty * hargaSatuan;
    }

    // Ensure jenis_produk_id is properly converted to number or null
    let jenisProdukId = null;
    if (detail.jenis_produk_id !== null && detail.jenis_produk_id !== undefined && detail.jenis_produk_id !== '') {
        jenisProdukId = Number(detail.jenis_produk_id);
        if (isNaN(jenisProdukId)) {
            console.warn('Invalid jenis_produk_id:', detail.jenis_produk_id);
            jenisProdukId = null;
        }
    }

    // Build and return the mapped detail object
    const mappedDetail = {
        id: detail.id || 0, // Set to 0 for new items from penawaran
        no: detail.no || 1,
        penawaran_id: detail.penawaran_id || form.value.penawaran_id,
        modul: modul,
        qty: qty.toFixed(2),
        satuan: detail.satuan || '',
        harga_satuan: hargaSatuan,
        total: total,
        jenis_produk_id: jenisProdukId,
        manualTotal: true // Set to true to prevent automatic recalculation
    };

    console.log('Mapped detail:', mappedDetail);
    return mappedDetail;
};

const form = ref({
    tanggal_terbit: new Date(), // Set default to today
    penawaran_number: '',
    termin: '',
    penawaran_termin_id: null, // Added for backend submission
    client_name: '',
    client_address: '',
    pic_name: '',
    pic_phone: '',
    invoice_number: '',
    faktur_pajak: '',
    faktur_kerja: [],
    ppn_percent: 11,
    discount_type: 'percentage',
    discount_value: 0,
    tipe_jatuh_tempo: 'hari',
    jatuh_tempo: null,
    client_id: null
});

// Jenis Produk data
const jenisProdukList = ref([]);
const fetchJenisProduk = async () => {
    try {
        const response = await axios.get('/jenis-produk');
        console.log('Fetched jenis produk:', response.data.data);
        // Filter products that are both is_active=true and status='active'
        jenisProdukList.value = (response.data.data || []).filter((product) => product.is_active === true && product.status?.toLowerCase() === 'active');
        console.log('Filtered jenis produk:', jenisProdukList.value);
    } catch (error) {
        console.error('Error fetching jenis produk:', error);
        jenisProdukList.value = [];
    }
};

// FIXED: Handler for jenis produk selection
const handleJenisProdukChange = (selectedValue, itemIndex) => {
    console.log('Jenis Produk selected:', {
        value: selectedValue,
        index: itemIndex,
        type: typeof selectedValue
    });

    // Ensure we have a valid item and index
    if (form.value.faktur_kerja && form.value.faktur_kerja[itemIndex]) {
        // Convert to number if it's not null/undefined
        let jenisProdukId = null;
        if (selectedValue !== null && selectedValue !== undefined && selectedValue !== '') {
            jenisProdukId = Number(selectedValue);
            if (isNaN(jenisProdukId)) {
                console.error('Invalid jenis_produk_id value:', selectedValue);
                return;
            }
        }

        // Update the item directly
        form.value.faktur_kerja[itemIndex].jenis_produk_id = jenisProdukId;

        console.log('Updated item:', {
            index: itemIndex,
            newValue: jenisProdukId,
            item: form.value.faktur_kerja[itemIndex]
        });

        // Force reactivity update
        nextTick(() => {
            console.log('After nextTick - item updated:', form.value.faktur_kerja[itemIndex]);
        });
    }
};

// Komputasi persentase termin yang dipilih
const currentTerminPercent = computed(() => {
    if (!form.value.termin || !selectedPenawaranTermins.value || !selectedPenawaranTermins.value.length) return null;
    // Cari termin yang dipilih berdasarkan id atau nama_termin
    let selected = null;
    // Cek apakah termin di form adalah id atau nama
    if (typeof form.value.termin === 'string' || typeof form.value.termin === 'number') {
        selected = selectedPenawaranTermins.value.find((t) => t.id == form.value.termin || t.nama_termin == form.value.termin);
    }
    if (selected && selected.persentase) {
        return parseFloat(selected.persentase);
    }
    // Fallback: jika tidak ada persentase, return null
    return null;
});

const totalTerminAmount = computed(() => {
    if (currentTerminPercent.value !== null) {
        return (grandTotalFakturKerja.value * currentTerminPercent.value) / 100;
    }
    return 0;
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const id = route.params.id;
const showPenawaranModal = ref(false);
const penawaranList = ref([]); // Isi dari API penawaran
const selectedPenawaran = ref(null);
const penawaranSearch = ref('');
const penawaranRowsPerPage = ref(5);
const penawaranPage = ref(0);
const calendarKey = ref(0); // Key untuk force re-render Calendar

const selectedPenawaranTermins = ref([]);

const handleJatuhTempoTypeChange = () => {
    // Reset nilai jatuh_tempo saat tipe berubah
    form.value.jatuh_tempo = null;
};

// Watch termin changes
watch(
    () => form.value.termin,
    (newVal, oldVal) => {
        // Handle termin_id updates
        if (newVal && typeof newVal === 'object' && 'id' in newVal) {
            form.value.penawaran_termin_id = newVal.id;
        } else if (typeof newVal === 'number') {
            form.value.penawaran_termin_id = newVal;
        } else {
            form.value.penawaran_termin_id = null;
        }

        // Clear any termin-related errors
        if (newVal && fieldErrors.value.termin) {
            delete fieldErrors.value.termin;
        }

        // Log the complete state change
        console.log('Termin changed:', {
            newVal,
            oldVal,
            penawaran_termin_id: form.value.penawaran_termin_id,
            selectedTermin: selectedPenawaranTermins.value.find((t) => t.id === (typeof newVal === 'object' ? newVal.id : newVal)),
            allTermins: selectedPenawaranTermins.value
        });
    }
);

const discountOptions = [
    { label: 'Persentase', value: 'percentage' },
    { label: 'Nominal', value: 'fixed' }
];

const filteredPenawaranList = computed(() => {
    if (!penawaranSearch.value) return penawaranList.value;
    const s = penawaranSearch.value.toLowerCase();
    return penawaranList.value.filter((item) => (item.no_surat && item.no_surat.toLowerCase().includes(s)) || (item.client?.name && item.client.name.toLowerCase().includes(s)) || (item.pic_name && item.pic_name.toLowerCase().includes(s)));
});

const penawaranIdFromQuery = route.query.penawaran_id;

onMounted(async () => {
    // Fetch jenis produk data
    await fetchJenisProduk();

    // Ambil daftar penawaran yang sudah release
    try {
        const res = await axios.get('/penawarans');
        // Filter hanya penawaran dengan status release
        penawaranList.value = (res.data.data || []).filter((item) => item.status?.toLowerCase() === 'release');
    } catch (err) {
        console.error('Error fetching penawarans:', err);
        errorMessage.value = 'Gagal mengambil daftar penawaran';
    }

    // Prefill dari penawaran jika penawaran_id ada di query dan bukan edit
    if (penawaranIdFromQuery && !id) {
        try {
            const res = await axios.get(`/penawarans/${penawaranIdFromQuery}`);
            const penawaran = res.data;

            // Get client address from both possible sources

            let details = [];
            try {
                if (route.query.details) {
                    details = JSON.parse(route.query.details);
                }
            } catch (e) {
                console.error('Error parsing details from query:', e);
            }

            let clientAddress = '';
            if (route.query.client_address) {
                clientAddress = route.query.client_address;
            } else if (penawaran.client?.address) {
                clientAddress = penawaran.client.address;
            } else if (penawaran.client_address) {
                clientAddress = penawaran.client_address;
            }

            console.log('Client address from query:', route.query.client_address);
            console.log('Client address from API:', penawaran.client?.address || penawaran.client_address);
            console.log('Final client address:', clientAddress);

            // Parse termins data from query if available
            let termins = [];
            try {
                if (route.query.termins) {
                    termins = JSON.parse(route.query.termins);
                }
            } catch (e) {
                console.error('Error parsing termins from query:', e);
            }

            // Update available termins list
            selectedPenawaranTermins.value = filterAvailableTermins(termins.length > 0 ? termins : penawaran.termins);

            // Set the first available termin as selected if any
            const defaultTermin = selectedPenawaranTermins.value.length > 0 ? selectedPenawaranTermins.value[0].id : null;

            form.value = {
                ...form.value,
                penawaran_number: penawaran.no_surat || '',
                termin: defaultTermin,
                client_name: penawaran.client?.name || '',
                client_address: clientAddress,
                pic_name: penawaran.pic_name || '',
                pic_phone: penawaran.pic_phone || '',
                faktur_kerja: details.map((detail) => ({
                    id: detail.id, // Preserve the original ID
                    penawaran_id: detail.penawaran_id,
                    modul: detail.modul || detail.nama || '',
                    qty: parseFloat(detail.qty) || 1,
                    satuan: detail.satuan || '',
                    total: parseFloat(detail.total) || 0,
                    jenis_produk_id: detail.jenis_produk_id || null,
                    manualTotal: true
                })),
                ppn_percent: penawaran.ppn_percent || 11,
                tipe_jatuh_tempo: penawaran.tipe_jatuh_tempo || 'hari',
                jatuh_tempo: penawaran.jatuh_tempo_days || penawaran.jatuh_tempo_date || null,
                client_id: penawaran.client?.id || null
            };
            selectedPenawaran.value = {
                id: penawaran.id,
                number: penawaran.no_surat,
                client_id: penawaran.client?.id,
                client_name: penawaran.client?.name || '',
                pic_name: penawaran.pic_name || '',
                pic_phone: penawaran.pic_phone || '',
                termin: penawaran.termins?.[0]?.nama_termin || '',
                termin_id: penawaran.termins?.[0]?.id || null
            };
            calendarKey.value++;
        } catch (err) {
            errorMessage.value = 'Gagal mengambil data penawaran';
        }
    }
    // Prefill dari invoice jika edit
    if (id) {
        try {
            const res = await axios.get(`/invoices/${id}`);
            const invoice = res.data;
            console.log('Invoice data received:', invoice); // Tambah logging
            let jatuhTempoValue = null;
            if (invoice.tipe_jatuh_tempo === 'hari') {
                jatuhTempoValue = invoice.jatuh_tempo_days;
            } else if (invoice.tipe_jatuh_tempo === 'tanggal') {
                if (invoice.jatuh_tempo_date) {
                    jatuhTempoValue = parseDate(invoice.jatuh_tempo_date);
                }
            }

            let fakturKerjaArr = [];
            if (Array.isArray(invoice.details) && invoice.details.length > 0) {
                console.log('Processing invoice details:', invoice.details);
                fakturKerjaArr = invoice.details.map((item) => {
                    const qty = parseFloat(item.qty || 1);
                    const total = parseFloat(item.total || 0);
                    const harga_satuan = parseFloat(total / qty);

                    // Log untuk debug
                    console.log('Processing detail item:', {
                        nama: item.nama,
                        jenis_produk_id: item.jenis_produk_id,
                        qty: item.qty,
                        total: item.total,
                        id: item.id // Log the id as well
                    });

                    return {
                        id: item.id, // Preserve the original detail id
                        modul: item.modul || item.nama || '',
                        qty: qty,
                        satuan: item.satuan || '',
                        harga_satuan: harga_satuan || 0,
                        total: total,
                        jenis_produk_id: item.jenis_produk_id || null,
                        manualTotal: true
                    };
                });
                console.log('Processed faktur kerja:', fakturKerjaArr); // Tambah logging
            }
            // Jika ada data penawaran, fetch detail penawaran untuk mendapatkan termin
            if (invoice.penawaran?.id) {
                try {
                    const penawaranRes = await axios.get(`/penawarans/${invoice.penawaran.id}`);
                    const detailPenawaran = penawaranRes.data;
                    console.log('Penawaran detail:', detailPenawaran);

                    // Update termins list dari penawaran
                    if (Array.isArray(detailPenawaran.termins)) {
                        selectedPenawaranTermins.value = detailPenawaran.termins;
                    } else if (invoice.termin) {
                        // Jika tidak ada termins dari penawaran tapi ada termin di invoice
                        selectedPenawaranTermins.value = [
                            {
                                id: invoice.termin.id,
                                nama_termin: invoice.termin.nama_termin,
                                penawaran_id: invoice.penawaran.id
                            }
                        ];
                    }
                    console.log('Selected termin list:', selectedPenawaranTermins.value);

                    // Update selectedPenawaran
                    selectedPenawaran.value = {
                        id: invoice.penawaran.id,
                        number: invoice.penawaran.no_surat,
                        client_id: invoice.client_id,
                        client_name: invoice.client_name,
                        pic_name: invoice.client_pic,
                        pic_phone: invoice.client_phone,
                        termin: invoice.termin?.nama_termin || '',
                        termin_id: invoice.penawaran_termin_id
                    };
                } catch (err) {
                    console.error('Error fetching penawaran details:', err);
                }
            }

            // Update form dengan data invoice
            form.value = {
                ...form.value,
                tanggal_terbit: parseDate(invoice.tanggal_terbit),
                penawaran_number: invoice.penawaran?.no_surat || '',
                termin: invoice.termin?.id || '', // Menggunakan id termin sebagai nilai
                client_name: invoice.client_name || invoice.client?.name || '',
                client_address: invoice.client_address || invoice.client?.address || '',
                pic_name: invoice.client_pic || invoice.pic_name || '',
                pic_phone: invoice.client_phone || invoice.pic_phone || '',
                invoice_number: invoice.no_invoice || '',
                faktur_pajak: invoice.faktur_pajak || '',
                faktur_kerja: fakturKerjaArr,
                ppn_percent: invoice.ppn_percent || 11,
                tipe_jatuh_tempo: invoice.tipe_jatuh_tempo || 'hari',
                client_id: invoice.client_id || invoice.client?.id,
                jatuh_tempo: jatuhTempoValue,
                discount_type: invoice.discount_type || 'percentage',
                discount_value: parseFloat(invoice.discount_value) || 0
            };

            console.log('Faktur kerja array:', fakturKerjaArr);
            console.log('Final form value:', form.value);

            console.log('Form updated:', form.value); // Tambah logging
            await new Promise((resolve) => setTimeout(resolve, 50));
            calendarKey.value++;
        } catch (err) {
            console.error('Gagal fetch invoice:', err);
            errorMessage.value = 'Gagal mengambil data invoice';
        }
    }
});

const fieldErrors = ref({});
const errorMessage = ref('');
const processing = ref(false);

// Fungsi validasi form
function validateForm() {
    const errors = {};
    const validationMessages = [];

    // Required fields validation
    if (!form.value.tanggal_terbit) {
        errors.tanggal_terbit = 'Tanggal terbit harus diisi';
        validationMessages.push('Tanggal terbit harus diisi');
    }

    if (!form.value.penawaran_number && !form.value.client_name) {
        errors.client_name = 'Client harus diisi (pilih penawaran atau isi manual)';
        validationMessages.push('Client harus diisi (pilih penawaran atau isi manual)');
    }

    // Validasi termin penawaran
    if (form.value.penawaran_number && !form.value.termin) {
        errors.termin = 'Termin penawaran harus dipilih';
        validationMessages.push('Termin penawaran harus dipilih');
    } else if (form.value.penawaran_number && form.value.termin) {
        // Validasi bahwa termin yang dipilih valid
        const selectedTermin = selectedPenawaranTermins.value.find((t) => t.id === form.value.termin);
        if (!selectedTermin) {
            errors.termin = 'Termin penawaran harus diisi';
            validationMessages.push('Termin penawaran harus diisi');
        }
    }

    if (!form.value.client_name) {
        errors.client_name = 'Nama client harus diisi';
        validationMessages.push('Nama client harus diisi');
    }

    if (!form.value.pic_name) {
        errors.pic_name = 'PIC harus diisi';
        validationMessages.push('PIC harus diisi');
    }

    if (!form.value.pic_phone) {
        errors.pic_phone = 'No HP harus diisi';
        validationMessages.push('No HP harus diisi');
    }

    if (!form.value.client_address) {
        errors.client_address = 'Alamat client harus diisi';
        validationMessages.push('Alamat client harus diisi');
    }

    // Faktur kerja validation
    if (!form.value.faktur_kerja || form.value.faktur_kerja.length === 0) {
        errors.items = 'Minimal harus ada 1 modul';
        validationMessages.push('Minimal harus ada 1 modul');
    } else {
        // Validate each item in faktur_kerja
        let moduleErrors = [];
        form.value.faktur_kerja.forEach((item, index) => {
            if (!item.modul) {
                moduleErrors.push(`Modul #${index + 1} harus diisi`);
            }
            if (!item.qty) {
                moduleErrors.push(`Quantity modul #${index + 1} harus diisi`);
            }
            if (!item.satuan) {
                moduleErrors.push(`Satuan modul #${index + 1} harus diisi`);
            }
            if (!item.jenis_produk_id) {
                moduleErrors.push(`Jenis produk modul #${index + 1} harus dipilih`);
            }
        });

        if (moduleErrors.length > 0) {
            errors.items = 'Semua field modul termasuk jenis produk harus diisi lengkap';
            validationMessages.push(...moduleErrors);
        }
    }

    // Tipe jatuh tempo validation
    if (!form.value.tipe_jatuh_tempo) {
        errors.tipe_jatuh_tempo = 'Tipe jatuh tempo harus dipilih';
        validationMessages.push('Tipe jatuh tempo harus dipilih');
    }

    // Jatuh tempo validation
    if (!form.value.jatuh_tempo) {
        if (form.value.tipe_jatuh_tempo === 'hari') {
            errors.jatuh_tempo = 'Jumlah hari jatuh tempo harus diisi';
            validationMessages.push('Jumlah hari jatuh tempo harus diisi');
        } else {
            errors.jatuh_tempo = 'Tanggal jatuh tempo harus dipilih';
            validationMessages.push('Tanggal jatuh tempo harus dipilih');
        }
    } else {
        // Additional validation for specific types
        if (form.value.tipe_jatuh_tempo === 'hari') {
            if (form.value.jatuh_tempo <= 0) {
                errors.jatuh_tempo = 'Jumlah hari harus lebih dari 0';
                validationMessages.push('Jumlah hari harus lebih dari 0');
            }
        } else if (form.value.tipe_jatuh_tempo === 'tanggal') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const jatuhTempo = new Date(form.value.jatuh_tempo);
            jatuhTempo.setHours(0, 0, 0, 0);

            // Hanya validasi untuk create mode
            if (!id && jatuhTempo < today) {
                errors.jatuh_tempo = 'Tanggal jatuh tempo tidak boleh kurang dari hari ini';
                validationMessages.push('Tanggal jatuh tempo tidak boleh kurang dari hari ini');
            }
        }
    }

    return { errors, validationMessages };
}

function formatCurrency(val) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val || 0);
}

function openPenawaranModal() {
    selectedPenawaran.value = null;
    showPenawaranModal.value = true;
}

function addFakturKerja() {
    // Log current state before adding
    console.log('Current faktur_kerja:', JSON.stringify(form.value.faktur_kerja));

    form.value.faktur_kerja.push({
        id: 0, // Set to 0 for new items
        modul: '',
        qty: 1,
        satuan: '',
        harga_satuan: 0,
        total: 0,
        jenis_produk_id: null, // Initialize as null so dropdown shows placeholder
        manualTotal: false
    });

    // Log after adding new item
    console.log('Added new item to faktur_kerja:', JSON.stringify(form.value.faktur_kerja));
}

// Function to update total when qty or harga_satuan changes
function updateItemTotal(item) {
    const qty = Number(item.qty) || 0;
    const harga = Number(item.harga_satuan) || 0;
    item.total = qty * harga;
}

// Watch for changes in qty and harga_satuan
watch(
    () => form.value.faktur_kerja,
    (items) => {
        items.forEach((item) => {
            if (!item.manualTotal) {
                updateItemTotal(item);
            }
        });
    },
    { deep: true }
);

// FIXED: Watch faktur_kerja for changes in jenis_produk_id
watch(
    () => form.value.faktur_kerja,
    (items) => {
        items.forEach((item, index) => {
            console.log(`Item ${index + 1} state:`, {
                jenis_produk_id: item.jenis_produk_id,
                type: typeof item.jenis_produk_id,
                modul: item.modul
            });
        });
    },
    { deep: true }
);

function removeFakturKerja(idx) {
    form.value.faktur_kerja.splice(idx, 1);
}

const totalFakturKerja = computed(() => {
    // Gunakan nilai total yang sudah diinput manual
    return form.value.faktur_kerja.reduce((sum, item) => {
        return sum + (Number(item.total) || 0);
    }, 0);
});

const ppnFakturKerja = computed(() => {
    return (totalFakturKerja.value * (Number(form.value.ppn_percent) || 0)) / 100;
});

const discountAmount = computed(() => {
    if (!form.value.discount_value || form.value.discount_value <= 0) return 0;
    if (form.value.discount_type === 'percentage') {
        return (totalFakturKerja.value * form.value.discount_value) / 100;
    }
    return form.value.discount_value;
});

const totalAfterDiscount = computed(() => {
    return totalFakturKerja.value - discountAmount.value;
});

const ppnAmount = computed(() => {
    return (totalAfterDiscount.value * (form.value.ppn_percent || 0)) / 100;
});

const grandTotalFakturKerja = computed(() => {
    return totalAfterDiscount.value + ppnAmount.value;
});

async function onPenawaranSelect(e) {
    try {
        console.log('Selected penawaran:', e.data);
        // Fetch detail penawaran termasuk termins
        const response = await axios.get(`/penawarans/${e.data.id}`);
        const detailPenawaran = response.data;
        if (!detailPenawaran) {
            console.error('No data received from API');
            return;
        }
        console.log('API Response:', response);
        console.log('Penawaran details:', detailPenawaran);
        console.log('Details array:', detailPenawaran.details);

        // Log each detail item untuk debugging
        if (Array.isArray(detailPenawaran.details)) {
            detailPenawaran.details.forEach((detail, index) => {
                console.log(`Detail item ${index + 1}:`, {
                    modul: detail.modul,
                    nama: detail.nama,
                    total: detail.total,
                    qty: detail.qty,
                    satuan: detail.satuan,
                    jenis_produk_id: detail.jenis_produk_id
                });
            });
        }

        console.log('Termins:', detailPenawaran.termins);

        if (!detailPenawaran) {
            console.error('No data received from API');
            return;
        }

        // Get client details if client_id exists
        let clientAddress = '';
        if (detailPenawaran.client?.id) {
            try {
                const clientResponse = await axios.get(`/clients/${detailPenawaran.client.id}`);
                clientAddress = clientResponse.data.domisili || '';
            } catch (clientErr) {
                console.error('Error fetching client details:', clientErr);
            }
        }

        // Update termins list - filter out already invoiced termins
        selectedPenawaranTermins.value = filterAvailableTermins(detailPenawaran.termins, form.value.termin);
        console.log('Filtered termins:', selectedPenawaranTermins.value);

        // Update form dengan data penawaran termasuk nilai diskon
        const mappedDetails = Array.isArray(detailPenawaran.details)
            ? detailPenawaran.details.map((detail, index) => ({
                  id: 0, // Set default id for new items
                  no: detail.no || index + 1,
                  penawaran_id: detailPenawaran.id,
                  modul: detail.nama || '',
                  qty: detail.qty?.toString() || '1.00',
                  satuan: detail.satuan || '',
                  total: detail.total || 0,
                  jenis_produk_id: detail.jenis_produk_id || null,
                  manualTotal: false
              }))
            : [];

        console.log('Mapped details:', mappedDetails);

        form.value = {
            ...form.value,
            penawaran_number: detailPenawaran.no_surat || '',
            client_name: detailPenawaran.client?.name || '',
            client_address: clientAddress || detailPenawaran.client_address || '',
            pic_name: detailPenawaran.pic_name || '',
            pic_phone: detailPenawaran.pic_phone || '',
            ppn_percent: detailPenawaran.ppn_percent || 11,
            tipe_jatuh_tempo: detailPenawaran.tipe_jatuh_tempo || 'hari',
            jatuh_tempo: detailPenawaran.jatuh_tempo_days || detailPenawaran.jatuh_tempo_date || null,
            client_id: detailPenawaran.client?.id || null,
            discount_type: detailPenawaran.discount_type || 'percentage',
            discount_value: parseFloat(detailPenawaran.discount_value) || 0,
            faktur_kerja: mappedDetails
                ? detailPenawaran.details.map((d) => {
                      console.log('Processing detail item:', d);
                      // Log more detail information
                      console.log({
                          modul: d.modul,
                          nama: d.nama,
                          jenis_produk_id: d.jenis_produk_id,
                          harga_satuan: d.harga_satuan,
                          total: d.total,
                          qty: d.qty,
                          satuan: d.satuan
                      });
                      return {
                          nama_produk: d.modul || d.nama_produk || '',
                          qty: parseFloat(d.qty) || 1,
                          satuan: d.satuan || '',
                          harga_satuan: parseFloat(d.harga_satuan) || parseFloat(d.total) / parseFloat(d.qty) || 0,
                          total: parseFloat(d.total) || 0,
                          jenis_produk_id: d.jenis_produk_id || null,
                          manualTotal: true // Set to true to preserve the total from API
                      };
                  })
                : []
        };

        // Simpan referensi penawaran yang dipilih
        selectedPenawaran.value = {
            id: detailPenawaran.id,
            number: detailPenawaran.no_surat,
            client_id: detailPenawaran.client?.id,
            client_name: detailPenawaran.client?.name || '',
            pic_name: detailPenawaran.pic_name || '',
            pic_phone: detailPenawaran.pic_phone || '',
            termin: detailPenawaran.termins?.[0]?.nama_termin || '',
            termin_id: detailPenawaran.termins?.[0]?.id || null
        };

        // Set termin default jika ada
        if (selectedPenawaranTermins.value.length > 0) {
            form.value.termin = selectedPenawaranTermins.value[0].nama_termin;
        }

        // Tutup modal setelah pemilihan
        showPenawaranModal.value = false;
        // Clear validation errors
        fieldErrors.value = {};
    } catch (err) {
        console.error('Error fetching penawaran detail:', err);
        errorMessage.value = 'Gagal mengambil detail penawaran';
    }
}

// Fungsi baru: fetch detail penawaran dan isi form saat klik "Pilih Data"
async function confirmPenawaran() {
    if (!selectedPenawaran.value) return;
    try {
        console.log('Confirming penawaran selection...');

        // Fetch detail penawaran termasuk termins
        const response = await axios.get(`/penawarans/${selectedPenawaran.value.id}`);
        const detailPenawaran = response.data;

        // Get client details if client_id exists
        let clientAddress = '';
        if (detailPenawaran.client?.id) {
            try {
                const clientResponse = await axios.get(`/clients/${detailPenawaran.client.id}`);
                clientAddress = clientResponse.data.domisili || '';
            } catch (clientErr) {
                console.error('Error fetching client details:', clientErr);
            }
        }

        // Update termins list - filter out already invoiced termins
        selectedPenawaranTermins.value = filterAvailableTermins(detailPenawaran.termins, form.value.termin);
        console.log('Filtered termins:', selectedPenawaranTermins.value);

        // Map details with proper ID handling
        const mappedDetails = Array.isArray(detailPenawaran.details)
            ? detailPenawaran.details.map((detail, index) => ({
                  id: 0, // Set default id for new items
                  no: detail.no || index + 1,
                  penawaran_id: detailPenawaran.id,
                  modul: detail.nama || '',
                  qty: detail.qty?.toString() || '1.00',
                  satuan: detail.satuan || '',
                  total: detail.total || 0,
                  jenis_produk_id: detail.jenis_produk_id || null,
                  manualTotal: false
              }))
            : [];

        console.log('Mapped details for confirmation:', mappedDetails);

        // Update form dengan data penawaran termasuk nilai diskon
        form.value = {
            ...form.value,
            penawaran_number: detailPenawaran.no_surat || '',
            termin: selectedPenawaranTermins.value?.[0]?.id || null, // Use ID from filtered termins
            client_name: detailPenawaran.client?.name || '',
            client_address: clientAddress || detailPenawaran.client_address || '',
            pic_name: detailPenawaran.pic_name || '',
            pic_phone: detailPenawaran.pic_phone || '',
            ppn_percent: detailPenawaran.ppn_percent || 11,
            tipe_jatuh_tempo: detailPenawaran.tipe_jatuh_tempo || 'hari',
            jatuh_tempo: detailPenawaran.jatuh_tempo_days || detailPenawaran.jatuh_tempo_date || null,
            client_id: detailPenawaran.client?.id || null,
            discount_type: detailPenawaran.discount_type || 'percentage',
            discount_value: parseFloat(detailPenawaran.discount_value) || 0,
            faktur_kerja: mappedDetails
                ? detailPenawaran.details.map((d) => {
                      console.log('Processing penawaran detail for faktur_kerja:', d);
                      return mapPenawaranDetailToFakturKerja(d);

                      // Include the id from penawaran detail and handle jenis_produk_id conversion
                      const detailId = d.id ? Number(d.id) : undefined;
                      const jenisProdukId = d.jenis_produk_id !== null && d.jenis_produk_id !== undefined ? Number(d.jenis_produk_id) : null;

                      console.log('Converted IDs:', {
                          detailId,
                          jenisProdukId,
                          originalJenisProdukId: d.jenis_produk_id
                      });

                      const detail = {
                          id: detailId,
                          nama_produk: d.modul || d.nama_produk || '',
                          qty: qty,
                          satuan: d.satuan || '',
                          harga_satuan: harga_satuan,
                          total: total,
                          jenis_produk_id: jenisProdukId,
                          manualTotal: true // Set to true to preserve the total from API
                      };
                      console.log('Processed detail:', detail);
                      return detail;
                  })
                : []
        };

        // Simpan referensi penawaran yang dipilih
        selectedPenawaran.value = {
            id: detailPenawaran.id,
            number: detailPenawaran.no_surat,
            client_id: detailPenawaran.client?.id,
            client_name: detailPenawaran.client?.name || '',
            pic_name: detailPenawaran.pic_name || '',
            pic_phone: detailPenawaran.pic_phone || '',
            termin: detailPenawaran.termins?.[0]?.nama_termin || '',
            termin_id: detailPenawaran.termins?.[0]?.id || null
        };

        // Set termin default jika ada
        if (selectedPenawaranTermins.value.length > 0) {
            form.value.termin = selectedPenawaranTermins.value[0].nama_termin;
        }

        // Tutup modal setelah pemilihan
        showPenawaranModal.value = false;
        // Clear validation errors
        fieldErrors.value = {};
    } catch (err) {
        console.error('Error fetching penawaran detail:', err);
        errorMessage.value = 'Gagal mengambil detail penawaran';
    }
}

function resetPenawaran() {
    form.value.penawaran_number = '';
    form.value.termin = '';
    form.value.client_name = '';
    form.value.client_address = '';
    form.value.pic_name = '';
    form.value.pic_phone = '';
    selectedPenawaran.value = null;
    selectedPenawaranTermins.value = [];
}

// Improved parseDate function untuk parsing ISO dates
function parseDate(dateString) {
    if (!dateString) return null;
    if (dateString instanceof Date && !isNaN(dateString.getTime())) {
        return dateString;
    }
    if (typeof dateString !== 'string') {
        // Try to coerce to string
        dateString = String(dateString);
    }
    // ISO 8601 or with timezone (2025-09-03T00:00:00.000Z or 2025-09-03T00:00:00.000000Z)
    if (/^\d{4}-\d{2}-\d{2}T/.test(dateString)) {
        // Handle 6 digit microsecond (000000Z) to 3 digit (000Z)
        let fixedDateString = dateString;
        const isoMicroMatch = dateString.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z)$/);
        if (isoMicroMatch) {
            // Remove last 3 digits before 'Z'
            fixedDateString = dateString.replace(/(\.\d{3})\d{3}(Z)/, '$1$2');
        }
        const d = new Date(fixedDateString);
        if (!isNaN(d.getTime())) return d;
    }
    // YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        const [year, month, day] = dateString.split('-').map(Number);
        const d = new Date(year, month - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    // DD-MM-YYYY
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
        const [day, month, year] = dateString.split('-').map(Number);
        const d = new Date(year, month - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    // DD/MM/YYYY
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
        const [day, month, year] = dateString.split('/').map(Number);
        const d = new Date(year, month - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    // Fallback: try new Date directly
    const fallback = new Date(dateString);
    if (!isNaN(fallback.getTime())) return fallback;
    console.warn('Failed to parse date:', dateString);
    return null;
}

// Helper to format Date to YYYY-MM-DD string
function formatDateYMD(date) {
    if (!date) return '';
    if (typeof date === 'string') {
        // If already in YYYY-MM-DD, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
        // Try parse string to Date
        date = parseDate(date);
    }
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function handleSubmit() {
    processing.value = true;
    fieldErrors.value = {};
    errorMessage.value = '';
    try {
        // Clear existing toasts
        toast.removeAllGroups();
        // Validate form
        const { errors, validationMessages } = validateForm();
        if (Object.keys(errors).length > 0) {
            fieldErrors.value = errors;
            errorMessage.value = 'Mohon lengkapi semua field yang wajib diisi';

            // Tampilkan toast untuk setiap pesan validasi
            validationMessages.forEach((message) => {
                toast.add({
                    severity: 'warn',
                    summary: 'Field Belum Lengkap',
                    detail: message,
                    life: 3000
                });
            });

            // Scroll ke error pertama
            const firstError = document.querySelector('.text-red-500');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        const clientId = id ? selectedPenawaran.value?.client_id || form.value.client_id : selectedPenawaran.value?.client_id;

        // Validate and prepare items data
        const itemsData = form.value.faktur_kerja.map((item, index) => {
            // Ensure jenis_produk_id is valid
            let jenis_produk_id = null;
            if (item.jenis_produk_id !== null && item.jenis_produk_id !== undefined && item.jenis_produk_id !== '') {
                jenis_produk_id = Number(item.jenis_produk_id);
                if (isNaN(jenis_produk_id) || jenis_produk_id <= 0) {
                    throw new Error(`Jenis modul tidak valid untuk item ${item.modul || `#${index + 1}`}`);
                }
            } else {
                throw new Error(`Jenis modul harus dipilih untuk item ${item.modul || `#${index + 1}`}`);
            }

            // Base item structure
            const itemPayload = {
                id: item.id, // Include the id from penawaran detail if it exists
                penawaran_id: item.penawaran_id, // Include penawaran_id
                no: index + 1,
                nama: item.modul,
                qty: Number(item.qty),
                satuan: item.satuan,
                total: Number(item.total),
                jenis_produk_id: jenis_produk_id
            };

            // Add id only for updates
            if (id && item.id) {
                itemPayload.id = item.id;
            }

            return itemPayload;
        });

        // Prepare base payload
        const basePayload = {
            tanggal_terbit: formatDateYMD(form.value.tanggal_terbit),
            no_invoice: form.value.invoice_number || undefined,
            client_id: clientId,
            client_name: form.value.client_name,
            client_pic: form.value.pic_name,
            client_phone: form.value.pic_phone,
            client_address: form.value.client_address,
            faktur_pajak: form.value.faktur_pajak,
            ppn_percent: form.value.ppn_percent,
            tipe_jatuh_tempo: form.value.tipe_jatuh_tempo,
            jatuh_tempo_days: form.value.tipe_jatuh_tempo === 'hari' ? parseInt(form.value.jatuh_tempo) : null,
            jatuh_tempo_date: form.value.tipe_jatuh_tempo === 'tanggal' && form.value.jatuh_tempo ? formatDateYMD(form.value.jatuh_tempo) : null,
            discount_type: form.value.discount_type,
            discount_value: form.value.discount_value
        };

        // Always include details field for both create and update
        basePayload.details = itemsData;

        // Add penawaran related fields if available
        if (selectedPenawaran.value) {
            basePayload.penawaran_id = selectedPenawaran.value.id;
            // Pastikan termin yang dipilih valid
            if (form.value.termin) {
                // form.value.termin sudah berupa ID
                basePayload.penawaran_termin_id = form.value.termin;
                console.log('Selected termin ID:', form.value.termin);
            }
        } // Add jatuh_tempo_id if termin is selected
        if (form.value.termin) {
            const selectedTermin = selectedPenawaranTermins.value.find((t) => t.id == form.value.termin);
            if (selectedTermin) {
                basePayload.jatuh_tempo_id = selectedTermin.id;
            }
        }

        // Submit the form
        let response;
        if (id) {
            response = await axios.put(`/invoices/${id}`, basePayload);
        } else {
            response = await axios.post('/invoices', basePayload);
        }

        // Show success message
        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: id ? 'Invoice berhasil diperbarui' : 'Invoice berhasil dibuat',
            life: 3000
        });

        // Navigate back to invoice list
        router.push({
            name: 'invoice_list',
            query: { success: 'true' }
        });
    } catch (err) {
        console.error('Error submitting form:', err);
        if (err.response?.data?.errors) {
            fieldErrors.value = err.response.data.errors;
        } else {
            const errorMsg = err.response?.data?.message || 'Terjadi kesalahan saat menyimpan data';
            errorMessage.value = errorMsg;
            toast.add({
                severity: 'error',
                summary: 'Error',
                detail: errorMsg,
                life: 5000
            });
        }
        const firstError = document.querySelector('.text-red-500');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
        processing.value = false;
    }
}
</script>

<style scoped>
.required {
    position: relative;
}
.required::after {
    content: ' *';
    color: #ef4444;
    font-weight: bold;
}

/* Custom styling untuk input dalam table */
.p-inputtext.border-0 {
    box-shadow: none !important;
    padding: 8px;
}

.p-inputtext.border-0:focus {
    border: 1px solid #22c55e !important;
    box-shadow: 0 0 0 1px #22c55e !important;
}

/* Styling untuk penawaran modal input readonly */
.p-inputtext[readonly] {
    background-color: #f9fafb !important;
    cursor: pointer;
}

/* Dark mode untuk readonly inputs */
.dark .p-inputtext[readonly] {
    background-color: #374151 !important;
    color: #d1d5db !important;
}

/* Force dark mode styling untuk PrimeVue components */
:global(.dark) .p-inputtext {
    background-color: #1f2937 !important;
    border-color: #4b5563 !important;
    color: #f9fafb !important;
}

:global(.dark) .p-inputtext[readonly] {
    background-color: #374151 !important;
    color: #d1d5db !important;
}

:global(.dark) .p-inputtext:focus {
    background-color: #1f2937 !important;
    border-color: #10b981 !important;
    box-shadow: 0 0 0 1px #10b981 !important;
}

/* Card hover effects */
.bg-white.dark\\:bg-gray-800 {
    transition: all 0.3s ease;
}

.bg-white.dark\\:bg-gray-800:hover {
    box-shadow:
        0 4px 6px -1px rgba(0, 0, 0, 0.1),
        0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

/* Smooth transitions */
* {
    transition:
        border-color 0.2s ease,
        box-shadow 0.2s ease;
}

/* Custom hijau muda for info buttons (PrimeVue .p-button-info) */
.p-button-info,
.p-button.p-button-info,
.p-button.p-button-info:enabled {
    background: #4ade80 !important;
    border-color: #4ade80 !important;
    color: #fff !important;
}
.p-button-info:hover,
.p-button.p-button-info:hover:enabled {
    background: #22c55e !important;
    border-color: #22c55e !important;
}

/* Custom hijau muda for icon-only buttons */
.p-button-icon-only,
.p-button.p-button-icon-only {
    background: #4ade80 !important;
    border-color: #4ade80 !important;
    color: #fff !important;
}
.p-button-icon-only:hover,
.p-button.p-button-icon-only:hover:enabled {
    background: #22c55e !important;
    border-color: #22c55e !important;
}
</style>
