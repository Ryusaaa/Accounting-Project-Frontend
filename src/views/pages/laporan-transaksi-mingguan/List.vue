<script setup>
import apiClient from '@/axios';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import MonthRangePicker from './MonthRangePicker.vue';

const dateRange = ref(null);
const cashInData = ref([]);
const cashOutData = ref([]);
const breakdownData = ref([]);
const loading = ref(false);
const toast = useToast();
const searchVisible = ref(false);
const monthFilter = ref(null);
const saldoBankData = ref([]);
const showBankConfigDialog = ref(false);
const isBankConfigured = ref(false);
const bankConfigAccounts = ref([
    { account_id: null, order: 1 },
    { account_id: null, order: 2 },
    { account_id: null, order: 3 },
    { account_id: null, order: 4 },
    { account_id: null, order: 5 }
]);
const savingConfig = ref(false);
const coaList = ref([]);
const weekLockStatus = ref({});

const loadCOAList = async () => {
    try {
        const response = await apiClient.get('/config-jurnal-moduls/accounts/list');
        if (response.data.success) {
            coaList.value = response.data.data.filter((coa) => coa.code.startsWith('1-1') || coa.code.startsWith('11') || coa.code.startsWith('1.1'));
        }
    } catch (error) {
        console.error('Error loading COA list:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data COA',
            life: 3000
        });
    }
};

const checkBankConfig = async () => {
    try {
        const response = await apiClient.get('/laporan/mingguan/saldo-bank/config');
        isBankConfigured.value = response.data.is_configured;
    } catch (error) {
        console.error('Error checking bank config:', error);
    }
};

const getCoaDisplay = (id) => {
    const coa = coaList.value.find((c) => c.id === id);
    return coa ? `${coa.code} - ${coa.name}` : '';
};

const saveBankConfig = async () => {
    // Validate all accounts selected
    const hasEmpty = bankConfigAccounts.value.some((acc) => !acc.account_id);
    if (hasEmpty) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Semua 5 akun bank harus dipilih',
            life: 3000
        });
        return;
    }

    // Check duplicates
    const accountIds = bankConfigAccounts.value.map((acc) => acc.account_id);
    const hasDuplicate = accountIds.length !== new Set(accountIds).size;
    if (hasDuplicate) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Tidak boleh ada akun bank yang sama',
            life: 3000
        });
        return;
    }

    savingConfig.value = true;

    try {
        await apiClient.post('/laporan/mingguan/saldo-bank/config', {
            accounts: bankConfigAccounts.value
        });

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: '5 akun bank berhasil dikonfigurasi',
            life: 3000
        });

        showBankConfigDialog.value = false;
        isBankConfigured.value = true;
        getData(); // Reload data
    } catch (error) {
        console.error('Error saving bank config:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menyimpan konfigurasi',
            life: 3000
        });
    } finally {
        savingConfig.value = false;
    }
};

const onCellEditComplete = async (event) => {
    const { data, newValue, field } = event;

    if (data.isTotal) return; // Cannot edit total row

    // Validate
    if (newValue < 0) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Saldo tidak boleh negatif',
            life: 3000
        });
        return;
    }

    // Extract week number from field (week1, week2, etc.)
    const weekNumber = parseInt(field.replace('week', ''));

    // Update local data
    data[field] = newValue;

    // Recalculate total
    recalculateSaldoBankTotal();

    await saveSaldoBank(data.account_id, weekNumber, newValue);
};

const saveSaldoBank = async (accountId, weekNumber, saldo) => {
    if (!dateRange.value || dateRange.value.length !== 2) return;

    const startDate = new Date(dateRange.value[0]);

    try {
        await apiClient.post('/laporan/mingguan/saldo-bank/input', {
            year: startDate.getFullYear(),
            month: startDate.getMonth() + 1,
            week: weekNumber,
            accounts: [
                {
                    id: accountId,
                    saldo: saldo
                }
            ]
        });

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Saldo berhasil disimpan',
            life: 2000
        });
    } catch (error) {
        console.error('Error saving saldo:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menyimpan saldo',
            life: 3000
        });
    }
};

const recalculateSaldoBankTotal = () => {
    const totalRow = saldoBankData.value.find((row) => row.isTotal);
    if (!totalRow) return;

    for (let i = 1; i <= 5; i++) {
        const weekField = `week${i}`;
        totalRow[weekField] = saldoBankData.value.filter((row) => !row.isTotal).reduce((sum, row) => sum + (row[weekField] || 0), 0);
    }
};

const lockWeek = async (weekNumber) => {
    if (!dateRange.value || dateRange.value.length !== 2) return;

    const startDate = new Date(dateRange.value[0]);

    try {
        await apiClient.post('/laporan/mingguan/saldo-bank/lock', {
            year: startDate.getFullYear(),
            month: startDate.getMonth() + 1,
            week: weekNumber
        });

        weekLockStatus.value[weekNumber] = true;

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: `Week ${weekNumber} berhasil dikunci`,
            life: 3000
        });

        getData(); // Reload data
    } catch (error) {
        console.error('Error locking week:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal mengunci week',
            life: 3000
        });
    }
};

const canEditWeek = (weekNumber) => {
    if (weekNumber === 1) return true;
    return weekLockStatus.value[weekNumber - 1] === true;
};

const canLockWeek = (weekNumber) => {
    if (weekNumber === 1) return true;

    return weekLockStatus.value[weekNumber - 1] === true;
};

const isWeekLocked = (weekNumber) => {
    return weekLockStatus.value[weekNumber] === true;
};

// Columns for weeks (1-5)
const weekColumns = computed(() => {
    const weeks = [];

    if (!dateRange.value || dateRange.value.length !== 2) {
        for (let i = 1; i <= 5; i++) {
            weeks.push({
                field: `week${i}`,
                header: `WEEK ${i}`
            });
        }
        return weeks;
    }

    const startDate = new Date(dateRange.value[0]);
    const endDate = new Date(dateRange.value[1]);

    let currentWeekStart = new Date(startDate);
    let weekNumber = 1;
    const maxWeeks = 5;

    while (currentWeekStart <= endDate && weekNumber <= maxWeeks) {
        const weekEnd = new Date(currentWeekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);

        if (weekEnd > endDate) {
            weeks.push({
                field: `week${weekNumber}`,
                header: `WEEK ${weekNumber}`,
                dateRange: `${formatShortDate(currentWeekStart)} - ${formatShortDate(endDate)}`
            });
            weekNumber++;
            break;
        } else {
            weeks.push({
                field: `week${weekNumber}`,
                header: `WEEK ${weekNumber}`,
                dateRange: `${formatShortDate(currentWeekStart)} - ${formatShortDate(weekEnd)}`
            });
        }

        currentWeekStart.setDate(currentWeekStart.getDate() + 7);
        weekNumber++;
    }

    // Fill remaining weeks if less than 5
    while (weekNumber <= maxWeeks) {
        weeks.push({
            field: `week${weekNumber}`,
            header: `WEEK ${weekNumber}`
        });
        weekNumber++;
    }

    return weeks;
});

const formatShortDate = (date) => {
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
};

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return '-';
    return new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

const buildApiParams = () => {
    const params = {};
    if (dateRange.value && dateRange.value.length === 2) {
        params.start_date = formatDateForAPI(dateRange.value[0]);
        params.end_date = formatDateForAPI(dateRange.value[1]);
    }
    return params;
};

const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

const getData = async () => {
    loading.value = true;
    try {
        const params = buildApiParams();
        const response = await apiClient.get('/laporan/mingguan', { params });

        if (response?.data?.data) {
            cashInData.value = response.data.data.cash_in || [];
            cashOutData.value = response.data.data.cash_out || [];
            breakdownData.value = response.data.data.breakdown || [];

            // Process saldo bank data
            const weeklyReports = response.data.data.weekly_reports || [];
            const saldoBankRows = [];

            // Get unique accounts from all weeks
            const allAccounts = new Set();
            weeklyReports.forEach((report) => {
                if (report.saldo_bank?.accounts) {
                    report.saldo_bank.accounts.forEach((acc) => {
                        allAccounts.add(acc.account_code + '|' + acc.account_name);
                    });
                }
            });

            // Create row for each account
            allAccounts.forEach((accountKey) => {
                const [code, name] = accountKey.split('|');
                const row = {
                    description: `${code} - ${name}`,
                    account_code: code,
                    week1: 0,
                    week2: 0,
                    week3: 0,
                    week4: 0,
                    week5: 0
                };

                weeklyReports.forEach((report, index) => {
                    const account = report.saldo_bank?.accounts?.find((a) => a.account_code === code);
                    if (account) {
                        row[`week${index + 1}`] = account.saldo || 0;
                        row.account_id = account.account_id; // Store for editing
                    }
                });

                saldoBankRows.push(row);
            });

            // Add total row
            saldoBankRows.push({
                description: 'TOTAL SALDO BANK',
                week1: weeklyReports[0]?.saldo_bank?.total || 0,
                week2: weeklyReports[1]?.saldo_bank?.total || 0,
                week3: weeklyReports[2]?.saldo_bank?.total || 0,
                week4: weeklyReports[3]?.saldo_bank?.total || 0,
                week5: weeklyReports[4]?.saldo_bank?.total || 0,
                isTotal: true
            });

            saldoBankData.value = saldoBankRows;

            // Update week lock status
            weeklyReports.forEach((report, index) => {
                if (report.saldo_bank?.accounts && report.saldo_bank.accounts.length > 0) {
                    const isLocked = report.saldo_bank.accounts[0].is_locked;
                    weekLockStatus.value[index + 1] = isLocked;
                }
            });

            // Update week columns with Friday dates
            weekColumns.value.forEach((week, index) => {
                if (weeklyReports[index]?.saldo_bank?.tanggal_jumat) {
                    week.tanggalJumat = weeklyReports[index].saldo_bank.tanggal_jumat;
                    week.weekNumber = index + 1;
                }
            });
        }
    } catch (error) {
        console.error('API Error:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat data laporan',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

const onMonthRangeChange = (range) => {
    dateRange.value = range;
    if (range) {
        getData();
    }
};

const toggleSearch = () => {
    searchVisible.value = !searchVisible.value;
};

const handleSearch = () => {
    if (monthFilter.value) {
        dateRange.value = monthFilter.value;
        getData();
        searchVisible.value = false;
    }
};

const handleReset = () => {
    monthFilter.value = null;
    dateRange.value = null;
    getData();
};

// Calculate totals
const cashInTotal = computed(() => {
    const totals = { week1: 0, week2: 0, week3: 0, week4: 0, week5: 0 };
    cashInData.value.forEach((item) => {
        for (let i = 1; i <= 5; i++) {
            totals[`week${i}`] += item[`week${i}`] || 0;
        }
    });
    return totals;
});

const cashOutTotal = computed(() => {
    const totals = { week1: 0, week2: 0, week3: 0, week4: 0, week5: 0 };
    cashOutData.value.forEach((item) => {
        for (let i = 1; i <= 5; i++) {
            totals[`week${i}`] += item[`week${i}`] || 0;
        }
    });
    return totals;
});

onMounted(() => {
    loadCOAList();
    checkBankConfig();
    getData();
});
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <h4 class="m-0 font-semibold text-xl">Laporan Transaksi Mingguan</h4>
                </template>
                <template #end>
                    <Button label="Tambah Cash Out" icon="pi pi-plus" severity="success" @click="$router.push({ name: 'laporan_transaksi_mingguan_add' })" />
                </template>
            </Toolbar>

            <div class="mb-4 flex justify-between items-start">
                <div class="flex flex-col gap-3">
                    <Button label="Cari Data" icon="pi pi-search" severity="secondary" @click="toggleSearch" outlined />

                    <!-- Search Panel -->
                    <div v-if="searchVisible" class="search-panel bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700" style="width: 350px">
                        <h5 class="mb-3 font-semibold text-gray-700 dark:text-gray-300">Cari Data</h5>

                        <div class="mb-3">
                            <label class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300"> Bulan <span class="text-red-500">*</span> </label>
                            <MonthRangePicker v-model="monthFilter" placeholder="Bulan" class="w-full" :onlyMonth="true" />
                        </div>

                        <div class="flex gap-2 justify-end">
                            <Button label="Reset" icon="pi pi-refresh" severity="danger" @click="handleReset" outlined size="small" />
                            <Button label="Cari Data" icon="pi pi-search" severity="warning" @click="handleSearch" size="small" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- CASH IN Section -->
            <div class="mb-6">
                <div class="section-header bg-green-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg">CASH IN</div>
                <DataTable :value="cashInData" :loading="loading" responsiveLayout="scroll" class="section-table" showGridlines>
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Cash In</div>
                    </template>

                    <!-- CASH IN TABLE -->
                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="font-medium">{{ slotProps.data.description }}</span>
                        </template>
                    </Column>

                    <Column field="tanggal" header="TANGGAL" style="min-width: 12rem">
                        <template #body="slotProps">
                            <div class="text-center text-sm">
                                {{ formatDate(slotProps.data.tanggal) }}
                            </div>
                        </template>
                    </Column>

                    <Column v-for="week in weekColumns" :key="week.field" :field="week.field" style="min-width: 10rem">
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div class="text-right font-medium">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                    </Column>
                </DataTable>

                <!-- Total Cash In -->
                <div class="total-row bg-green-50 dark:bg-green-900 px-4 py-3 flex rounded-b-lg border-t-2 border-green-600">
                    <div class="font-bold text-green-700 dark:text-green-300" style="min-width: 20rem">TOTAL ESTIMASI UANG MASUK</div>
                    <div class="flex-1 flex">
                        <div v-for="week in weekColumns" :key="week.field" class="font-bold text-green-700 dark:text-green-300 text-right" style="min-width: 10rem; padding-right: 1rem">
                            {{ formatCurrency(cashInTotal[week.field]) }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- CASH OUT Section -->
            <div class="mb-6">
                <div class="section-header bg-red-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg">CASH OUT</div>
                <DataTable :value="cashOutData" :loading="loading" responsiveLayout="scroll" class="section-table" showGridlines>
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Cash Out</div>
                    </template>

                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="font-medium">{{ slotProps.data.description }}</span>
                        </template>
                    </Column>

                    <Column field="tanggal" header="TANGGAL" style="min-width: 12rem">
                        <template #body="slotProps">
                            <div class="text-center text-sm">
                                {{ formatDate(slotProps.data.tanggal) }}
                            </div>
                        </template>
                    </Column>

                    <Column v-for="week in weekColumns" :key="week.field" :field="week.field" style="min-width: 10rem">
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div class="text-right font-medium">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                    </Column>
                </DataTable>

                <!-- Total Cash Out -->
                <div class="total-row bg-red-50 dark:bg-red-900 px-4 py-3 flex rounded-b-lg border-t-2 border-red-600">
                    <div class="font-bold text-red-700 dark:text-red-300" style="min-width: 20rem">TOTAL ESTIMASI UANG KELUAR</div>
                    <div class="flex-1 flex">
                        <div v-for="week in weekColumns" :key="week.field" class="font-bold text-red-700 dark:text-red-300 text-right" style="min-width: 10rem; padding-right: 1rem">
                            {{ formatCurrency(cashOutTotal[week.field]) }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- BREAKDOWN CASH OUT Section -->
            <div class="mb-6">
                <div class="section-header bg-orange-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg">BREAKDOWN CASH OUT</div>
                <DataTable :value="breakdownData" :loading="loading" responsiveLayout="scroll" class="section-table" showGridlines>
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Breakdown</div>
                    </template>

                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="text-sm">{{ slotProps.data.description }}</span>
                        </template>
                    </Column>

                    <Column field="tanggal" header="TANGGAL" style="min-width: 12rem">
                        <template #body="slotProps">
                            <div class="text-center text-sm">
                                {{ formatDate(slotProps.data.tanggal) }}
                            </div>
                        </template>
                    </Column>

                    <Column v-for="week in weekColumns" :key="week.field" :field="week.field" style="min-width: 10rem">
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div class="text-right text-sm">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </div>

            <!-- REKAP SALDO BANK Section - EDITABLE -->
            <div class="mb-6">
                <div class="section-header bg-blue-600 text-white px-4 py-3 font-bold text-lg rounded-t-lg flex justify-between items-center">
                    <span>REKAP SALDO BANK PER HARI JUMAT</span>
                    <Button v-if="!isBankConfigured" label="Konfigurasi 5 Akun Bank" icon="pi pi-cog" severity="warning" size="small" @click="showBankConfigDialog = true" />
                </div>

                <DataTable :value="saldoBankData" :loading="loading" responsiveLayout="scroll" class="section-table" showGridlines editMode="cell" @cell-edit-complete="onCellEditComplete">
                    <template #empty>
                        <div class="text-center py-4 text-gray-500">Tidak ada data Saldo Bank. Silakan konfigurasi 5 akun bank terlebih dahulu.</div>
                    </template>

                    <Column field="description" header="KETERANGAN" frozen style="min-width: 20rem">
                        <template #body="slotProps">
                            <span class="font-medium" :class="{ 'text-blue-700 dark:text-blue-300': slotProps.data.isTotal }">
                                {{ slotProps.data.description }}
                            </span>
                        </template>
                    </Column>

                    <Column v-for="week in weekColumns" :key="week.field" :field="week.field" style="min-width: 10rem">
                        <template #header>
                            <div class="text-center w-full">
                                <div class="font-bold">{{ week.header }}</div>
                                <div v-if="week.dateRange" class="text-xs font-normal mt-1 whitespace-nowrap">
                                    {{ week.dateRange }}
                                </div>
                                <div v-if="week.tanggalJumat" class="text-xs font-normal mt-1 text-blue-300">Jumat, {{ formatDate(week.tanggalJumat) }}</div>
                            </div>
                        </template>
                        <template #body="slotProps">
                            <div v-if="slotProps.data.isTotal" class="text-right font-bold text-blue-700 dark:text-blue-300">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                            <div v-else class="text-right font-medium">
                                {{ formatCurrency(slotProps.data[week.field]) }}
                            </div>
                        </template>
                        <template #editor="{ data, field }">
                            <InputNumber v-if="!data.isTotal && canEditWeek(week.weekNumber)" v-model="data[field]" mode="currency" currency="IDR" locale="id-ID" class="w-full" autofocus />
                            <span v-else class="text-right font-medium">
                                {{ formatCurrency(data[field]) }}
                            </span>
                        </template>
                    </Column>
                </DataTable>

                <!-- Lock Week Buttons -->
                <div class="bg-blue-50 dark:bg-blue-900 px-4 py-3 flex gap-3 rounded-b-lg border-t-2 border-blue-600">
                    <Button
                        v-for="week in weekColumns"
                        :key="week.field"
                        :label="`Lock ${week.header}`"
                        icon="pi pi-lock"
                        severity="info"
                        size="small"
                        :disabled="!canLockWeek(week.weekNumber) || isWeekLocked(week.weekNumber)"
                        @click="lockWeek(week.weekNumber)"
                        outlined
                    />
                </div>
            </div>

            <!-- Bank Config Dialog -->
            <Dialog v-model:visible="showBankConfigDialog" modal header="Konfigurasi 5 Akun Bank" :style="{ width: '50rem' }">
                <div class="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
                    <p class="text-sm text-yellow-800 dark:text-yellow-200">
                        <i class="pi pi-exclamation-triangle mr-2"></i>
                        <strong>Perhatian:</strong> Konfigurasi ini hanya dapat dilakukan SEKALI dan tidak dapat diubah lagi. Pastikan Anda memilih 5 akun bank yang benar.
                    </p>
                </div>

                <div class="space-y-4">
                    <div v-for="(account, index) in bankConfigAccounts" :key="index" class="field">
                        <label class="block mb-2 font-medium"> Akun Bank {{ index + 1 }} <span class="text-red-500">*</span> </label>
                        <Dropdown v-model="account.account_id" :options="coaList" optionLabel="name" optionValue="id" placeholder="Pilih Akun Bank" filter class="w-full">
                            <template #value="slotProps">
                                <span v-if="slotProps.value">
                                    {{ getCoaDisplay(slotProps.value) }}
                                </span>
                            </template>
                            <template #option="slotProps">
                                <div>
                                    <div class="font-semibold">{{ slotProps.option.code }}</div>
                                    <div class="text-sm text-gray-600">{{ slotProps.option.name }}</div>
                                </div>
                            </template>
                        </Dropdown>
                    </div>
                </div>

                <template #footer>
                    <Button label="Batal" icon="pi pi-times" @click="showBankConfigDialog = false" text />
                    <Button label="Simpan Konfigurasi" icon="pi pi-check" @click="saveBankConfig" severity="success" :loading="savingConfig" />
                </template>
            </Dialog>

            <!-- Summary Info -->
            <div v-if="dateRange && dateRange.length === 2" class="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div class="text-sm text-gray-600 dark:text-gray-400">
                    <span class="font-medium">Periode: </span>
                    <span>{{ dateRange[0].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) }}</span>
                    <span v-if="dateRange[0].getMonth() !== dateRange[1].getMonth() || dateRange[0].getFullYear() !== dateRange[1].getFullYear()"> - {{ dateRange[1].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) }} </span>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@media (max-width: 1024px) {
    :deep(.section-table) {
        font-size: 0.875rem;
    }

    :deep(.section-table .p-datatable-thead > tr > th),
    :deep(.section-table .p-datatable-tbody > tr > td) {
        padding: 0.5rem 0.75rem;
    }
}

@media (max-width: 768px) {
    .section-header {
        font-size: 1rem;
        padding: 0.75rem 1rem;
    }

    :deep(.section-table) {
        font-size: 0.75rem;
    }

    :deep(.section-table .p-column-header-content) {
        flex-direction: column;
        gap: 0.25rem;
    }

    .total-row {
        flex-direction: column;
        gap: 0.5rem;
    }

    .total-row > div {
        width: 100% !important;
        min-width: auto !important;
    }
}

/* Overflow handling untuk mobile */
:deep(.p-datatable-wrapper) {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
}

/* Sticky first column on mobile */
@media (max-width: 768px) {
    :deep(.p-datatable-frozen-column) {
        position: sticky !important;
        left: 0;
        z-index: 1;
        background: white;
        box-shadow: 2px 0 4px rgba(0, 0, 0, 0.1);
    }

    :deep(.dark .p-datatable-frozen-column) {
        background: #1f2937;
    }
}
</style>
