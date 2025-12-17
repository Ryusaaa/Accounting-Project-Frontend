<template>
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
        <div class="max-w-6xl mx-auto">
            <!-- Header -->
            <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white mb-1">Detail Penggantian</h1>
                        <p class="text-gray-600 dark:text-gray-300">Informasi lengkap penggantian biaya</p>
                    </div>
                    <Tag :value="getStatusLabel(data?.status || 'DRAFT')" :severity="getStatusSeverity(data?.status)" />
                </div>
            </div>

            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-200 p-4 rounded-lg mb-6 flex items-center">
                <i class="pi pi-exclamation-circle mr-3"></i>
                {{ errorMessage }}
            </div>

            <div v-if="data" class="space-y-6">
                <!-- Basic Info -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h2 class="text-lg font-medium text-gray-900 dark:text-white mb-6 pb-2 border-b border-gray-100 dark:border-gray-700">Informasi Penggantian</h2>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Nomor Penggantian</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.nomor_penggantian || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Tanggal</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ formatDate(data.tanggal) }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Pemohon</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.nama_karyawan || data.pemohon?.name || data.pemohon || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Departemen</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.nama_departemen || data.departemen?.name || data.departemen || '-' }}
                            </div>
                        </div>

                        <div class="space-y-2 col-span-1 md:col-span-2 lg:col-span-3">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Keterangan Tujuan</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ data.tujuan_pengadaan || data.keterangan_tujuan || data.tujuan || '-' }}
                            </div>
                        </div>

                        <!-- <div class="space-y-2">
                            <label class="text-sm font-medium text-gray-600 dark:text-gray-300">Tanggal Proses Pembayaran</label>
                            <div class="text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                                {{ formatDate(data.validation_date || data.tanggal_validasi) }}
                            </div>
                        </div> -->
                    </div>
                </div>

                <!-- Detail table -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 dark:from-gray-800 to-white">
                        <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-100">Detail Pengeluaran Biaya</h2>
                    </div>

                    <div class="overflow-x-auto scrollbar-custom">
                        <!-- Desktop Table with Scroll -->
                        <table class="hidden lg:table min-w-full">
                            <thead class="bg-gradient-to-r from-green-600 to-green-700 text-white dark:from-green-700 dark:to-green-800 sticky top-0 z-10">
                                <tr>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 60px">No.</th>
                                    <th class="px-4 py-4 text-left font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 150px">Kategori Biaya</th>
                                    <th class="px-4 py-4 text-left font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 200px">Jenis & Deskripsi</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 120px">Harga Satuan</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 80px">Jumlah</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 80px">Satuan</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 120px">Tanggal Bon</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 80px">Bukti</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 120px">Total Biaya</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 120px">Tgl Proses Pembayaran</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 120px">Status</th>
                                    <th class="px-4 py-4 text-center font-semibold text-sm tracking-wide whitespace-nowrap" style="min-width: 200px">Aksi Pembayaran</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                                <tr v-for="(item, idx) in data.penggantian_detail || data.details || []" :key="idx" class="transition-all duration-200 hover:bg-green-50 dark:hover:bg-gray-700">
                                    <td class="px-4 py-4 text-center font-medium text-gray-700 dark:text-gray-300">
                                        {{ idx + 1 }}
                                    </td>
                                    <td class="px-4 py-4">
                                        <span class="font-medium text-gray-900 dark:text-gray-100">{{ item.nama_kategori_biaya || item.kategori || item.kategori_biaya || '-' }}</span>
                                    </td>
                                    <td class="px-4 py-4">
                                        <div class="space-y-1">
                                            <div class="font-semibold text-gray-900 dark:text-gray-100">
                                                {{ item.jenis || item.nama_biaya || item.jenis_deskripsi || '-' }}
                                            </div>
                                            <div class="text-sm text-gray-500 dark:text-gray-400 leading-tight">
                                                {{ item.deskripsi || item.keterangan || item.hasil || '-' }}
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <span class="font-medium text-gray-900 dark:text-gray-100">{{ formatCurrency(item.harga_satuan || item.harga || 0) }}</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <span class="font-medium text-blue-600 dark:text-blue-400">{{ item.jumlah || item.qty || '-' }}</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <span class="text-gray-600 dark:text-gray-400">{{ item.satuan || '-' }}</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <span class="text-sm text-gray-600 dark:text-gray-400">{{ formatDate(item.tanggal_bon || item.tgl_bon || item.tanggal) }}</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <Button v-if="item.foto_bukti || item.bukti || item.image" icon="pi pi-image" text size="small" @click="showImagePreview(formatImageUrl(item.foto_bukti || item.bukti || item.image))" />
                                        <span v-else class="text-sm text-gray-500 dark:text-gray-400">-</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(item.total_biaya || item.total || (item.harga_satuan || item.harga || 0) * (item.jumlah || 0)) }}</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <span v-if="item.validation_date || item.raw?.validation_date" class="text-sm text-gray-700 dark:text-gray-300">
                                            {{ formatDate(item.validation_date || item.raw?.validation_date) }}
                                        </span>
                                        <span v-else class="text-sm text-gray-400">-</span>
                                    </td>
                                    <td class="px-4 py-4 text-center">
                                        <Tag :value="getItemStatusLabel(item)" :severity="getItemStatusSeverity(item)" class="text-xs" />
                                    </td>
                                    <td class="px-4 py-4 text-center">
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
                                            <Button icon="pi pi-send" size="small" severity="info" :loading="processingTransfer" @click="openTransferDialog(item)" title="Transfer" class="p-button-sm" />
                                        </div>
                                        <!-- Status Sudah Ditransfer dengan tombol lihat bukti -->
                                        <div v-else-if="isTransferred(item)" class="space-y-2">
                                            <div class="flex items-center justify-center gap-2">
                                                <i class="pi pi-check-circle text-green-600 dark:text-green-400"></i>
                                                <span class="text-sm font-medium text-green-600 dark:text-green-400">Sudah Ditransfer</span>
                                            </div>
                                            <Button icon="pi pi-file" size="small" severity="secondary" @click="showTransferEvidenceDialog(item)" label="Lihat Bukti" class="p-button-sm w-full" />
                                        </div>
                                        <span v-else class="text-xs text-gray-500 dark:text-gray-400">Sudah divalidasi</span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        <!-- Mobile Layout -->
                        <div class="lg:hidden divide-y divide-gray-100 dark:divide-gray-700">
                            <div v-for="(item, idx) in data.penggantian_detail || data.details || []" :key="idx" class="p-4 space-y-3">
                                <!-- Mobile Layout -->
                                <div class="lg:hidden p-4 space-y-3">
                                    <div class="flex justify-between items-start">
                                        <span class="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">#{{ idx + 1 }}</span>
                                        <span class="font-bold text-green-600 dark:text-green-400">{{ formatCurrency(item.total_biaya || item.total || (item.harga_satuan || item.harga || 0) * (item.jumlah || 0)) }}</span>
                                    </div>

                                    <div class="space-y-2">
                                        <div>
                                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Kategori</span>
                                            <div class="font-medium text-gray-900 dark:text-gray-100">
                                                {{ item.nama_kategori_biaya || item.kategori || '-' }}
                                            </div>
                                        </div>

                                        <div>
                                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Jenis & Deskripsi</span>
                                            <div class="font-semibold text-gray-900 dark:text-gray-100">
                                                {{ item.jenis || item.nama_biaya || item.jenis_deskripsi || '-' }}
                                            </div>
                                            <div class="text-sm text-gray-500 dark:text-gray-400">
                                                {{ item.deskripsi || item.keterangan || item.hasil || '-' }}
                                            </div>
                                        </div>

                                        <div class="grid grid-cols-2 gap-4 pt-2">
                                            <div>
                                                <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Harga Satuan</span>
                                                <div class="font-medium text-gray-900 dark:text-gray-100">
                                                    {{ formatCurrency(item.harga_satuan || item.harga || 0) }}
                                                </div>
                                            </div>
                                            <div>
                                                <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Jumlah</span>
                                                <div class="font-medium text-blue-600 dark:text-blue-400">{{ item.jumlah || item.qty || '-' }} {{ item.satuan || '' }}</div>
                                            </div>
                                        </div>

                                        <div class="pt-2 border-t border-gray-200 dark:border-gray-600">
                                            <div class="flex justify-between items-center">
                                                <div>
                                                    <span class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Tanggal Bon</span>
                                                    <div class="text-sm text-gray-600 dark:text-gray-400">
                                                        {{ formatDate(item.tanggal_bon || item.tgl_bon || item.tanggal) }}
                                                    </div>
                                                </div>
                                                <div class="text-right">
                                                    <Tag :value="getItemStatusLabel(item)" :severity="getItemStatusSeverity(item)" class="text-xs" />
                                                </div>
                                            </div>
                                            <div class="mt-3 flex items-center justify-between">
                                                <div>
                                                    <Button
                                                        v-if="item.foto_bukti || item.bukti || item.image"
                                                        label="Lihat Foto"
                                                        icon="pi pi-image"
                                                        text
                                                        size="small"
                                                        @click="showImagePreview(formatImageUrl(item.foto_bukti || item.bukti || item.image))"
                                                    />
                                                </div>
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
                                                <Button label="Transfer" icon="pi pi-send" size="small" severity="info" :loading="processingTransfer" @click="openTransferDialog(item)" class="w-full" />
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
                        <div v-if="!(data.penggantian_detail || data.details) || (data.penggantian_detail || data.details).length === 0" class="flex flex-col items-center justify-center py-16 px-6">
                            <div class="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mb-6">
                                <svg class="w-10 h-10 text-gray-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Belum ada detail pengeluaran</h3>
                            <p class="text-gray-500 dark:text-gray-400 text-center">Data detail pengeluaran biaya akan muncul di sini setelah ditambahkan</p>
                        </div>
                    </div>

                    <!-- Summary Section -->
                    <div class="border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
                        <div class="px-6 py-4">
                            <div class="flex justify-between items-center">
                                <div class="flex items-center space-x-2">
                                    <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                        />
                                    </svg>
                                    <span class="text-lg font-semibold text-gray-700 dark:text-gray-300">Total Keseluruhan</span>
                                </div>
                                <div class="text-right">
                                    <div class="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {{ formatCurrency(data.total_keseluruhan || data.total || computeTotal()) }}
                                    </div>
                                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ (data.penggantian_detail || data.details || []).length }} item{{ (data.penggantian_detail || data.details || []).length !== 1 ? 's' : '' }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="bg-white dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-center">
                        <div class="mt-3 sm:mt-0">
                            <Button type="button" icon="pi pi-arrow-left" label="Kembali" severity="secondary" @click="router.back()" />
                        </div>

                        <!-- <div class="flex flex-col sm:flex-row gap-3">
                            <Button type="button" icon="pi pi-file-excel" label="Export Excel" severity="success" @click="exportExcel(data.id)" :loading="exportLoading" />
                            <Button type="button" icon="pi pi-file-pdf" label="Export PDF" severity="danger" @click="exportPDF(data.id)" :loading="exportLoading" />
                        </div> -->
                    </div>
                </div>
            </div>

            <div v-if="!data && !errorMessage" class="flex items-center justify-center py-20">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-4xl text-primary-500 mb-3"></i>
                    <p class="text-gray-600 dark:text-gray-300">Memuat data penggantian...</p>
                </div>
            </div>
        </div>

        <!-- Image preview dialog -->
        <Dialog header="Preview Bukti" v-model:visible="showImageDialog" :modal="true" :dismissableMask="true" :style="{ width: '50vw' }" :closable="true">
            <div class="flex justify-center">
                <img :src="previewImageUrl" alt="Preview" class="max-h-[60vh] object-contain" />
            </div>
        </Dialog>

        <!-- Confirmation Dialog untuk Item -->
        <Dialog v-model:visible="showItemConfirmDialog" :style="{ width: '450px' }" header="Konfirmasi Validasi Item" :modal="true" :closable="true" :draggable="false">
            <div class="flex items-center gap-4">
                <i :class="getDialogIconClass(itemActionToConfirm)" />
                <div class="flex-1">
                    <p class="mb-2">
                        Apakah Anda yakin ingin
                        <strong class="text-primary">{{ getActionLabel(itemActionToConfirm) }}</strong>
                        item berikut:
                    </p>

                    <p class="font-bold text-lg mb-2">
                        {{ selectedItem?.jenis || selectedItem?.nama_biaya || selectedItem?.jenis_deskripsi || '-' }}
                    </p>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Total: <strong>{{ formatCurrency(selectedItem?.total_biaya || selectedItem?.total || 0) }}</strong>
                    </p>
                    <div class="space-y-2">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"> Tanggal Proses Pembayaran <span class="text-red-500">*</span> </label>
                        <Calendar v-model="validationDate" dateFormat="dd/mm/yy" showIcon :showButtonBar="true" class="w-full" placeholder="Pilih tanggal proses pembayaran" />
                    </div>
                    <small class="text-gray-500 dark:text-gray-400">
                        <i class="pi pi-info-circle mr-1"></i>
                        Tindakan ini akan memproses pembayaran item dan tidak dapat dibatalkan.
                    </small>
                </div>
            </div>
            <template #footer>
                <Button label="Batal" icon="pi pi-times" text @click="closeItemConfirmDialog" severity="secondary" />
                <Button
                    :label="`Ya, ${getActionLabel(itemActionToConfirm)}`"
                    icon="pi pi-check"
                    :severity="getActionSeverity(itemActionToConfirm)"
                    :class="itemActionToConfirm === 'postpone' ? 'btn-confirm-postpone' : ''"
                    @click="onConfirmItemAction"
                    autofocus
                />
            </template>
        </Dialog>

        <!-- Transfer Dialog -->
        <Dialog v-model:visible="showTransferDialog" :style="{ width: '600px' }" header="Form Transfer" :modal="true" :closable="true" :draggable="false">
            <div class="space-y-4">
                <div>
                    <p class="mb-3 text-gray-700 dark:text-gray-300">
                        <strong>{{ selectedItem?.jenis || selectedItem?.nama_biaya || '-' }}</strong>
                    </p>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Total Biaya: <strong>{{ formatCurrency(selectedItem?.total_biaya || selectedItem?.total || 0) }}</strong>
                    </p>
                </div>

                <div class="space-y-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"> Nominal Transfer <span class="text-red-500">*</span> </label>
                    <InputNumber
                        v-model="transferForm.nominal"
                        :min="0"
                        :max="selectedItem?.total_biaya || selectedItem?.total || 0"
                        mode="currency"
                        currency="IDR"
                        locale="id-ID"
                        :maxFractionDigits="0"
                        :minFractionDigits="0"
                        useGrouping="true"
                        class="w-full"
                        placeholder="Masukkan nominal transfer"
                    />
                    <small class="text-gray-500 dark:text-gray-400"> Maksimal: {{ formatCurrency(selectedItem?.total_biaya || selectedItem?.total || 0) }} </small>
                </div>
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

        <!-- ✅ TAMBAHKAN: Modal untuk pilih COA Transfer -->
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
                                        <a :href="`${systemAssetsUrl}/${file}`" :download="file.split('/').pop()" class="ml-2 flex-shrink-0">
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
import { PenggantianService } from '@/service/PenggantianService';
import axios from 'axios';
import Button from 'primevue/button';
import Calendar from 'primevue/calendar';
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
const route = useRoute();
const router = useRouter();
const toast = useToast();
const id = route.params?.id;

const data = ref(null);
const validationDate = ref(new Date());
const errorMessage = ref('');
const exportLoading = ref(false);
const showImageDialog = ref(false);
const previewImageUrl = ref('');
const rawResponse = ref(null);
const processingItemAction = ref({});

// Dialog state untuk item
const showItemConfirmDialog = ref(false);
const itemActionToConfirm = ref('');
const selectedItemIndex = ref(null);
const selectedItem = ref(null);

// Dialog state untuk transfer
const showTransferDialog = ref(false);
const transferForm = ref({
    nominal: 0,
    bukti_transfer: [],
    transfer_coa_id: null
});

const transferCoaName = ref('');
const showTransferCoaModal = ref(false);
const coaListForTransfer = ref([]);
const coaTotalForTransfer = ref(0);
const coaLoadingForTransfer = ref(false);
const coaPageForTransfer = ref(0);
const coaRowsPerPage = ref(10);
const coaSearchQuery = ref('');
const selectedTransferCoa = ref(null);

// Dialog state untuk view transfer evidence
const showTransferEvidenceModal = ref(false);
const selectedTransferEvidenceItem = ref(null);
const processingTransfer = ref(false);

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

const formatCurrency = (amount) => {
    const n = Number(amount) || 0;
    if (!n) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(n);
};

const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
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
    if (!item) return 'BELUM';

    if (item.bod_status) {
        if (item.bod_status === 'setujui') return 'DISETUJUI';
        if (item.bod_status === 'tolak') return 'DITOLAK';
        if (item.bod_status === 'tunda') return 'DITUNDA';
        if (item.bod_status === 'transfer') return 'DITRANSFER';
    }
    if (item.finance_status) {
        if (item.finance_status === 'setujui') return 'DISETUJUI';
        if (item.finance_status === 'tolak') return 'DITOLAK';
        if (item.finance_status === 'tunda') return 'DITUNDA';
        if (item.finance_status === 'transfer') return 'DITRANSFER';
    }
    if (item.pic_status) {
        if (item.pic_status === 'setujui') return 'DISETUJUI';
        if (item.pic_status === 'tolak') return 'DITOLAK';
        if (item.pic_status === 'tunda') return 'DITUNDA';
        if (item.pic_status === 'transfer') return 'DITRANSFER';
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

    const s = String(status || '').toLowerCase();
    if (s.includes('validat') || s === 'validated') return 'TERVALIDASI';
    return 'BELUM DIVALIDASI';
};

const computeTotal = () => {
    const items = data.value?.penggantian_detail || data.value?.details || [];
    return items.reduce((s, it) => s + (Number(it.total_biaya) || Number(it.total) || 0), 0);
};

const formatImageUrl = (url) => {
    if (!url) return null;
    const s = String(url).trim();
    if (s.startsWith('http://') || s.startsWith('https://')) return s;

    const normalized = s.startsWith('/') ? s.substring(1) : s;
    const encoded = encodeURIComponent(normalized);
    return `${systemAssetsUrl}/administrator/assets/media/penggantian/${encoded}`;
};

const showImagePreview = (url) => {
    if (!url) return;
    try {
        const resolved = formatImageUrl(url);
        previewImageUrl.value = resolved;
        showImageDialog.value = true;
    } catch (e) {
        console.error('Error resolving image URL for preview', e);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal membuka preview gambar',
            life: 4000
        });
    }
};

const coalesce = (...vals) => {
    for (const v of vals) if (v !== undefined && v !== null) return v;
    return null;
};

const capitalize = (s) => {
    if (!s && s !== 0) return s;
    s = String(s);
    return s.charAt(0).toUpperCase() + s.slice(1);
};

// ✅ TAMBAHAN: Logic untuk cek apakah item bisa diproses
const canProcessItem = (item) => {
    if (!item) return false;

    const statusLabel = getItemStatusLabel(item);

    // Jika sudah ada status (selain BELUM), berarti sudah divalidasi
    if (statusLabel !== 'BELUM') return false;

    // Cek apakah sudah ada validasi dari salah satu role
    if (item.bod_status || item.finance_status || item.pic_status) return false;
    if (item.bod_id || item.finance_id || item.pic_id) return false;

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

const openTransferDialog = (item) => {
    selectedItem.value = item;
    transferForm.value = {
        nominal: 0,
        bukti_transfer: []
    };
    showTransferDialog.value = true;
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

const getActionSeverity = (action) => {
    const severityMap = {
        approve: 'success',
        reject: 'danger',
        postpone: 'warn',
        transfer: 'info'
    };
    return severityMap[action] || 'secondary';
};

const getDialogIconClass = (action) => {
    switch (action) {
        case 'approve':
            return 'pi pi-check-circle text-4xl text-green-500';
        case 'reject':
            return 'pi pi-times-circle text-4xl text-red-500';
        case 'postpone':
            return 'pi pi-clock text-4xl text-yellow-500';
        case 'transfer':
            return 'pi pi-send text-4xl text-blue-500';
        default:
            return 'pi pi-exclamation-triangle text-4xl text-orange-500';
    }
};

const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const onTransferFileSelect = (event) => {
    transferForm.value.bukti_transfer = Array.from(event.files);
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
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Nominal transfer harus lebih dari 0'
        });
        return;
    }

    // Validasi tidak melebihi total biaya
    if (transferForm.value.nominal > (selectedItem.value?.total_biaya || selectedItem.value?.total || 0)) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: `Nominal tidak boleh melebihi total biaya`
        });
        return;
    }

    // ✅ TAMBAHKAN: Validasi COA transfer
    if (!transferForm.value.transfer_coa_id) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Silakan pilih COA untuk transfer',
            life: 3000
        });
        return;
    }

    // Validasi file proof
    if (!transferForm.value.bukti_transfer || transferForm.value.bukti_transfer.length === 0) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Silakan upload minimal 1 file bukti transfer'
        });
        return;
    }

    processingTransfer.value = true;

    try {
        // Step 1: Transfer di system-diantara
        const formData = new FormData();
        formData.append('detail_id', selectedItem.value.id);
        formData.append('nominal_transfer', transferForm.value.nominal);
        transferForm.value.bukti_transfer.forEach((file, index) => {
            formData.append(`bukti_transfer[${index}]`, file);
        });

        const transferResponse = await PenggantianService.transferDetailWithFile(data.value.id, formData);

        console.log('Transfer response:', transferResponse);

        if (transferResponse?.data?.status !== 200 && transferResponse?.status !== 200) {
            throw new Error('Transfer gagal');
        }

        // Step 2: Generate journal di accounting-diantara-back
        // ✅ UPDATED: Sertakan transfer_coa_id
        const journalPayload = {
            penggantian_id: data.value.id,
            detail_id: selectedItem.value.id,
            transfer_nominal: transferForm.value.nominal,
            transfer_coa_id: transferForm.value.transfer_coa_id // ✅ TAMBAHKAN
        };

        const baseUrl = import.meta.env.VITE_API_BASE_URL;

        const journalResponse = await axios.post(`${baseUrl}/penggantian-journal/${data.value.id}/transfer`, journalPayload, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        });
        console.log('Journal response:', journalResponse);

        if (journalResponse?.data?.success || journalResponse?.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Sukses',
                detail: 'Transfer berhasil dan jurnal otomatis dibuat',
                life: 3000
            });

            closeTransferDialog();
            setTimeout(() => {
                loadData();
            }, 1000);
        } else {
            throw new Error('Gagal membuat journal transfer');
        }
    } catch (error) {
        console.error('Transfer error:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || error.message || 'Terjadi kesalahan saat transfer'
        });
    } finally {
        processingTransfer.value = false;
    }
};

const confirmItemAction = (index, item, action) => {
    selectedItemIndex.value = index;
    selectedItem.value = item;
    itemActionToConfirm.value = action;
    validationDate.value = new Date();
    showItemConfirmDialog.value = true;
};

const closeItemConfirmDialog = () => {
    showItemConfirmDialog.value = false;
    itemActionToConfirm.value = '';
    selectedItemIndex.value = null;
    selectedItem.value = null;
};

const handleItemAction = async (index, item, action) => {
    if (!item || !item.id) {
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
            detail_id: item.id,
            validation_date: validationDate.value ? validationDate.value.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
        };

        console.log(`Processing ${action} for item ID:`, item.id, 'with date:', payload.validation_date);

        switch (action) {
            case 'approve':
                response = await PenggantianService.approveDetail(data.value.id, payload);
                break;
            case 'reject':
                response = await PenggantianService.rejectDetail(data.value.id, payload);
                break;
            case 'postpone':
                response = await PenggantianService.postponeDetail(data.value.id, payload);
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

            setTimeout(() => loadData(), 1000);
        } else {
            throw new Error('Unexpected response');
        }
    } catch (err) {
        console.error(`${action} item error:`, err);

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

const onConfirmItemAction = () => {
    if (itemActionToConfirm.value && selectedItemIndex.value !== null && selectedItem.value) {
        handleItemAction(selectedItemIndex.value, selectedItem.value, itemActionToConfirm.value);
    }
    closeItemConfirmDialog();
};

// ✅ KEEP ORIGINAL loadData logic
const loadData = async () => {
    if (!id) return;
    try {
        const response = await PenggantianService.get(id);
        rawResponse.value = response;

        let payload = response?.data ?? response;
        let header = null;
        let items = [];

        if (payload && payload.data && (payload.data.header || payload.data.items || payload.data.penggantian || payload.data.penggantian_detail)) {
            header = payload.data.header || payload.data;
            items = payload.data.items || payload.data.penggantian || payload.data.penggantian_detail || payload.data.details || [];
        } else if (payload && (payload.header || payload.items || payload.penggantian || payload.penggantian_detail || payload.details)) {
            header = payload.header || payload;
            items = payload.items || payload.penggantian || payload.penggantian_detail || payload.details || [];
        } else if (payload && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
            header = payload.data;
            items = payload.data.penggantian || payload.data.penggantian_detail || payload.data.details || payload.data.items || [];
        } else {
            header = payload;
            items = payload.penggantian || payload.penggantian_detail || payload.details || payload.items || [];
        }

        const mappedItems = (Array.isArray(items) ? items : []).map((it) => {
            const raw = it.raw || it._raw || {};
            const harga_satuan = Number(it.harga ?? raw.harga ?? it.harga_satuan ?? it.price ?? 0) || 0;
            const jumlah = Number(it.jumlah ?? raw.jumlah ?? it.qty ?? it.quantity ?? 0) || 0;
            const total_biaya = Number(it.total_biaya ?? raw.total ?? it.total ?? harga_satuan * jumlah ?? 0) || 0;

            return Object.assign({}, it, {
                nama_kategori_biaya: it.nama_kategori_biaya ?? it.kategori ?? it.kategori_biaya ?? raw.kategori_biaya_name ?? null,
                jenis: it.jenis ?? it.nama_biaya ?? it.jenis_deskripsi ?? raw.jenis_deskripsi ?? null,
                deskripsi: it.deskripsi ?? it.keterangan ?? it.description ?? raw.hasil ?? raw.jenis_deskripsi ?? null,
                harga_satuan,
                jumlah,
                satuan: it.satuan ?? raw.satuan ?? it.unit ?? null,
                tanggal_bon: it.tanggal_bon ?? it.tgl_bon ?? raw.tgl_bon ?? it.tanggal ?? it.bon_date ?? null,
                foto_bukti: it.foto_bukti ?? it.bukti ?? it.image ?? raw.image ?? it.foto ?? null,
                total_biaya,
                validasi: it.validasi ?? raw.validasi ?? it.is_validated ?? false,
                pic_status: it.pic_status ?? raw.pic_status ?? it.status ?? null,
                finance_status: it.finance_status ?? raw.finance_status ?? null,
                bod_status: it.bod_status ?? raw.bod_status ?? null,
                pic_id: it.pic_id ?? raw.pic_id ?? null,
                finance_id: it.finance_id ?? raw.finance_id ?? null,
                bod_id: it.bod_id ?? raw.bod_id ?? null,
                status: it.status ?? raw.status ?? null,
                _raw: it
            });
        });

        const normalizedHeader = Object.assign({}, header || {});
        normalizedHeader.penggantian_detail = mappedItems;
        normalizedHeader.details = mappedItems;
        normalizedHeader.nomor_penggantian = coalesce(normalizedHeader.nomor_penggantian, normalizedHeader.no_penggantian, normalizedHeader.nomor, normalizedHeader.document_no, normalizedHeader.no);
        normalizedHeader.tanggal = coalesce(normalizedHeader.tanggal, normalizedHeader.created_at, normalizedHeader.date);
        normalizedHeader.nama_karyawan = coalesce(
            normalizedHeader.nama_karyawan,
            normalizedHeader.pemohon && (normalizedHeader.pemohon.name || normalizedHeader.pemohon.nama),
            normalizedHeader.karyawan && (normalizedHeader.karyawan.name || normalizedHeader.karyawan.nama)
        );
        normalizedHeader.nama_departemen = coalesce(
            normalizedHeader.nama_departemen,
            normalizedHeader.departemen && (normalizedHeader.departemen.name || normalizedHeader.departemen.nama),
            typeof normalizedHeader.departemen === 'string' ? normalizedHeader.departemen : null
        );
        normalizedHeader.tujuan_pengadaan = coalesce(
            normalizedHeader.tujuan_pengadaan,
            normalizedHeader.tujuan_pengadaan_name,
            normalizedHeader.tujuan,
            normalizedHeader.keterangan_tujuan,
            normalizedHeader.keterangan_tujuan_penggantian,
            normalizedHeader.purpose
        );
        normalizedHeader.total_keseluruhan = coalesce(
            normalizedHeader.total_keseluruhan,
            normalizedHeader.total,
            normalizedHeader.raw && (Number(normalizedHeader.raw.total_keseluruhan || normalizedHeader.raw.total) || null),
            Number(normalizedHeader.total_keseluruhan || normalizedHeader.total || 0)
        );

        if (!normalizedHeader.total_keseluruhan) {
            normalizedHeader.total_keseluruhan = mappedItems.reduce((s, i) => s + (Number(i.total_biaya) || 0), 0);
        }

        data.value = normalizedHeader;

        if ((!Array.isArray(items) || items.length === 0) && Object.keys(normalizedHeader).length === 0) {
            // fallback attempts
            const attempts = [`/public/api/v1/penggantian/${id}`, `/api/v1/penggantian/${id}`, `/penggantian/${id}`];
            let found = false;
            for (const url of attempts) {
                try {
                    const altResp = await axios.get(url, {
                        headers: { Accept: 'application/json' },
                        withCredentials: false
                    });
                    rawResponse.value = altResp;
                    const altPayload = altResp?.data ?? altResp;
                    let altHeader = null;
                    let altItems = [];
                    if (altPayload && altPayload.data && (altPayload.data.header || altPayload.data.items)) {
                        altHeader = altPayload.data.header || altPayload.data;
                        altItems = altPayload.data.items || [];
                    } else if (altPayload && (altPayload.header || altPayload.items)) {
                        altHeader = altPayload.header || altPayload;
                        altItems = altPayload.items || [];
                    } else if (altPayload && altPayload.data && typeof altPayload.data === 'object' && !Array.isArray(altPayload.data)) {
                        altHeader = altPayload.data;
                        altItems = altPayload.data.penggantian_detail || altPayload.data.details || altPayload.data.items || [];
                    } else {
                        altHeader = altPayload;
                        altItems = altPayload.penggantian_detail || altPayload.details || altPayload.items || [];
                    }

                    const altMapped = (Array.isArray(altItems) ? altItems : []).map((it) => ({
                        nama_kategori_biaya: it.nama_kategori_biaya || it.kategori_biaya || null,
                        jenis: it.jenis || it.nama_biaya || it.name || null,
                        deskripsi: it.deskripsi || it.keterangan || it.description || null,
                        harga_satuan: Number(it.harga_satuan ?? it.harga ?? it.price ?? 0) || 0,
                        jumlah: Number(it.jumlah ?? it.qty ?? it.quantity ?? 0) || 0,
                        satuan: it.satuan || it.unit || null,
                        tanggal_bon: it.tanggal_bon || it.tanggal || it.bon_date || null,
                        foto_bukti: it.foto_bukti || it.bukti || it.image || null,
                        total_biaya: Number(it.total_biaya ?? it.total ?? 0) || 0,
                        validasi: it.validasi ?? it.is_validated ?? false,
                        pic_status: it.pic_status || it.status || null,
                        finance_status: it.finance_status || null,
                        bod_status: it.bod_status || null,
                        pic_id: it.pic_id || null,
                        finance_id: it.finance_id || null,
                        bod_id: it.bod_id || null,
                        status: it.status || null,
                        _raw: it
                    }));

                    if (altHeader || (Array.isArray(altMapped) && altMapped.length > 0)) {
                        const norm = Object.assign({}, altHeader || {});
                        norm.penggantian_detail = altMapped;
                        if (!norm.total_keseluruhan) norm.total_keseluruhan = altMapped.reduce((s, i) => s + (Number(i.total_biaya) || 0), 0);
                        data.value = norm;
                        found = true;
                        errorMessage.value = '';
                        break;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!found) {
                errorMessage.value = 'Response tidak berisi data header/items. Cek console network/response untuk detail.';
            }
        } else {
            errorMessage.value = '';
        }
    } catch (error) {
        console.error('Error loading penggantian:', error);
        errorMessage.value = 'Gagal memuat data penggantian';
    }
};

watch(showImageDialog, (val) => {
    if (!val) previewImageUrl.value = '';
});

// const exportPDF = async (id) => {
//     try {
//         exportLoading.value = true;
//         const response = await PenggantianService.exportPdf(id);
//         const blob = new Blob([response.data || response], { type: 'application/pdf' });
//         const fileURL = window.URL.createObjectURL(blob);
//         const sanitized = (data.value.nomor_penggantian || `penggantian-${id}`).replace(/[/\\:*?"<>|]/g, '-');
//         const link = document.createElement('a');
//         link.href = fileURL;
//         link.download = `penggantian-${sanitized}.pdf`;
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//         window.URL.revokeObjectURL(fileURL);
//         toast.add({
//             severity: 'success',
//             summary: 'Berhasil',
//             detail: 'PDF berhasil di-export',
//             life: 3000
//         });
//     } catch (error) {
//         console.error('Error exporting PDF:', error);
//         toast.add({
//             severity: 'error',
//             summary: 'Error',
//             detail: 'Gagal mengexport PDF',
//             life: 5000
//         });
//     } finally {
//         exportLoading.value = false;
//     }
// };

// const exportExcel = async (id) => {
//     try {
//         exportLoading.value = true;
//         const response = await PenggantianService.exportExcel(id);

//         const blob = new Blob([response.data || response], {
//             type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
//         });
//         const fileURL = window.URL.createObjectURL(blob);
//         const sanitized = (data.value.nomor_penggantian || `penggantian-${id}`).replace(/[/\\:*?"<>|]/g, '-');
//         const link = document.createElement('a');
//         link.href = fileURL;
//         link.download = `penggantian-${sanitized}.xlsx`;
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//         window.URL.revokeObjectURL(fileURL);
//         toast.add({
//             severity: 'success',
//             summary: 'Berhasil',
//             detail: 'Excel berhasil di-export',
//             life: 3000
//         });
//     } catch (error) {
//         console.error('Error exporting Excel:', error);
//         toast.add({
//             severity: 'error',
//             summary: 'Error',
//             detail: 'Gagal mengexport Excel',
//             life: 5000
//         });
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
</style>
