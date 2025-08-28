<template>
    <div class="flex">
        <div class="card w-full">
            <header class="mb-6">
                <div class="font-semibold text-xl">{{ id ? 'Edit' : 'Tambah' }} Jurnal Umum</div>
            </header>

            <!-- Error Message -->
            <div v-if="errorMessage" class="bg-red-100 text-red-700 p-3 rounded mb-4">
                {{ errorMessage }}
            </div>

            <!-- Form Fields -->
            <div class="grid gap-6 w-8/12">
                <div class="flex flex-col">
                    <label for="entry_date" class="required mb-2 font-medium">Tanggal</label>
                    <Calendar 
                        id="entry_date" 
                        v-model="form.entry_date" 
                        dateFormat="dd/mm/yy" 
                        showIcon 
                        class="w-full"
                    />
                </div>

                <div class="flex flex-col">
                    <label for="entry_no" class="required mb-2 font-medium">Nomor Referal</label>
                    <InputText 
                        id="entry_no" 
                        v-model="form.entry_no" 
                        type="text" 
                        placeholder="Masukkan nomor referal" 
                        class="w-full"
                    />
                </div>

                <div class="flex flex-col">
                    <label for="reference" class="mb-2 font-medium">Keterangan</label>
                    <InputText 
                        id="reference" 
                        v-model="form.reference" 
                        type="text" 
                        placeholder="Masukkan keterangan (opsional)" 
                        class="w-full"
                    />
                </div>
            </div>

            <!-- Transaction Details -->
            <div class="mt-8">
                <label class="required font-medium text-lg mb-4 block">Detail Transaksi</label>
                
                <div class="border rounded-lg overflow-hidden">
                    <DataTable 
                        :value="form.lines" 
                        class="w-full"
                        :showGridlines="true"
                        stripedRows
                    >
                        <Column header="Nama COA" :style="{ minWidth: '250px' }">
                            <template #body="slotProps">
                                <Dropdown 
                                    v-model="slotProps.data.account_id"
                                    :options="coaOptions" 
                                    optionLabel="name"
                                    optionValue="id" 
                                    placeholder="Pilih Nama COA" 
                                    class="w-full"
                                    :showClear="true"
                                    filter
                                    filterPlaceholder="Cari COA..."
                                />
                            </template>
                        </Column>
                        
                        <Column header="Code COA" :style="{ width: '120px' }">
                            <template #body="slotProps">
                                <span class="text-gray-700 font-mono text-sm">
                                    {{ getAccountCode(slotProps.data.account_id) }}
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
                                    placeholder="0"
                                    :allowEmpty="true"
                                    @input="clearCreditOnDebitInput(slotProps.data)"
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
                                    placeholder="0"
                                    :allowEmpty="true"
                                    @input="clearDebitOnCreditInput(slotProps.data)"
                                    @focus="handleFocusCredit(slotProps.data)"
                                />
                            </template>
                        </Column>
                        
                        <Column header="Aksi" :style="{ width: '80px' }">
                            <template #body="slotProps">
                                <Button 
                                    icon="pi pi-trash" 
                                    severity="danger" 
                                    size="small"
                                    rounded
                                    @click="removeEntry(slotProps.index)"
                                    :disabled="form.lines.length <= 1"
                                />
                            </template>
                        </Column>
                    </DataTable>
                </div>

                <!-- Add Row Button -->
                <div class="mt-4">
                    <Button 
                        label="Tambah Baris" 
                        icon="pi pi-plus" 
                        severity="secondary"
                        @click="addEntry" 
                    />
                </div>

                <!-- Balance Summary -->
                <div class="mt-4 bg-gray-50 p-4 rounded-lg">
                    <div class="grid grid-cols-3 gap-4 text-sm">
                        <div>
                            <span class="font-medium">Total Debit:</span>
                            <div class="text-lg font-bold text-green-600">
                                {{ formatCurrency(totalDebit) }}
                            </div>
                        </div>
                        <div>
                            <span class="font-medium">Total Credit:</span>
                            <div class="text-lg font-bold text-blue-600">
                                {{ formatCurrency(totalCredit) }}
                            </div>
                        </div>
                        <div>
                            <span class="font-medium">Selisih:</span>
                            <div class="text-lg font-bold" :class="balanceClass">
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

            <!-- Form Actions -->
            <footer class="flex justify-end gap-3 mt-8 pt-4 border-t">
                <Button 
                    type="button" 
                    label="Batal" 
                    severity="secondary"
                    icon="pi pi-times"
                    @click="router.push({ name: 'jurnal-umum-list' })" 
                />
                <Button 
                    type="button" 
                    :label="processing ? 'Menyimpan...' : 'Simpan'"
                    :disabled="processing || !isFormValid"
                    icon="pi pi-save"
                    @click="handleSubmit" 
                />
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
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Reactive data
const coaOptions = ref([]);
const form = ref({
    entry_date: '',
    entry_no: '',
    reference: '',
    lines: [{ account_id: '', debit: null, credit: null }]
});

const debitCreditError = ref('');
const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const errorMessage = ref('');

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
    return form.value.entry_date && 
           form.value.entry_no && 
           totalDebit.value === totalCredit.value &&
           totalDebit.value > 0;
});

// Methods
const loadCoaOptions = async () => {
    try {
        const response = await apiClient.get('/accounts');
        coaOptions.value = (response.data.data || [])
            .filter(acc => acc.is_active)
            .map(acc => ({ id: acc.id, code: acc.code, name: acc.name }));
    } catch (error) {
        console.error('Failed to load COA options:', error);
        coaOptions.value = [];
    }
};

const getAccountCode = (accountId) => {
    const account = coaOptions.value.find(acc => acc.id === accountId);
    return account ? account.code : '-';
};

const getAccountName = (accountId) => {
    const account = coaOptions.value.find(acc => acc.id === accountId);
    return account ? account.name : '-';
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

const clearCreditOnDebitInput = (entry) => {
    if (entry.debit > 0) {
        entry.credit = null;
    }
};

const clearDebitOnCreditInput = (entry) => {
    if (entry.credit > 0) {
        entry.debit = null;
    }
};

const handleFocusDebit = (entry) => {
    if (entry.debit === 0) {
        entry.debit = null;
    }
};

const handleFocusCredit = (entry) => {
    if (entry.credit === 0) {
        entry.credit = null;
    }
};

const validateForm = () => {
    // Reset errors
    errorMessage.value = '';
    debitCreditError.value = '';

    // Check required fields
    if (!form.value.entry_date || !form.value.entry_no) {
        errorMessage.value = 'Tanggal dan Nomor Referal wajib diisi';
        return false;
    }

    // Check if there are any entries
    if (form.value.lines.length === 0) {
        errorMessage.value = 'Minimal harus ada satu baris transaksi';
        return false;
    }

    // Check if all entries have account selected
    const hasEmptyAccount = form.value.lines.some(line => !line.account_id);
    if (hasEmptyAccount) {
        errorMessage.value = 'Semua baris harus memiliki akun yang dipilih';
        return false;
    }

    // Check if all entries have either debit or credit
    const hasEmptyAmount = form.value.lines.some(line => 
        (Number(line.debit) || 0) === 0 && (Number(line.credit) || 0) === 0
    );
    if (hasEmptyAmount) {
        errorMessage.value = 'Semua baris harus memiliki nilai debit atau credit';
        return false;
    }

    // Check balance
    if (totalDebit.value !== totalCredit.value) {
        debitCreditError.value = `Total debit (${formatCurrency(totalDebit.value)}) dan credit (${formatCurrency(totalCredit.value)}) harus sama!`;
        return false;
    }

    if (totalDebit.value === 0) {
        debitCreditError.value = 'Total transaksi tidak boleh kosong';
        return false;
    }

    return true;
};

const formatDate = (date) => {
    if (!date) return '';
    if (typeof date === 'string') return date;
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const handleSubmit = async () => {
    if (!validateForm()) return;
    
    processing.value = true;
    try {
        const payload = {
            entry_date: formatDate(form.value.entry_date),
            entry_no: form.value.entry_no,
            reference: form.value.reference,
            lines: form.value.lines.map(line => ({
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
        form.value.lines = (data.lines || []).map(line => ({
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
</style>