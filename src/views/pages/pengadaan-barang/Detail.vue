<template>
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
        <div class="max-w-6xl mx-auto">
            <!-- Header -->
            <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white mb-1">Detail Pengadaan Barang</h1>
                        <p class="text-gray-600 dark:text-gray-300">Informasi lengkap pengadaan barang</p>
                    </div>
                    <Tag :value="getStatusLabel(data?.status || 'DRAFT')" :severity="getStatusSeverity(data?.status)" />
                </div>
            </div>

            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-200 p-4 rounded-lg mb-6 flex items-center">
                <i class="pi pi-exclamation-circle mr-3"></i>
                {{ errorMessage }}
            </div>

            <div v-else-if="data" class="space-y-6">
                <!-- Basic Info -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h2 class="text-lg font-medium text-gray-900 dark:text-white mb-6 pb-2 border-b border-gray-100 dark:border-gray-700">Informasi Pengadaan</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Nomor Pengadaan Barang</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ data.no_pengadaan || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Tanggal</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ formatDate(data.tanggal) }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Pemohon</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ data.pemohon?.name || data.pemohon || '-' }}</div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Departemen</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">{{ data.departemen?.name || data.departemen || '-' }}</div>
                        </div>

                        <div class="space-y-2 col-span-1 md:col-span-2 lg:col-span-3">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Keterangan Tujuan & Sifat Pengadaan</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.keterangan_tujuan || '-' }} <br /><small class="text-gray-500 dark:text-gray-400">Sifat: {{ data.sifat_pengadaan || '-' }}</small>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Detail table -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 dark:from-gray-800 to-white">
                        <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-100">Detail Pengeluaran Biaya</h2>
                    </div>

                    <div class="overflow-x-auto">
                        <!-- Desktop Header -->
                        <div class="hidden lg:grid lg:grid-cols-12 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 font-semibold text-sm tracking-wide dark:from-green-700 dark:to-green-800">
                            <div class="col-span-1 text-center">No.</div>
                            <div class="col-span-2">Kategori</div>
                            <div class="col-span-2">Jenis & Deskripsi</div>
                            <div class="col-span-1 text-center">Harga Satuan</div>
                            <div class="col-span-1 text-center">Jumlah</div>
                            <div class="col-span-1 text-center">Satuan</div>
                            <div class="col-span-1 text-right">Total Biaya</div>
                            <div class="col-span-1 text-center">Status</div>
                            <div class="col-span-2 text-center">Aksi Validasi</div>
                        </div>

                        <div class="divide-y divide-gray-100 dark:divide-gray-700">
                            <div v-for="(item, idx) in data.details" :key="idx" class="transition-all duration-200 hover:bg-green-50 dark:hover:bg-gray-700 group">
                                <!-- Desktop Layout -->
                                <div class="hidden lg:grid lg:grid-cols-12 px-6 py-4 items-center">
                                    <div class="col-span-1 text-center font-medium text-gray-700 dark:text-gray-300">{{ idx + 1 }}</div>
                                    <div class="col-span-2">
                                        <span class="font-medium text-gray-900 dark:text-gray-100">{{ item.kategori || '-' }}</span>
                                    </div>
                                    <div class="col-span-2">
                                        <div class="space-y-1">
                                            <div class="font-semibold text-gray-900 dark:text-gray-100">{{ item.jenis || item.nama_biaya || '-' }}</div>
                                            <div class="text-sm text-gray-500 dark:text-gray-400 leading-tight">{{ item.deskripsi || '-' }}</div>
                                        </div>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="font-medium text-gray-900 dark:text-gray-100">{{ formatCurrency(item.raw?.harga || 0) }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="font-medium text-blue-600 dark:text-blue-400">{{ item.jumlah || '-' }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <span class="text-gray-600 dark:text-gray-400">{{ item.satuan || '-' }}</span>
                                    </div>
                                    <div class="col-span-1 text-right">
                                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(item.total_biaya) }}</span>
                                    </div>
                                    <div class="col-span-1 text-center">
                                        <Tag :value="getItemStatusLabel(item)" :severity="getItemStatusSeverity(item)" class="text-xs" />
                                    </div>
                                    <div class="col-span-2 text-center">
                                        <!-- Tombol Validasi Per Item -->
                                        <div v-if="canProcessItem(item)" class="flex gap-1 justify-center flex-wrap">
                                            <Button icon="pi pi-check" size="small" severity="success" :loading="processingItemAction[idx] === 'approve'" @click="confirmItemAction(idx, item, 'approve')" title="Setujui" class="p-button-sm" />
                                            <Button icon="pi pi-times" size="small" severity="danger" :loading="processingItemAction[idx] === 'reject'" @click="confirmItemAction(idx, item, 'reject')" title="Tolak" class="p-button-sm" />
                                            <Button
                                                icon="pi pi-clock"
                                                size="small"
                                                severity="warn"
                                                :loading="processingItemAction[idx] === 'postpone'"
                                                @click="confirmItemAction(idx, item, 'postpone')"
                                                title="Tunda"
                                                class="p-button-sm btn-postpone-small"
                                            />
                                        </div>
                                        <!-- Tombol Transfer (hanya jika sudah DISETUJUI dan BELUM ditransfer) -->
                                        <div v-else-if="canTransferItem(item) && !isTransferred(item)" class="flex gap-1 justify-center">
                                            <Button icon="pi pi-send" size="small" severity="info" :loading="processingItemAction[idx] === 'transfer'" @click="confirmItemAction(idx, item, 'transfer')" title="Transfer" class="p-button-sm" />
                                        </div>
                                        <!-- Status Sudah Ditransfer dengan tombol lihat bukti -->
                                        <div v-else-if="isTransferred(item)" class="space-y-2">
                                            <div class="flex items-center justify-center gap-2">
                                                <i class="pi pi-check-circle text-green-600 dark:text-green-400"></i>
                                                <span class="text-sm font-medium text-green-600 dark:text-green-400">Sudah Ditransfer</span>
                                            </div>
                                            <Button icon="pi pi-file" size="small" severity="secondary" @click="showTransferEvidenceDialog(item)" label="Lihat Bukti" class="p-button-sm w-full" />
                                        </div>
                                        <span v-else class="text-xs text-gray-500 dark:text-gray-400"> Sudah divalidasi </span>
                                    </div>
                                </div>

                                <!-- Mobile Layout -->
                                <div class="lg:hidden p-4 space-y-3">
                                    <div class="flex justify-between items-start">
                                        <span class="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">#{{ idx + 1 }}</span>
                                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(item.total_biaya) }}</span>
                                    </div>

                                    <div class="space-y-2">
                                        <div>
                                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Kategori</span>
                                            <div class="font-medium text-gray-900 dark:text-gray-100">{{ item.kategori || '-' }}</div>
                                        </div>

                                        <div>
                                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Jenis & Deskripsi</span>
                                            <div class="font-semibold text-gray-900 dark:text-gray-100">{{ item.jenis || item.nama_biaya || '-' }}</div>
                                            <div class="text-sm text-gray-500 dark:text-gray-400">{{ item.deskripsi || '-' }}</div>
                                        </div>

                                        <div class="grid grid-cols-2 gap-4 pt-2">
                                            <div>
                                                <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Harga Satuan</span>
                                                <div class="font-medium text-gray-900 dark:text-gray-100">{{ formatCurrency(item.raw?.harga || 0) }}</div>
                                            </div>
                                            <div>
                                                <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Jumlah</span>
                                                <div class="font-medium text-blue-600 dark:text-blue-400">{{ item.jumlah || '-' }} {{ item.satuan || '' }}</div>
                                            </div>
                                        </div>

                                        <div class="pt-2 border-t border-gray-200 dark:border-gray-600">
                                            <div class="flex justify-between items-center mb-2">
                                                <span class="text-xs text-gray-500 dark:text-gray-400">Status</span>
                                                <Tag :value="getItemStatusLabel(item)" :severity="getItemStatusSeverity(item)" class="text-xs" />
                                            </div>

                                            <!-- Tombol Validasi Mobile -->
                                            <div v-if="canProcessItem(item)" class="grid grid-cols-2 gap-2 mt-3">
                                                <Button label="Setujui" icon="pi pi-check" size="small" severity="success" :loading="processingItemAction[idx] === 'approve'" @click="confirmItemAction(idx, item, 'approve')" class="w-full" />
                                                <Button label="Tolak" icon="pi pi-times" size="small" severity="danger" :loading="processingItemAction[idx] === 'reject'" @click="confirmItemAction(idx, item, 'reject')" class="w-full" />
                                                <Button
                                                    label="Tunda"
                                                    icon="pi pi-clock"
                                                    size="small"
                                                    severity="warn"
                                                    :loading="processingItemAction[idx] === 'postpone'"
                                                    @click="confirmItemAction(idx, item, 'postpone')"
                                                    class="w-full btn-postpone-small"
                                                />
                                            </div>
                                            <!-- Tombol Transfer Mobile (hanya jika sudah DISETUJUI dan BELUM ditransfer) -->
                                            <div v-else-if="canTransferItem(item) && !isTransferred(item)" class="mt-3">
                                                <Button label="Transfer" icon="pi pi-send" size="small" severity="info" :loading="processingItemAction[idx] === 'transfer'" @click="confirmItemAction(idx, item, 'transfer')" class="w-full" />
                                            </div>
                                            <!-- Status Sudah Ditransfer dengan tombol lihat bukti Mobile -->
                                            <div v-else-if="isTransferred(item)" class="mt-3 space-y-2">
                                                <div class="flex items-center justify-center gap-2 mb-2">
                                                    <i class="pi pi-check-circle text-green-600 dark:text-green-400"></i>
                                                    <span class="text-sm font-medium text-green-600 dark:text-green-400">Sudah Ditransfer</span>
                                                </div>
                                                <Button label="Lihat Bukti" icon="pi pi-file" size="small" severity="secondary" @click="showTransferEvidenceDialog(item)" class="w-full" />
                                            </div>
                                            <div v-else class="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">Item sudah divalidasi</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!data.details || data.details.length === 0" class="flex flex-col items-center justify-center py-16 px-6">
                            <div class="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                                <svg class="w-8 h-8 text-gray-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                                    />
                                </svg>
                            </div>
                            <p class="text-gray-500 dark:text-gray-300 font-medium">Belum ada detail pengeluaran</p>
                        </div>
                    </div>

                    <!-- Summary -->
                    <div class="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                        <div class="flex justify-between items-center px-6 py-3 border-b border-gray-200 dark:border-gray-700">
                            <span class="text-gray-700 dark:text-gray-300 font-medium">Total Keseluruhan</span>
                            <span class="text-gray-900 dark:text-gray-100 font-semibold text-lg">{{ formatCurrency(data.total || computeTotal()) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-center gap-3">
                        <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.push({ name: 'pengadaan-barang-list' })" />

                        <!-- <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-file-excel" label="Export Excel" severity="success" @click="exportExcel(data.id)" :loading="exportLoading" />
                            <Button type="button" icon="pi pi-file-pdf" label="Export PDF" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />
                        </div> -->
                    </div>
                </div>
            </div>

            <div v-else class="flex items-center justify-center py-20">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-4xl text-primary-500 mb-3"></i>
                    <p class="text-gray-600 dark:text-gray-300">Memuat data pengadaan...</p>
                </div>
            </div>
        </div>

        <!-- Transfer Dialog -->
        <Dialog v-model:visible="showTransferDialog" :style="{ width: '600px' }" header="Form Transfer" :modal="true" :closable="true" :draggable="false">
            <div class="space-y-4">
                <div>
                    <p class="mb-3 text-gray-700 dark:text-gray-300">
                        <strong>{{ selectedItem?.jenis || selectedItem?.nama_biaya || '-' }}</strong>
                    </p>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Total Biaya: <strong>{{ formatCurrency(selectedItem?.total_biaya || 0) }}</strong>
                    </p>
                </div>

                <div class="space-y-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"> Nominal Transfer <span class="text-red-500">*</span> </label>
                    <InputNumber
                        v-model="transferForm.nominal"
                        :min="0"
                        :max="selectedItem?.total_biaya || 0"
                        mode="currency"
                        currency="IDR"
                        locale="id-ID"
                        :maxFractionDigits="0"
                        :minFractionDigits="0"
                        useGrouping="true"
                        class="w-full"
                        placeholder="Masukkan nominal transfer"
                    />
                    <small class="text-gray-500 dark:text-gray-400"> Maksimal: {{ formatCurrency(selectedItem?.total_biaya || 0) }} </small>
                </div>

                <!-- âœ… TAMBAHKAN: COA Selection untuk Transfer -->
                <div class="space-y-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"> COA Transfer (Kredit) <span class="text-red-500">*</span> </label>
                    <div class="flex gap-2">
                        <InputText v-model="transferCoaName" placeholder="Pilih COA untuk transfer" readonly class="flex-1" />
                        <Button icon="pi pi-search" @click="openTransferCoaModal" severity="info" />
                    </div>
                    <small class="text-gray-500 dark:text-gray-400"> COA ini akan menjadi KREDIT di jurnal transfer </small>
                </div>

                <div class="space-y-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"> Bukti Transfer <span class="text-red-500">*</span> </label>
                    <FileUpload name="bukti_transfer" :auto="false" :multiple="true" accept="image/*,.pdf" :maxFileSize="5000000" @select="onTransferFileSelect" chooseLabel="Pilih File" class="w-full file-upload-custom">
                        <template #header="{ chooseCallback }">
                            <div class="flex items-center gap-2">
                                <Button icon="pi pi-folder-open" label="Pilih File" @click="chooseCallback()" severity="info" size="small" />
                            </div>
                        </template>
                        <template #content></template>
                        <template #empty>
                            <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada file dipilih</p>
                        </template>
                    </FileUpload>
                    <div v-if="transferForm.bukti_transfer && transferForm.bukti_transfer.length > 0" class="mt-3 space-y-2">
                        <div v-for="(file, idx) in transferForm.bukti_transfer" :key="idx" class="p-2 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800 flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-check-circle text-green-700 dark:text-green-300"></i>
                                <div>
                                    <p class="text-sm text-green-700 dark:text-green-300 font-medium">{{ file.name }}</p>
                                    <p class="text-xs text-green-600 dark:text-green-400">{{ formatFileSize(file.size) }}</p>
                                </div>
                            </div>
                            <Button icon="pi pi-trash" severity="danger" text size="small" @click="removeTransferFile(idx)" />
                        </div>
                    </div>
                    <small class="text-gray-500 dark:text-gray-400"> Format: PDF, JPG, PNG. Maksimal 5MB per file </small>
                </div>
            </div>

            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="closeTransferDialog" severity="secondary" />
                <Button label="Ya, Transfer" icon="pi pi-send" severity="info" :loading="processingTransfer" @click="submitTransfer" autofocus />
            </template>
        </Dialog>

        <Dialog v-model:visible="showTransferCoaModal" :style="{ width: '800px' }" header="Pilih COA untuk Transfer" :modal="true">
            <div>
                <div class="flex justify-between items-center mb-4">
                    <div class="flex items-center gap-2">
                        <span>Show</span>
                        <Dropdown v-model="coaRowsPerPage" :options="[5, 10, 25, 50]" class="w-20" />
                        <span>entries</span>
                    </div>
                    <InputText v-model="coaSearchQuery" placeholder="Search COA..." class="w-60" />
                </div>

                <DataTable
                    :value="coaListForTransfer"
                    :paginator="true"
                    :rows="coaRowsPerPage"
                    :totalRecords="coaTotalForTransfer"
                    :loading="coaLoadingForTransfer"
                    @page="onCoaPageForTransfer"
                    :lazy="true"
                    selectionMode="single"
                    v-model:selection="selectedTransferCoa"
                    @rowSelect="onTransferCoaRowSelect"
                >
                    <Column field="no" header="No." style="width: 80px">
                        <template #body="slotProps">
                            {{ slotProps.index + 1 + coaPageForTransfer * coaRowsPerPage }}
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
                    <Button label="Tutup" @click="showTransferCoaModal = false" severity="secondary" />
                    <Button label="Pilih COA" @click="confirmTransferCoa" :disabled="!selectedTransferCoa" />
                </div>
            </div>
        </Dialog>

        <!-- Transfer Evidence Dialog -->
        <Dialog v-model:visible="showTransferEvidenceModal" :style="{ width: '600px', maxHeight: '80vh' }" header="Bukti Transfer" :modal="true" :closable="true" :draggable="false">
            <div class="space-y-4 max-h-[70vh] overflow-y-auto">
                <div v-if="selectedTransferEvidenceItem" class="space-y-3">
                    <div>
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">Item</p>
                        <p class="font-medium text-gray-900 dark:text-gray-100">
                            {{ selectedTransferEvidenceItem?.jenis || selectedTransferEvidenceItem?.nama_biaya || '-' }}
                        </p>
                    </div>

                    <div>
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">Nominal Transfer</p>
                        <p class="font-medium text-gray-900 dark:text-gray-100">
                            {{ formatCurrency(selectedTransferEvidenceItem?.raw?.transfer_nominal || 0) }}
                        </p>
                    </div>

                    <div>
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">Bukti Transfer</p>
                        <div v-if="getTransferProofFiles(selectedTransferEvidenceItem).length > 0" class="space-y-3">
                            <div v-for="(file, idx) in getTransferProofFiles(selectedTransferEvidenceItem)" :key="idx" class="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
                                <!-- Preview untuk gambar -->
                                <div v-if="isImageFile(file)" class="p-3">
                                    <img :src="`${systemAssetsUrl}/${file}`" :alt="file.split('/').pop()" class="w-full rounded border border-gray-200 dark:border-gray-700 max-h-96 object-contain" @error="onImageLoadError" />
                                </div>

                                <!-- Info file -->
                                <div class="p-3 border-t border-gray-200 dark:border-gray-700">
                                    <div class="flex items-center justify-between">
                                        <div class="flex items-center gap-2 flex-1 min-w-0">
                                            <i v-if="isImageFile(file)" class="pi pi-image text-blue-600 dark:text-blue-400"></i>
                                            <i v-else class="pi pi-file text-gray-600 dark:text-gray-400"></i>
                                            <div class="flex-1 min-w-0">
                                                <p class="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                                    {{ file.split('/').pop() }}
                                                </p>
                                                <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                    {{ file }}
                                                </p>
                                            </div>
                                        </div>
                                        <a :href="`/storage/${file}`" :download="file.split('/').pop()" class="ml-2 flex-shrink-0">
                                            <Button icon="pi pi-download" severity="secondary" text size="small" title="Download" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div v-else class="p-3 bg-gray-50 dark:bg-gray-700 rounded text-sm text-gray-600 dark:text-gray-400">Tidak ada bukti transfer</div>
                    </div>
                </div>
            </div>

            <template #footer>
                <Button label="Tutup" icon="pi pi-times" severity="secondary" @click="showTransferEvidenceModal = false" />
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import apiClient from '@/axios';
import { useLayout } from '@/layout/composables/layout';
import { PengadaanService } from '@/service/PengadaanService';
import axios from 'axios';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Dropdown from 'primevue/dropdown';
import FileUpload from 'primevue/fileupload';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const systemAssetsUrl = import.meta.env.VITE_API_SYSTEM_ASSETS_URL;
const router = useRouter();
const route = useRoute();
const toast = useToast();
const id = route.params?.id;
const errorMessage = ref('');
const data = ref(null);
const processingItemAction = ref({});
const processingTransfer = ref(false);
const selectedItem = ref(null);
const transferCoaName = ref('');
const showTransferCoaModal = ref(false);
const coaListForTransfer = ref([]);
const coaTotalForTransfer = ref(0);
const coaLoadingForTransfer = ref(false);
const coaPageForTransfer = ref(0);
const coaRowsPerPage = ref(10);
const coaSearchQuery = ref('');
const selectedTransferCoa = ref(null);

// Dialog state untuk transfer
const showTransferDialog = ref(false);
const transferForm = ref({
    nominal: 0,
    bukti_transfer: [],
    transfer_coa_id: null
});

// Dialog state untuk view transfer evidence
const showTransferEvidenceModal = ref(false);
const selectedTransferEvidenceItem = ref(null);

const { isDarkTheme } = useLayout();

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const openTransferCoaModal = () => {
    selectedTransferCoa.value = null;
    showTransferCoaModal.value = true;
    fetchCoaListForTransfer();
};

const fetchCoaListForTransfer = async (page = 0, search = '') => {
    coaLoadingForTransfer.value = true;
    try {
        const response = await apiClient.get(`${baseUrl}/accounts`, {
            params: {
                search: search,
                page: page + 1,
                rows: coaRowsPerPage.value,
                active: 1
            }
        });
        coaListForTransfer.value = response.data.data || [];
        coaTotalForTransfer.value = response.data.total || coaListForTransfer.value.length;
    } catch (e) {
        console.error('Error loading COA:', e);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar COA',
            life: 3000
        });
        coaListForTransfer.value = [];
        coaTotalForTransfer.value = 0;
    } finally {
        coaLoadingForTransfer.value = false;
    }
};

const onCoaPageForTransfer = (event) => {
    coaPageForTransfer.value = event.page;
    fetchCoaListForTransfer(coaPageForTransfer.value, coaSearchQuery.value);
};

const onTransferCoaRowSelect = (event) => {
    selectedTransferCoa.value = event.data;
};

const confirmTransferCoa = () => {
    if (selectedTransferCoa.value) {
        transferForm.value.transfer_coa_id = selectedTransferCoa.value.id;
        transferCoaName.value = selectedTransferCoa.value.name;
        showTransferCoaModal.value = false;
        selectedTransferCoa.value = null;
    }
};

watch(coaSearchQuery, (val) => {
    coaPageForTransfer.value = 0;
    fetchCoaListForTransfer(coaPageForTransfer.value, val);
});

const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
};

const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const getStatusLabel = (status) => {
    // Cek apakah semua item sudah tervalidasi
    if (data.value && data.value.details && data.value.details.length > 0) {
        const allValidated = data.value.details.every((item) => {
            if (!item || !item.raw) return false;
            const raw = item.raw;
            // Item dianggap tervalidasi jika ada salah satu status dari role manapun
            return raw.bod_status || raw.finance_status || raw.pic_status;
        });

        return allValidated ? 'TERVALIDASI' : 'BELUM DIVALIDASI';
    }

    // Fallback jika tidak ada details
    const s = String(status || '').toLowerCase();
    if (s.includes('validat') || s === 'validated') return 'TERVALIDASI';
    return 'BELUM DIVALIDASI';
};

const getStatusSeverity = (status) => {
    // Cek status berdasarkan validasi item
    if (data.value && data.value.details && data.value.details.length > 0) {
        const allValidated = data.value.details.every((item) => {
            if (!item || !item.raw) return false;
            const raw = item.raw;
            return raw.bod_status || raw.finance_status || raw.pic_status;
        });

        return allValidated ? 'success' : 'secondary';
    }

    const s = String(status || '').toLowerCase();
    if (s.includes('validat') || s === 'validated') return 'success';
    return 'secondary';
};
const getItemStatusLabel = (item) => {
    if (!item || !item.raw) return 'BELUM';
    const raw = item.raw;

    if (raw.bod_status) {
        if (raw.bod_status === 'setujui') return 'DISETUJUI';
        if (raw.bod_status === 'tolak') return 'DITOLAK';
        if (raw.bod_status === 'tunda') return 'DITUNDA';
        if (raw.bod_status === 'transfer') return 'DITRANSFER';
    }
    if (raw.finance_status) {
        if (raw.finance_status === 'setujui') return 'DISETUJUI';
        if (raw.finance_status === 'tolak') return 'DITOLAK';
        if (raw.finance_status === 'tunda') return 'DITUNDA';
        if (raw.finance_status === 'transfer') return 'DITRANSFER';
    }
    if (raw.pic_status) {
        if (raw.pic_status === 'setujui') return 'DISETUJUI';
        if (raw.pic_status === 'tolak') return 'DITOLAK';
        if (raw.pic_status === 'tunda') return 'DITUNDA';
        if (raw.pic_status === 'transfer') return 'DITRANSFER';
    }
    return 'BELUM';
};

const getItemStatusSeverity = (item) => {
    const label = getItemStatusLabel(item);
    if (label.includes('DISETUJUI')) return 'success';
    if (label.includes('DITOLAK')) return 'danger';
    if (label.includes('DITUNDA')) return 'warn';
    if (label.includes('DITRANSFER')) return 'info';
    return 'secondary';
};

const computeTotal = () => {
    if (!data.value || !data.value.details) return 0;
    return data.value.details.reduce((sum, it) => sum + (Number(it.total_biaya) || 0), 0);
};

const canProcessItem = (item) => {
    if (!item || !item.raw) return false;

    const raw = item.raw;
    const statusLabel = getItemStatusLabel(item);

    // Jika sudah ada status (selain BELUM), berarti sudah divalidasi
    if (statusLabel !== 'BELUM') return false;

    // Cek apakah sudah ada validasi dari salah satu role
    if (raw.bod_status || raw.finance_status || raw.pic_status) return false;

    return true;
};

const canTransferItem = (item) => {
    if (!item || !item.raw) return false;

    const statusLabel = getItemStatusLabel(item);

    // Transfer hanya bisa dilakukan jika item sudah DISETUJUI (approved)
    return statusLabel === 'DISETUJUI';
};

const isTransferred = (item) => {
    if (!item || !item.raw) return false;
    return item.raw.transfer_status === 'transfer';
};

const getTransferProofFiles = (item) => {
    if (!item || !item.raw || !item.raw.bukti_transfer) return [];
    try {
        const files = JSON.parse(item.raw.bukti_transfer);
        return Array.isArray(files) ? files : [];
    } catch (e) {
        console.error('Error parsing transfer proof files:', e);
        return [];
    }
};

const isImageFile = (filePath) => {
    if (!filePath) return false;
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    const extension = filePath.split('.').pop().toLowerCase();
    return imageExtensions.includes(extension);
};

const showTransferEvidenceDialog = (item) => {
    selectedTransferEvidenceItem.value = item;
    showTransferEvidenceModal.value = true;
};

const onImageLoadError = (e) => {
    console.error('Image load error for:', e.target.src);
    e.target.style.display = 'none';
};

const getActionLabel = (action) => {
    const actionMap = {
        approve: 'menyetujui',
        reject: 'menolak',
        postpone: 'menunda',
        transfer: 'mentransfer'
    };
    return actionMap[action] || action;
};

// Langsung proses aksi tanpa dialog konfirmasi
const confirmItemAction = (index, item, action) => {
    if (action === 'transfer') {
        // Untuk transfer, simpan selectedItem dan buka dialog transfer
        selectedItem.value = item;
        showTransferDialog.value = true;
    } else {
        // Untuk aksi lain, proses langsung tanpa dialog
        handleItemAction(index, item, action);
    }
};

// ✅ PERBAIKAN: Method untuk validasi PER ITEM (bukan keseluruhan)
const handleItemAction = async (index, item, action) => {
    if (!item || !item.raw || !item.raw.id) {
        toast.add({
            severity: 'warn',
            summary: 'Peringatan',
            detail: 'Data item tidak valid',
            life: 3000
        });
        return;
    }

    processingItemAction.value[index] = action;

    try {
        let response;
        const payload = {
            user_id: 28,
            detail_id: item.raw.id // ID dari detail item
        };

        console.log(`Processing ${action} for item ID:`, item.raw.id);

        // ✅ GUNAKAN method Detail untuk validasi per item
        switch (action) {
            case 'approve':
                response = await PengadaanService.approveDetail(data.value.id, payload);
                break;
            case 'reject':
                response = await PengadaanService.rejectDetail(data.value.id, payload);
                break;
            case 'postpone':
                response = await PengadaanService.postponeDetail(data.value.id, payload);
                break;
            case 'transfer':
                response = await PengadaanService.transferDetail(data.value.id, payload);
                break;
            default:
                throw new Error('Invalid action');
        }

        if (response?.data?.status === 200 || response?.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: `Item berhasil ${getActionLabel(action)}`,
                life: 3000
            });

            // Reload data setelah 1 detik
            setTimeout(() => loadData(), 1000);
        } else {
            throw new Error('Unexpected response');
        }
    } catch (err) {
        console.error(`${action} item error:`, err);

        // Tampilkan error lebih detail
        const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || `Gagal ${getActionLabel(action)} item`;

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
            life: 5000
        });
    } finally {
        delete processingItemAction.value[index];
    }
};

const onTransferFileSelect = (event) => {
    if (event.files && event.files.length > 0) {
        // Tambahkan file baru ke array
        transferForm.value.bukti_transfer = Array.from(event.files);
    }
};

const removeTransferFile = (index) => {
    transferForm.value.bukti_transfer.splice(index, 1);
};

const closeTransferDialog = () => {
    showTransferDialog.value = false;
    transferForm.value = {
        nominal: 0,
        bukti_transfer: [],
        transfer_coa_id: null
    };
    transferCoaName.value = '';
};

const submitTransfer = async () => {
    // Validasi nominal
    if (!transferForm.value.nominal || transferForm.value.nominal <= 0) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Nominal transfer harus lebih dari 0',
            life: 3000
        });
        return;
    }

    if (transferForm.value.nominal > (selectedItem.value?.total_biaya || 0)) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Nominal transfer tidak boleh melebihi total biaya',
            life: 3000
        });
        return;
    }

    // âœ… TAMBAHKAN: Validasi COA transfer
    if (!transferForm.value.transfer_coa_id) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Silakan pilih COA untuk transfer',
            life: 3000
        });
        return;
    }

    if (!transferForm.value.bukti_transfer || transferForm.value.bukti_transfer.length === 0) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Minimal 1 file bukti transfer harus diupload',
            life: 3000
        });
        return;
    }

    processingTransfer.value = true;

    try {
        // Step 1: Transfer di system-diantara (localhost:8001)
        const formData = new FormData();
        formData.append('detail_id', selectedItem.value.raw.id);
        formData.append('nominal_transfer', transferForm.value.nominal);

        transferForm.value.bukti_transfer.forEach((file, index) => {
            formData.append(`bukti_transfer[${index}]`, file);
        });

        const transferResponse = await PengadaanService.transferDetailWithFile(data.value.id, formData);

        if (transferResponse?.data?.status !== 200 && transferResponse?.status !== 200) {
            throw new Error('Transfer gagal');
        }

        // Step 2: Generate transfer journal di accounting-diantara-back (localhost:8000)
        // ✅ UPDATED: Sertakan transfer_coa_id
        const journalPayload = {
            pengadaan_id: data.value.id,
            detail_id: selectedItem.value.raw.id,
            transfer_nominal: transferForm.value.nominal,
            transfer_coa_id: transferForm.value.transfer_coa_id // ✅ User-selected COA
        };

        const journalResponse = await axios.post(`${baseUrl}/pengadaan-barang/${data.value.id}/detail/generate-transfer-journal`, journalPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        });

        if (journalResponse?.data?.success || journalResponse?.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Transfer berhasil dan jurnal otomatis dibuat',
                life: 3000
            });

            closeTransferDialog();
            setTimeout(() => loadData(), 1000);
        } else {
            throw new Error('Gagal membuat journal transfer');
        }
    } catch (err) {
        console.error('Transfer error:', err);
        const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Gagal mentransfer item';

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
            life: 5000
        });
    } finally {
        processingTransfer.value = false;
    }
};

const loadData = async () => {
    if (!id) return;
    try {
        const response = await PengadaanService.get(id);
        data.value = response.data || response;
    } catch (error) {
        console.error('Error loading pengadaan:', error);
        errorMessage.value = 'Gagal memuat data pengadaan';
    }
};

// const exportPDF = async (id) => {
//     try {
//         exportLoading.value = true;
//         const response = await PengadaanService.exportPdf(id);

//         const blob = new Blob([response.data || response], { type: 'application/pdf' });
//         const fileURL = window.URL.createObjectURL(blob);
//         const sanitized = (data.value.no_pengadaan || `pengadaan-${id}`).replace(/[/\\:*?"<>|]/g, '-');
//         const link = document.createElement('a');
//         link.href = fileURL;
//         link.download = `pengadaan-${sanitized}.pdf`;
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//         window.URL.revokeObjectURL(fileURL);

//         toast.add({ severity: 'success', summary: 'Berhasil', detail: 'PDF berhasil di-export', life: 3000 });
//     } catch (error) {
//         console.error('Error exporting PDF:', error);
//         toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengexport PDF', life: 5000 });
//     } finally {
//         exportLoading.value = false;
//     }
// };

// const exportExcel = async (id) => {
//     try {
//         exportLoading.value = true;
//         const response = await PengadaanService.exportExcel(id);

//         const blob = new Blob([response.data || response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
//         const fileURL = window.URL.createObjectURL(blob);
//         const sanitized = (data.value.no_pengadaan || `pengadaan-${id}`).replace(/[/\\:*?"<>|]/g, '-');
//         const link = document.createElement('a');
//         link.href = fileURL;
//         link.download = `pengadaan-${sanitized}.xlsx`;
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//         window.URL.revokeObjectURL(fileURL);

//         toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Excel berhasil di-export', life: 3000 });
//     } catch (error) {
//         console.error('Error exporting Excel:', error);
//         toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengexport Excel', life: 5000 });
//     } finally {
//         exportLoading.value = false;
//     }
// };

onMounted(() => {
    loadData();
});
</script>

<style scoped>
.transition-colors {
    transition:
        background-color 0.15s ease-in-out,
        color 0.15s ease-in-out;
}

@media (max-width: 768px) {
    .grid-cols-12 > div {
        font-size: 0.875rem;
        padding: 0.5rem;
    }
}

/* Custom styling untuk tombol Tunda dengan warna kuning */
.btn-postpone-small {
    background-color: #f59e0b !important;
    border-color: #f59e0b !important;
    color: white !important;
}

.btn-postpone-small:hover {
    background-color: #d97706 !important;
    border-color: #d97706 !important;
}

.btn-postpone-small:active,
.btn-postpone-small:focus {
    background-color: #b45309 !important;
    border-color: #b45309 !important;
    box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.5) !important;
}

/* Custom styling untuk tombol konfirmasi Tunda di dialog */
.btn-confirm-postpone {
    background-color: #f59e0b !important;
    border-color: #f59e0b !important;
    color: white !important;
}

.btn-confirm-postpone:hover {
    background-color: #d97706 !important;
    border-color: #d97706 !important;
}

.btn-confirm-postpone:active,
.btn-confirm-postpone:focus {
    background-color: #b45309 !important;
    border-color: #b45309 !important;
    box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.5) !important;
}

/* Styling untuk tombol kecil */
:deep(.p-button-sm) {
    padding: 0.375rem 0.75rem;
    font-size: 0.875rem;
}

:deep(.p-button-sm .p-button-icon) {
    font-size: 0.875rem;
}

/* Hide default upload/cancel buttons in FileUpload */
:deep(.file-upload-custom .p-fileupload-choose) {
    display: none !important;
}

:deep(.file-upload-custom .p-fileupload-upload) {
    display: none !important;
}

:deep(.file-upload-custom .p-fileupload-cancel) {
    display: none !important;
}

:deep(.file-upload-custom .p-fileupload-content) {
    display: none !important;
}
</style>
