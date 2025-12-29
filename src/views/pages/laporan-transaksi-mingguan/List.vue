<script setup>
import apiClient from '@/axios';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref, watch } from 'vue';
import MonthRangePicker from './MonthRangePicker.vue';

const dateRange = ref(null);
const cashInData = ref([]);
const cashOutData = ref([]);
const totalCashInAllWeeks = ref(0);
const totalCashOutAllWeeks = ref(0);
const breakdownData = ref([]);
const loading = ref(false);
const toast = useToast();
const searchVisible = ref(false);
const monthFilter = ref(null);
const saldoBankData = ref([]);
const savingConfig = ref(false);
const showCoaModalForBank = ref(false);
const selectedBankIndex = ref(null);
const selectedCoaModal = ref(null);
const coaList = ref([]);
const coaTotal = ref(0);
const coaLoading = ref(false);
const coaSearch = ref('');
const coaPage = ref(0);
const coaRowsPerPage = ref(5);
const selectedBankCoaInfo = ref({});

const weekLockStatus = ref({});
const isBankConfigured = ref(false);
const showBankConfigDialog = ref(false);
const bankConfigAccounts = ref([{ account_id: null }, { account_id: null }, { account_id: null }, { account_id: null }, { account_id: null }]);

const loadCOAList = async () => {
    await fetchCoaListForBank();
};

const updateBreakdownDate = async (item) => {
    try {
        const payload = {
            id: item.id,
            source: item.source,
            tanggal: formatDateForAPI(item.tanggal)
        };

        // Tambahkan detail_id untuk penggantian dan pengadaan
        if (item.source === 'penggantian' || item.source === 'pengadaan') {
            payload.detail_id = item.detail_id;
        }

        await apiClient.post('/laporan/mingguan/breakdown/update-date', payload);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Tanggal berhasil diperbarui',
            life: 3000
        });

        getData();
    } catch (error) {
        console.error('Error updating breakdown date:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal memperbarui tanggal',
            life: 3000
        });
    }
};

const checkBankConfig = async () => {
    try {
        const response = await apiClient.get('/laporan/mingguan/saldo-bank/config');

        console.log('🔍 Bank config check:', response.data);

        if (response?.data?.success && response.data.data && response.data.data.length === 5) {
            isBankConfigured.value = true;
            bankConfigAccounts.value = response.data.data.map((acc, index) => ({
                account_id: acc.account_id,
                account_code: acc.account?.code || acc.account_code,
                account_name: acc.account?.name || acc.account_name,
                order: index + 1
            }));

            response.data.data.forEach((acc) => {
                if (acc.account_id && acc.account) {
                    selectedBankCoaInfo.value[acc.account_id] = {
                        code: acc.account.code,
                        name: acc.account.name
                    };
                }
            });
        } else {
            isBankConfigured.value = false;
            bankConfigAccounts.value = [{ account_id: null }, { account_id: null }, { account_id: null }, { account_id: null }, { account_id: null }];
        }
    } catch (error) {
        console.error('❌ Error checking bank config:', error);
        isBankConfigured.value = false;
        bankConfigAccounts.value = [{ account_id: null }, { account_id: null }, { account_id: null }, { account_id: null }, { account_id: null }];
    }
};

const saveBankConfig = async () => {
    if (!dateRange.value || dateRange.value.length !== 2) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Silakan pilih periode terlebih dahulu',
            life: 3000
        });
        return;
    }

    const accountsWithoutId = bankConfigAccounts.value.some((acc) => !acc.account_id);
    if (accountsWithoutId) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Semua akun bank harus dipilih',
            life: 3000
        });
        return;
    }

    savingConfig.value = true;

    try {
        // ✅ Kirim hanya account_id, order akan auto-generate di backend
        const payload = {
            accounts: bankConfigAccounts.value.map((acc) => ({
                account_id: acc.account_id
            }))
        };

        console.log('📤 Sending payload:', payload);

        const response = await apiClient.post('/laporan/mingguan/saldo-bank/config', payload);

        console.log('✅ Response:', response.data);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: '5 akun bank berhasil dikonfigurasi',
            life: 3000
        });

        showBankConfigDialog.value = false;
        isBankConfigured.value = true;

        // ✅ Reload data untuk mendapatkan konfigurasi terbaru
        await getData();
    } catch (error) {
        console.error('❌ Error saving bank config:', error);
        console.error('Response:', error.response?.data);

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menyimpan konfigurasi akun bank',
            life: 3000
        });
    } finally {
        savingConfig.value = false;
    }
};

const onCoaPage = (event) => {
    console.log('📄 Page changed:', event.page);
    coaPage.value = event.page;
    fetchCoaListForBank(event.page, coaSearch.value);
};

const onCoaRowsPerPageChange = () => {
    coaPage.value = 0;
    fetchCoaListForBank(coaPage.value, coaSearch.value);
};

const onCoaRowSelect = (event) => {
    selectedCoaModal.value = event.data;
};

const openCoaModalForBank = (index) => {
    selectedBankIndex.value = index;
    selectedCoaModal.value = null;
    showCoaModalForBank.value = true;
    coaPage.value = 0;
    coaSearch.value = '';

    fetchCoaListForBank();
};

const fetchCoaListForBank = async (page = 0, search = '') => {
    coaLoading.value = true;
    try {
        const params = {
            search: search || coaSearch.value,
            page: (page || coaPage.value) + 1,
            rows: coaRowsPerPage.value,
            active: 1 // ✅ Ubah dari true ke 1
        };

        console.log('🔍 Fetching COA with params:', params);

        const response = await apiClient.get('/accounts', { params });

        coaList.value = response.data.data || [];
        coaTotal.value = response.data.total || 0;

        console.log('✅ COA fetched:', {
            count: coaList.value.length,
            total: coaTotal.value,
            page: params.page
        });
    } catch (error) {
        console.error('❌ Error fetching COA:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Gagal memuat daftar COA',
            life: 3000
        });
        coaList.value = [];
        coaTotal.value = 0;
    } finally {
        coaLoading.value = false;
    }
};

const confirmCoaForBank = () => {
    if (selectedCoaModal.value && selectedBankIndex.value !== null) {
        bankConfigAccounts.value[selectedBankIndex.value].account_id = selectedCoaModal.value.id;
        closeCoaModalForBank();
    }
};

const closeCoaModalForBank = () => {
    showCoaModalForBank.value = false;
    selectedCoaModal.value = null;
    selectedBankIndex.value = null;

    coaSearch.value = '';
    coaPage.value = 0;
};

const getBankAccountName = (accountId) => {
    if (selectedBankCoaInfo.value[accountId]) {
        const info = selectedBankCoaInfo.value[accountId];
        return `${info.code} - ${info.name}`;
    }

    const coa = coaList.value.find((c) => c.id === accountId);
    if (coa) {
        selectedBankCoaInfo.value[accountId] = {
            code: coa.code,
            name: coa.name
        };
        return `${coa.code} - ${coa.name}`;
    }

    return '';
};

let searchTimeout = null;
watch(coaSearch, (val) => {
    if (searchTimeout) clearTimeout(searchTimeout);

    searchTimeout = setTimeout(() => {
        console.log('🔍 Search changed:', val);
        coaPage.value = 0;
        fetchCoaListForBank(0, val);
    }, 300); // Debounce 300ms
});

const onCellEditComplete = async (event) => {
    const { data, newValue, field } = event;

    if (data.isTotal) return;

    // ✅ Convert to number and validate
    const numericValue = typeof newValue === 'number' ? newValue : parseInt(newValue) || 0;

    if (numericValue < 0) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Saldo tidak boleh negatif',
            life: 3000
        });
        return;
    }

    const weekNumber = parseInt(field.replace('week', ''));
    data[field] = numericValue;
    recalculateSaldoBankTotal();

    // ✅ Ambil ID yang sesuai dengan week
    const rekapSaldoBankId = data[`week${weekNumber}_id`];

    if (!rekapSaldoBankId) {
        console.error('❌ Rekap Saldo Bank ID not found for week:', weekNumber);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'ID saldo bank tidak ditemukan. Silakan refresh halaman.',
            life: 3000
        });
        return;
    }

    await saveSaldoBank(rekapSaldoBankId, weekNumber, numericValue);
};

const saveSaldoBank = async (rekapSaldoBankId, weekNumber, saldo) => {
    if (!dateRange.value || dateRange.value.length !== 2) {
        console.error('❌ No date range selected');
        return;
    }

    const startDate = new Date(dateRange.value[0]);

    const payload = {
        year: startDate.getFullYear(),
        month: startDate.getMonth() + 1,
        week: weekNumber,
        accounts: [
            {
                id: rekapSaldoBankId, // ✅ Langsung pakai rekap_saldo_bank.id
                saldo: saldo
            }
        ]
    };

    console.log('💾 Saving saldo:', payload);

    try {
        const response = await apiClient.post('/laporan/mingguan/saldo-bank/input', payload);

        console.log('✅ Save response:', response.data);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Saldo berhasil disimpan',
            life: 2000
        });
    } catch (error) {
        console.error('❌ Error saving saldo:', error);
        console.error('Error response:', error.response?.data);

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
        totalRow[weekField] = saldoBankData.value
            .filter((row) => !row.isTotal)
            .reduce((sum, row) => {
                const value = row[weekField];
                const numValue = typeof value === 'number' ? value : parseInt(value) || 0;
                return sum + numValue;
            }, 0);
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

        getData();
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

        console.log('📊 API Response:', response.data);

        if (response?.data?.data) {
            cashInData.value = response.data.data.cash_in || [];
            cashOutData.value = response.data.data.cash_out || [];
            breakdownData.value = response.data.data.breakdown || [];
            totalCashInAllWeeks.value = response.data.data.total_cash_in_all_weeks || 0;
            totalCashOutAllWeeks.value = response.data.data.total_cash_out_all_weeks || 0;

            console.log('✅ Transformed Data:', {
                cashIn: cashInData.value.length,
                cashOut: cashOutData.value.length,
                breakdown: breakdownData.value.length
            });

            // Process saldo bank data
            const weeklyReports = response.data.data.weekly_reports || [];
            const saldoBankRows = [];

            const allAccounts = new Map();
            weeklyReports.forEach((report) => {
                if (report.saldo_bank?.accounts) {
                    report.saldo_bank.accounts.forEach((acc) => {
                        const key = acc.account_id;
                        if (!allAccounts.has(key)) {
                            allAccounts.set(key, {
                                account_id: acc.account_id,
                                account_code: acc.account_code,
                                account_name: acc.account_name
                            });
                        }
                    });
                }
            });

            // ✅ Buat row untuk setiap akun dengan menyimpan ID untuk setiap week
            allAccounts.forEach((accountInfo) => {
                const row = {
                    description: `${accountInfo.account_code} - ${accountInfo.account_name}`,
                    account_code: accountInfo.account_code,
                    account_id: accountInfo.account_id,
                    week1: 0,
                    week2: 0,
                    week3: 0,
                    week4: 0,
                    week5: 0,
                    // ✅ Simpan rekap_saldo_bank.id untuk setiap week
                    week1_id: null,
                    week2_id: null,
                    week3_id: null,
                    week4_id: null,
                    week5_id: null
                };

                weeklyReports.forEach((report, index) => {
                    const account = report.saldo_bank?.accounts?.find((a) => a.account_id === accountInfo.account_id);
                    if (account) {
                        row[`week${index + 1}`] = account.saldo || 0;
                        row[`week${index + 1}_id`] = account.id; // ✅ Simpan rekap_saldo_bank.id
                    }
                });

                saldoBankRows.push(row);
            });

            // Total row tetap sama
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
            weeklyReports.forEach((report, index) => {
                if (report.saldo_bank?.accounts && report.saldo_bank.accounts.length > 0) {
                    const isLocked = report.saldo_bank.accounts[0].is_locked;
                    weekLockStatus.value[index + 1] = isLocked;
                }
            });

            weekColumns.value.forEach((week, index) => {
                if (weeklyReports[index]?.saldo_bank?.tanggal_jumat) {
                    week.tanggalJumat = weeklyReports[index].saldo_bank.tanggal_jumat;
                    week.weekNumber = index + 1;
                }
            });
        }
    } catch (error) {
        console.error('❌ API Error:', error);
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
                <div class="total-row bg-green-50 px-4 py-3 flex rounded-b-lg border-t-2 border-green-600">
                    <div class="font-bold text-green-700" style="min-width: 20rem">TOTAL ESTIMASI UANG MASUK (SEMUA WEEK)</div>
                    <div class="flex-1 flex justify-end">
                        <div class="font-bold text-green-700 text-right text-xl">
                            {{ formatCurrency(totalCashInAllWeeks) }}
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

                    <!-- <Column field="tanggal" header="TANGGAL" style="min-width: 12rem">
                        <template #body="slotProps">
                            <div class="text-center text-sm">
                                {{ formatDate(slotProps.data.tanggal) }}
                            </div>
                        </template>
                    </Column> -->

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
                <div class="total-row bg-red-50 px-4 py-3 flex rounded-b-lg border-t-2 border-red-600">
                    <div class="font-bold text-red-700" style="min-width: 20rem">TOTAL ESTIMASI UANG KELUAR (SEMUA WEEK)</div>
                    <div class="flex-1 flex justify-end">
                        <div class="font-bold text-red-700 text-right text-xl">
                            {{ formatCurrency(totalCashOutAllWeeks) }}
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
                            <!-- SEMUA ITEM SEKARANG BISA EDIT TANGGAL -->
                            <div class="text-center text-sm">
                                <Calendar v-model="slotProps.data.tanggal" dateFormat="dd/mm/yy" showIcon @date-select="updateBreakdownDate(slotProps.data)" class="w-full" />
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
            <Dialog v-model:visible="showBankConfigDialog" modal header="Konfigurasi 5 Akun Bank" :style="{ width: '80rem' }">
                <div class="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
                    <p class="text-sm text-yellow-800 dark:text-yellow-200">
                        <i class="pi pi-exclamation-triangle mr-2"></i>
                        <strong>Perhatian:</strong> Konfigurasi ini hanya dapat dilakukan SEKALI.
                    </p>
                </div>

                <div class="space-y-4">
                    <div v-for="(account, index) in bankConfigAccounts" :key="index" class="field">
                        <label class="block mb-2 font-medium"> Akun Bank {{ index + 1 }} <span class="text-red-500">*</span> </label>
                        <div class="flex gap-2">
                            <!-- ✅ PERBAIKAN: Tampilkan nama akun yang sudah dipilih -->
                            <InputText :value="getBankAccountName(account.account_id)" placeholder="Pilih Akun Bank" readonly class="flex-1 bg-gray-50 dark:bg-gray-700" />
                            <Button icon="pi pi-search" size="small" severity="success" @click="openCoaModalForBank(index)" />
                        </div>
                        <!-- ✅ TAMBAHKAN: Info akun yang dipilih -->
                        <small v-if="account.account_id" class="text-gray-500 dark:text-gray-400"> ID: {{ account.account_id }} </small>
                    </div>
                </div>

                <template #footer>
                    <Button label="Batal" icon="pi pi-times" @click="showBankConfigDialog = false" text />
                    <Button label="Simpan Konfigurasi" icon="pi pi-check" @click="saveBankConfig" severity="success" :loading="savingConfig" />
                </template>
            </Dialog>

            <Dialog v-model:visible="showCoaModalForBank" :style="{ width: '900px' }" header="Pilih COA Bank" :modal="true" @hide="closeCoaModalForBank">
                <div>
                    <div class="flex justify-between items-center mb-4 gap-4">
                        <div class="flex items-center gap-2">
                            <span class="text-sm">Show</span>
                            <Dropdown v-model="coaRowsPerPage" :options="[5, 10, 25, 50]" class="w-24" @change="onCoaRowsPerPageChange" />
                            <span class="text-sm">entries</span>
                        </div>
                        <div class="flex-1 max-w-md">
                            <InputText v-model="coaSearch" placeholder="Cari kode atau nama akun..." class="w-full" :disabled="coaLoading">
                                <template #prefix>
                                    <i class="pi pi-search mr-2"></i>
                                </template>
                            </InputText>
                        </div>
                    </div>

                    <!-- ✅ TAMBAHKAN: Info loading dan hasil pencarian -->
                    <div v-if="coaLoading" class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-2xl text-primary"></i>
                        <p class="text-sm text-gray-500 mt-2">Memuat data...</p>
                    </div>

                    <DataTable
                        v-else
                        :value="coaList"
                        :paginator="true"
                        :rows="coaRowsPerPage"
                        :totalRecords="coaTotal"
                        :loading="coaLoading"
                        @page="onCoaPage"
                        :lazy="true"
                        selectionMode="single"
                        v-model:selection="selectedCoaModal"
                        @rowSelect="onCoaRowSelect"
                        class="text-sm"
                    >
                        <template #empty>
                            <div class="text-center py-6">
                                <i class="pi pi-inbox text-4xl text-gray-400 mb-3"></i>
                                <p class="text-gray-500">
                                    {{ coaSearch ? 'Tidak ada data yang cocok dengan pencarian' : 'Tidak ada data COA' }}
                                </p>
                            </div>
                        </template>

                        <Column field="code" header="Kode" :sortable="false" style="width: 30%">
                            <template #body="slotProps">
                                <span class="font-mono font-semibold">{{ slotProps.data.code }}</span>
                            </template>
                        </Column>

                        <Column field="name" header="Nama Akun" :sortable="false" style="width: 70%">
                            <template #body="slotProps">
                                <span>{{ slotProps.data.name }}</span>
                            </template>
                        </Column>
                    </DataTable>

                    <!-- ✅ TAMBAHKAN: Info akun yang dipilih -->
                    <div v-if="selectedCoaModal" class="mt-4 p-3 bg-green-50 dark:bg-green-900 rounded-lg border border-green-200 dark:border-green-700">
                        <p class="text-sm text-green-800 dark:text-green-200">
                            <i class="pi pi-check-circle mr-2"></i>
                            <strong>Dipilih:</strong> {{ selectedCoaModal.code }} - {{ selectedCoaModal.name }}
                        </p>
                    </div>

                    <div class="flex justify-between items-center gap-2 mt-4">
                        <p class="text-sm text-gray-500">Total: {{ coaTotal }} akun</p>
                        <div class="flex gap-2">
                            <Button label="Tutup" @click="closeCoaModalForBank" severity="secondary" outlined />
                            <Button label="Pilih COA" @click="confirmCoaForBank" :disabled="!selectedCoaModal" severity="success" />
                        </div>
                    </div>
                </div>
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
