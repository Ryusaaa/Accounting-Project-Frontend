<template>
    <div class="flex">
        <div class="card w-full">
            <header class="mb-6">
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Tambah' }} Jurnal Umum</div>
            </header>

            <!-- Form Fields -->
            <div class="flex flex-col gap-6">
                <!-- Row 1: Tanggal and Nomor Referal -->
                <div class="flex gap-6">
                    <div class="flex flex-col w-1/2">
                        <label for="entry_date" class="required mb-2 font-medium">Tanggal</label>
                        <Calendar id="entry_date" v-model="form.entry_date" dateFormat="dd/mm/yy" showIcon class="w-full" />
                        <div v-if="fieldErrors.entry_date" class="text-red-600 text-sm mt-1">{{ fieldErrors.entry_date }}</div>
                    </div>

                    <div class="flex flex-col w-1/2">
                        <label for="entry_no" class="required mb-2 font-medium">Nomor Referal</label>
                        <InputText id="entry_no" v-model="form.entry_no" type="text" placeholder="Masukkan nomor referal" class="w-full" />
                        <div v-if="fieldErrors.entry_no" class="text-red-600 text-sm mt-1">{{ fieldErrors.entry_no }}</div>
                    </div>
                </div>

                <!-- Row 2: Keterangan (Full Width) -->
                <div class="flex flex-col">
                    <label for="reference" class="mb-2 font-medium">Keterangan</label>
                    <InputText id="reference" v-model="form.reference" type="text" placeholder="Masukkan keterangan (opsional)" class="w-full" />
                </div>
            </div>

            <!-- Transaction Details -->
            <div class="mt-8">
                <label class="required font-medium text-lg mb-4 block">Detail Transaksi</label>

                <!-- Info text untuk user -->
                <div class="bg-blue-50 text-blue-700 p-3 rounded mb-4 text-sm">
                    <i class="pi pi-info-circle mr-2"></i>
                    Catatan: Pada setiap baris, hanya boleh mengisi salah satu antara Debit atau Kredit, tidak boleh keduanya.
                </div>

                <div class="border rounded-lg overflow-hidden">
                    <DataTable :value="form.lines" class="w-full" :showGridlines="true" stripedRows>
                        <Column header="Kode COA" :style="{ minWidth: '200px' }">
                            <template #body="slotProps">
                                <div class="flex gap-2 items-center">
                                    <InputText :value="getAccountCode(slotProps.data.account_id)" placeholder="Pilih Kode COA" readonly class="w-full" />
                                    <Button icon="pi pi-search" size="small" @click="openCoaModal(slotProps.index)" />
                                </div>
                            </template>
                        </Column>
                        <Column header="Nama COA" :style="{ width: '180px' }">
                            <template #body="slotProps">
                                <span class="text-gray-700">
                                    {{ getAccountName(slotProps.data.account_id) }}
                                </span>
                            </template>
                        </Column>

                        <Column field="debit" header="Debit" :style="{ width: '150px' }">
                            <template #body="slotProps">
                                <InputNumber
                                    v-model="slotProps.data.debit"
                                    :min="0"
                                    mode="currency"
                                    currency="IDR"
                                    locale="id-ID"
                                    class="w-full"
                                    :class="{ 'opacity-50': hasCredit(slotProps.data) }"
                                    placeholder="0"
                                    :allowEmpty="true"
                                    :disabled="hasCredit(slotProps.data)"
                                    @input="onDebitInput(slotProps.data)"
                                    @focus="handleFocusDebit(slotProps.data)"
                                />
                            </template>
                        </Column>

                        <Column field="credit" header="Credit" :style="{ width: '150px' }">
                            <template #body="slotProps">
                                <InputNumber
                                    v-model="slotProps.data.credit"
                                    :min="0"
                                    mode="currency"
                                    currency="IDR"
                                    locale="id-ID"
                                    class="w-full"
                                    :class="{ 'opacity-50': hasDebit(slotProps.data) }"
                                    placeholder="0"
                                    :allowEmpty="true"
                                    :disabled="hasDebit(slotProps.data)"
                                    @input="onCreditInput(slotProps.data)"
                                    @focus="handleFocusCredit(slotProps.data)"
                                />
                            </template>
                        </Column>

                        <Column header="Aksi" :style="{ width: '80px' }">
                            <template #body="slotProps">
                                <Button icon="pi pi-trash" severity="danger" size="small" rounded @click="removeEntry(slotProps.index)" :disabled="form.lines.length <= 1" />
                            </template>
                        </Column>
                    </DataTable>
                </div>

                <!-- Add Row Button -->
                <div class="mt-4">
                    <Button label="Tambah Baris" icon="pi pi-plus" severity="secondary" @click="addEntry" />
                </div>

                <!-- Balance Summary -->
                <div class="mt-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <div class="grid grid-cols-3 gap-4 text-sm">
                        <div>
                            <span class="font-medium dark:text-gray-200">Total Debit:</span>
                            <div class="text-lg font-bold text-green-600 dark:text-green-400">
                                {{ formatCurrency(totalDebit) }}
                            </div>
                        </div>
                        <div>
                            <span class="font-medium dark:text-gray-200">Total Credit:</span>
                            <div class="text-lg font-bold text-blue-600 dark:text-blue-400">
                                {{ formatCurrency(totalCredit) }}
                            </div>
                        </div>
                        <div>
                            <span class="font-medium dark:text-gray-200">Selisih:</span>
                            <div class="text-lg font-bold" :class="balanceClass + ' dark:text-gray-200'">
                                {{ formatCurrency(Math.abs(totalDebit - totalCredit)) }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Error Message for Balance -->
                <div v-if="debitCreditError" class="bg-red-100 text-red-600 p-3 rounded mt-4">
                    <i class="pi pi-exclamation-triangle mr-2"></i>
                    {{ debitCreditError }}
                </div>
            </div>

            <!-- Modal COA -->
            <Dialog v-model:visible="showCoaModal" :style="{ width: '800px' }" header="Daftar COA" :modal="true">
                <div>
                    <div class="flex justify-between items-center mb-4">
                        <!-- Show entries dropdown -->
                        <div class="flex items-center gap-2">
                            <span class="text-sm text-gray-600">Show</span>
                            <Dropdown v-model="coaRowsPerPage" :options="[5, 10, 20]" @change="onCoaRowsPerPageChange(coaRowsPerPage)" class="w-20" />
                            <span class="text-sm text-gray-600">entries</span>
                        </div>

                        <!-- Search input -->
                        <InputText v-model="coaSearch" placeholder="Search..." class="w-60" />
                    </div>

                    <DataTable
                        :value="coaList"
                        :paginator="true"
                        :rows="coaRowsPerPage"
                        :totalRecords="coaTotal"
                        :loading="coaLoading"
                        @page="onCoaPage"
                        :lazy="true"
                        selectionMode="single"
                        v-model:selection="selectedCoa"
                        :rowClass="getCoaRowClass"
                        @rowSelect="onCoaRowSelect"
                        :sortField="coaSortField"
                        :sortOrder="coaSortOrder"
                        @sort="onCoaSort"
                    >
                        <Column field="no" header="No." style="width: 80px">
                            <template #body="slotProps">
                                {{ slotProps.index + 1 + coaPage * coaRowsPerPage }}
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

            <!-- Form Actions -->
            <footer class="flex justify-end gap-3 mt-8 pt-4 border-t">
                <Button type="button" label="Batal" severity="secondary" icon="pi pi-times" @click="router.push({ name: 'jurnal-umum-list' })" />
                <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" icon="pi pi-check" @click="handleSubmit" />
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
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Reactive data
const coaOptions = ref([]);
const form = ref({
    entry_date: new Date(),
    entry_no: '',
    reference: '',
    lines: [{ account_id: '', debit: null, credit: null }]
});

// Modal COA variables
const showCoaModal = ref(false);
const coaSearch = ref('');
const coaList = ref([]);
const coaTotal = ref(0);
const coaLoading = ref(false);
const coaPage = ref(0);
const selectedCoa = ref(null);
const currentLineIndex = ref(null);
const coaRowsPerPage = ref(5); // Default rows per page

// COA Sorting variables
const coaSortField = ref('code');
const coaSortOrder = ref(1); // 1 for ascending, -1 for descending

const debitCreditError = ref('');
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();

const errorMessage = ref('');
const fieldErrors = ref({ entry_date: '', entry_no: '' });

/* =======================
   COA MODAL LOGIC
=========================*/

const fetchCoaList = async (page = 0, search = '') => {
    coaLoading.value = true;
    try {
        const response = await apiClient.get('/accounts', {
            params: {
                search: search,
                page: page + 1,
                rows: coaRowsPerPage.value, // Menggunakan rows per page yang dipilih
                active: 1,
                has_parent: 1, // Parameter yang sudah ditambahkan di backend
                sortBy: coaSortField.value,
                sortDesc: coaSortOrder.value === -1
            }
        });

        coaList.value = response.data.data || [];
        coaTotal.value = response.data.total || coaList.value.length;
    } catch (e) {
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

// Handler untuk perubahan rows per page
const onCoaRowsPerPageChange = (newRows) => {
    coaRowsPerPage.value = newRows;
    coaPage.value = 0; // Reset ke halaman pertama
    fetchCoaList(coaPage.value, coaSearch.value);
};

const onCoaSort = (event) => {
    coaSortField.value = event.sortField;
    coaSortOrder.value = event.sortOrder;
    fetchCoaList(coaPage.value, coaSearch.value);
};

const onCoaRowSelect = (event) => {
    selectedCoa.value = event.data;
};

const getCoaRowClass = (data) => {
    return selectedCoa.value && selectedCoa.value.id === data.id ? 'p-highlight' : '';
};

const openCoaModal = (lineIndex) => {
    currentLineIndex.value = lineIndex;
    selectedCoa.value = null;
    showCoaModal.value = true;
    fetchCoaList();
};

const closeCoaModal = () => {
    showCoaModal.value = false;
    selectedCoa.value = null;
    currentLineIndex.value = null;
};

const confirmCoa = () => {
    if (selectedCoa.value && currentLineIndex.value !== null) {
        form.value.lines[currentLineIndex.value].account_id = selectedCoa.value.id;
        showCoaModal.value = false;
        selectedCoa.value = null;
        currentLineIndex.value = null;
    }
};

// Watch untuk search COA
watch(coaSearch, (val) => {
    coaPage.value = 0;
    fetchCoaList(coaPage.value, val);
});

// Helper functions untuk mengecek apakah debit/credit sudah terisi
const hasDebit = (entry) => {
    return entry.debit !== null && entry.debit !== undefined && Number(entry.debit) > 0;
};

const hasCredit = (entry) => {
    return entry.credit !== null && entry.credit !== undefined && Number(entry.credit) > 0;
};

// Computed properties
const totalDebit = computed(() => {
    return form.value.lines.reduce((sum, entry) => sum + (Number(entry.debit) || 0), 0);
});

const totalCredit = computed(() => {
    return form.value.lines.reduce((sum, entry) => sum + (Number(entry.credit) || 0), 0);
});

const balanceClass = computed(() => {
    const diff = totalDebit.value - totalCredit.value;
    if (diff === 0) return 'text-green-600';
    return 'text-red-600';
});

const isFormValid = computed(() => {
    return form.value.entry_date && form.value.entry_no && totalDebit.value === totalCredit.value && totalDebit.value > 0;
});

// Methods
const loadCoaOptions = async () => {
    try {
        const response = await apiClient.get('/accounts', {
            params: {
                active: 1,
                has_parent: 1 // Parameter yang sudah ditambahkan di backend
            }
        });

        coaOptions.value = (response.data.data || []).map((acc) => ({
            id: acc.id,
            code: acc.code,
            name: acc.name
        }));
    } catch (error) {
        console.error('Failed to load COA options:', error);
        coaOptions.value = [];
    }
};

const getAccountName = (accountId) => {
    const account = coaOptions.value.find((acc) => acc.id === accountId);
    return account ? account.name : '-';
};

const getAccountCode = (accountId) => {
    const account = coaOptions.value.find((acc) => acc.id === accountId);
    return account ? account.code : '';
};

// Improved debit/credit input handlers
const onDebitInput = (entry) => {
    if (entry.debit !== null && entry.debit !== undefined && Number(entry.debit) > 0) {
        // Clear credit when debit is entered
        entry.credit = null;
    }
};

const onCreditInput = (entry) => {
    if (entry.credit !== null && entry.credit !== undefined && Number(entry.credit) > 0) {
        // Clear debit when credit is entered
        entry.debit = null;
    }
};

const handleFocusDebit = (entry) => {
    // Jika credit sudah terisi, jangan allow focus pada debit
    if (hasCredit(entry)) {
        return;
    }
    if (entry.debit === 0) {
        entry.debit = null;
    }
};

const handleFocusCredit = (entry) => {
    // Jika debit sudah terisi, jangan allow focus pada credit
    if (hasDebit(entry)) {
        return;
    }
    if (entry.credit === 0) {
        entry.credit = null;
    }
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
};

const addEntry = () => {
    form.value.lines.push({ account_id: '', debit: null, credit: null });
};

const removeEntry = (idx) => {
    if (form.value.lines.length > 1) {
        form.value.lines.splice(idx, 1);
    }
};

const validateForm = () => {
    // Reset errors
    errorMessage.value = '';
    debitCreditError.value = '';
    fieldErrors.value = { entry_date: '', entry_no: '' };

    let valid = true;

    // Check required fields per column
    if (!form.value.entry_date) {
        fieldErrors.value.entry_date = 'Tanggal wajib diisi';
        valid = false;
    }
    if (!form.value.entry_no) {
        fieldErrors.value.entry_no = 'Nomor Referal wajib diisi';
        valid = false;
    }

    // Check if there are any entries
    if (form.value.lines.length === 0) {
        errorMessage.value = 'Minimal harus ada satu baris transaksi';
        valid = false;
    }

    // Check if all entries have account selected
    const hasEmptyAccount = form.value.lines.some((line) => !line.account_id);
    if (hasEmptyAccount) {
        errorMessage.value = 'Semua baris harus memiliki akun yang dipilih';
        valid = false;
    }

    // Check if all entries have either debit or credit (not both, not empty)
    const hasInvalidAmount = form.value.lines.some((line) => {
        const debitValue = Number(line.debit) || 0;
        const creditValue = Number(line.credit) || 0;

        // Tidak boleh keduanya kosong
        if (debitValue === 0 && creditValue === 0) {
            return true;
        }

        // Tidak boleh keduanya terisi (seharusnya sudah diprevention oleh UI)
        if (debitValue > 0 && creditValue > 0) {
            return true;
        }

        return false;
    });

    if (hasInvalidAmount) {
        errorMessage.value = 'Setiap baris harus memiliki nilai debit ATAU credit (tidak boleh kosong dan tidak boleh keduanya terisi)';
        valid = false;
    }

    // Check balance
    if (totalDebit.value !== totalCredit.value) {
        debitCreditError.value = `Total debit (${formatCurrency(totalDebit.value)}) dan credit (${formatCurrency(totalCredit.value)}) harus sama!`;
        valid = false;
    }

    if (totalDebit.value === 0) {
        debitCreditError.value = 'Total transaksi tidak boleh kosong';
        valid = false;
    }

    return valid;
};

const formatDate = (date) => {
    if (!date) return '';
    if (typeof date === 'string') return date;
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const handleSubmit = async () => {
    // Jalankan validasi terlebih dahulu
    if (!validateForm()) {
        return;
    }

    processing.value = true;
    try {
        const payload = {
            entry_date: formatDate(form.value.entry_date),
            entry_no: form.value.entry_no,
            reference: form.value.reference,
            lines: form.value.lines.map((line) => ({
                account_id: line.account_id,
                debit: Number(line.debit) || 0,
                credit: Number(line.credit) || 0
            }))
        };

        if (id) {
            await apiClient.put(`/journal-entries/${id}`, payload);
            toast.add({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Jurnal berhasil diperbarui!',
                life: 3000
            });
        } else {
            await apiClient.post('/journal-entries', payload);
            toast.add({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Jurnal berhasil disimpan!',
                life: 3000
            });
        }

        router.push({ name: 'jurnal-umum-list' });
    } catch (error) {
        const message = error.response?.data?.message || 'Terjadi kesalahan saat menyimpan!';
        errorMessage.value = message;
        toast.add({
            severity: 'error',
            summary: 'Gagal',
            detail: message,
            life: 5000
        });
    } finally {
        processing.value = false;
    }
};

const loadData = async () => {
    if (!id) return;

    try {
        const response = await apiClient.get(`/journal-entries/${id}`);
        const data = response.data;

        form.value.entry_date = data.entry_date ? new Date(data.entry_date) : '';
        form.value.entry_no = data.entry_no;
        form.value.reference = data.reference;
        form.value.lines = (data.lines || []).map((line) => ({
            account_id: line.account_id,
            debit: Number(line.debit) || null,
            credit: Number(line.credit) || null
        }));

        // Ensure at least one line exists
        if (form.value.lines.length === 0) {
            form.value.lines.push({ account_id: '', debit: null, credit: null });
        }
    } catch (error) {
        errorMessage.value = 'Gagal memuat data jurnal';
        toast.add({
            severity: 'error',
            summary: 'Gagal',
            detail: 'Gagal memuat data jurnal',
            life: 5000
        });
        router.push({ name: 'jurnal-umum-list' });
    }
};

// Lifecycle
onMounted(async () => {
    await loadCoaOptions();
    await loadData();
});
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

/* Style untuk disabled input */
.p-inputnumber.opacity-50 {
    pointer-events: none;
}
</style>
