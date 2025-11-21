<script setup>
import apiClient from '@/axios';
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
import { useToast } from 'primevue/usetoast';
import Sortable from 'sortablejs';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const id = route.params?.id;
const processing = ref(false);
const toast = useToast();
const taskTableBody = ref(null);
const detailTableBody = ref(null);
const terminTableBody = ref(null);
const errorMessage = ref('');

const clientOptions = ref([]);

const clientStatusFilter = ref(null);
const clientStatusOptions = ref([
    { label: 'Semua Status', value: null },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' }
]);
const fetchClientDetail = async (id) => {
    try {
        const response = await apiClient.get(`/clients/${id}`);
        if (response.data) {
            form.value.client_name = response.data.name;
        }
    } catch (e) {
        console.error(e);
    }
};

// Jenis Produk data
const jenisProdukList = ref([]);
const fetchJenisProduk = async () => {
    try {
        const response = await apiClient.get('/jenis-produk');
        jenisProdukList.value = response.data.data || [];
    } catch (error) {
        console.error('Error fetching jenis produk:', error);
        jenisProdukList.value = [];
    }
};

const form = ref({
    type: 'DIM',
    no_surat: null,
    number: '',
    perihal: '',
    lampiran: '',
    tanggal_terbit: new Date(),
    client_id: '',
    client_name: '',
    pic_name: '',
    nama_klien: '',
    perusahaan_klien: '',
    pic_phone: '',
    project_name: '',
    notes: '',
    syarat_ketentuan: '',
    tasks: [],
    details: [{ modul: '', qty: 1, satuan: 0, jenis_produk_id: null, total_manual: null }],
    discount_type: null,
    discount_value: 0,
    ppn_percent: 11,
    termins: [],
    biaya: null
});

// Client Modal Variables
const showClientModal = ref(false);
const clientSearch = ref('');
const clientList = ref([]);
const clientTotal = ref(0);
const clientLoading = ref(false);
const clientPage = ref(0);
const selectedClient = ref(null);
const clientRowsPerPage = ref(5);

// Client Sorting variables
const clientSortField = ref('name');
const clientSortOrder = ref(1);

// Custom sort function for client name (numeric-aware)
function clientNameSort(a, b) {
    // Extract trailing number if exists
    const regex = /^(.*?)(\d+)$/;
    const aMatch = a.name.match(regex);
    const bMatch = b.name.match(regex);
    if (aMatch && bMatch) {
        // Compare prefix first
        if (aMatch[1] !== bMatch[1]) {
            return aMatch[1].localeCompare(bMatch[1]);
        }
        // Compare numbers as numbers
        return parseInt(aMatch[2]) - parseInt(bMatch[2]);
    }
    // Fallback to normal string compare
    return a.name.localeCompare(b.name);
}

/* =======================
   DETAIL PEKERJAAN LOGIC
=========================*/
// Calculate row total, but if manual total is set, use it
const calculateRowTotal = (detail) => {
    const qty = parseFloat(detail.qty) || 0;
    const satuan = parseFloat(detail.satuan) || 0;
    const calculated = qty * satuan;

    // Auto-update total_manual dengan hasil perhitungan
    detail.total_manual = calculated;

    return calculated;
};

// Input total: format rupiah real-time di input, simpan angka mentah
const handleTotalInput = (idx, event) => {
    try {
        const input = event.target;

        // Get the current raw value from form
        let currentNumber = form.value.details[idx].total_manual || 0;

        // Get the typed character
        const newDigit = event.data;

        // Handle backspace
        if (event.inputType === 'deleteContentBackward') {
            // Convert current number to string and remove last digit
            currentNumber = Math.floor(currentNumber / 10);
        }
        // Handle new digit
        else if (newDigit && /\d/.test(newDigit)) {
            // Convert current number to string, append new digit, then convert back to number
            currentNumber = parseInt(currentNumber.toString() + newDigit);
        }

        // Update form with new value
        form.value.details[idx].total_manual = currentNumber;

        // Format and display
        const formatted = formatRupiahInput(currentNumber);
        input.value = formatted;

        // Set cursor position before decimal
        const cursorPos = formatted.indexOf(',');
        setTimeout(() => {
            input.setSelectionRange(cursorPos, cursorPos);
        }, 0);

        // Update totals
        updateTotals();
    } catch (error) {
        console.error('Error in handleTotalInput:', error);
        // Reset to 0 if there's an error
        form.value.details[idx].total_manual = 0;
        updateTotals();
    }
};

// Ganti method handleTotalInput yang bermasalah dengan yang ini:

const handleTotalInputSimple = (idx, event) => {
    try {
        const inputValue = event.target.value;
        // Hapus semua karakter non-digit
        const cleanValue = inputValue.replace(/[^\d]/g, '');
        // Convert ke number
        const numberValue = parseInt(cleanValue) || 0;

        // Update form value
        form.value.details[idx].total_manual = numberValue;

        // Update totals
        updateTotals();
    } catch (error) {
        console.error('Error in handleTotalInput:', error);
        form.value.details[idx].total_manual = 0;
        updateTotals();
    }
};

const handleTotalInputBlur = (idx, event) => {
    try {
        const input = event.target;
        const formattedValue = formatRupiahInput(form.value.details[idx].total_manual);
        // Set formatted value saat blur (kehilangan focus)
        input.value = formattedValue;
    } catch (error) {
        console.error('Error in handleTotalInputBlur:', error);
    }
};

// Atau gunakan approach yang lebih simple dengan v-model langsung
const handleTotalModelUpdate = (idx, value) => {
    // Jika menggunakan v-model dengan InputNumber
    form.value.details[idx].total_manual = value || 0;
    updateTotals();
};

const formatRupiahInput = (value) => {
    try {
        // Handle null/undefined/empty
        if (value === null || value === undefined || value === '') {
            return 'Rp 0,00';
        }

        // Make sure we're working with a number
        const num = parseInt(value.toString().replace(/[^\d]/g, '')) || 0;

        // Format without currency symbol first
        const formatted = new Intl.NumberFormat('id-ID', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            useGrouping: true
        }).format(num);

        // Add Rp prefix manually to ensure consistent spacing
        return `Rp ${formatted}`.replace('.', ',');
    } catch (e) {
        console.error('Error formatting currency:', e);
        return 'Rp 0,00';
    }
};

const updateTotals = () => {
    // Calculate subtotal from all details
    const subTotal = form.value.details.reduce((sum, detail) => {
        return sum + calculateRowTotal(detail);
    }, 0);

    totalJob.value = subTotal;
    // Besaran biaya akan diupdate otomatis oleh watcher grandTotal
};

/* =======================
   CLIENT MODAL LOGIC
=========================*/

const fetchClientList = async (page = 0, search = '') => {
    clientLoading.value = true;
    try {
        const sortDirection = clientSortOrder.value === 1 ? 'asc' : 'desc';

        const params = {
            search: search,
            page: page + 1,
            per_page: clientRowsPerPage.value,
            sort_by: clientSortField.value,
            sort_direction: sortDirection
        };

        // Tambahkan filter status jika dipilih
        if (clientStatusFilter.value) {
            params.status = clientStatusFilter.value;
        } else {
            // Default hanya tampilkan active jika tidak ada filter
            params.status = 'active';
        }

        const response = await apiClient.get('/clients', { params });

        const clients = response.data.data || [];

        clientList.value = clients.map((client) => ({
            id: client.id,
            name: client.name || '',
            pic_name: client.pic_name || client.pic || '',
            pic_phone: client.pic_phone || client.no_hp || '',
            perusahaan: client.perusahaan || client.company || '',
            domisili: client.domisili || '',
            category: client.category || client.kategori || '',
            npwp: client.npwp || '',
            nik: client.nik || '',
            status: client.status || 'active'
        }));

        clientTotal.value = response.data.total || response.data.meta?.total || clients.length;
    } catch (e) {
        console.error('Error fetching clients:', e);
        clientList.value = [];
        clientTotal.value = 0;
    } finally {
        clientLoading.value = false;
    }
};

const onClientPage = (event) => {
    console.log('Page changed:', event);
    clientPage.value = event.page;
    fetchClientList(event.page, clientSearch.value);
};

const onClientRowsPerPageChange = (event) => {
    console.log('Rows per page changed:', event);
    const newRows = typeof event === 'object' ? event.value : event;
    clientRowsPerPage.value = newRows;
    clientPage.value = 0; // Reset to first page
    fetchClientList(0, clientSearch.value);
};
const onClientSort = (event) => {
    console.log('Sort event triggered:', event);
    console.log('Sort field:', event.sortField);
    console.log('Sort order:', event.sortOrder);

    clientSortField.value = event.sortField;
    clientSortOrder.value = event.sortOrder;

    // Reset to first page when sorting
    clientPage.value = 0;

    fetchClientList(0, clientSearch.value);
};

const fetchClientListAlternative = async (page = 0, search = '') => {
    clientLoading.value = true;
    try {
        // Different possible parameter combinations your API might expect
        const params = {
            search: search,
            page: page + 1,
            per_page: clientRowsPerPage.value,
            status: 'active'
        };

        // Add sorting parameters in different formats
        if (clientSortField.value) {
            // Try common parameter naming conventions
            params.sort_by = clientSortField.value;
            params.sortBy = clientSortField.value;
            params.orderBy = clientSortField.value;
            params.sort = clientSortField.value;

            const isDesc = clientSortOrder.value === -1;
            params.sort_desc = isDesc;
            params.sortDesc = isDesc;
            params.sort_direction = isDesc ? 'desc' : 'asc';
            params.sortDirection = isDesc ? 'desc' : 'asc';
            params.order = isDesc ? 'desc' : 'asc';
            params.direction = isDesc ? 'desc' : 'asc';
        }

        console.log('API request params:', params);

        const response = await apiClient.get('/clients', { params });

        console.log('Client API response:', response.data);

        const clients = response.data.data || [];
        const filteredClients = clients.filter((client) => {
            const status = client.status;
            if (!status) return true;
            const statusLower = typeof status === 'string' ? status.toLowerCase() : status;
            return statusLower === 'active' || statusLower === 1 || statusLower === true || statusLower === 'aktif';
        });

        clientList.value = filteredClients;
        clientTotal.value = response.data.total || response.data.meta?.total || filteredClients.length;
    } catch (e) {
        console.error('Error fetching clients:', e);
        clientList.value = [];
        clientTotal.value = 0;
    } finally {
        clientLoading.value = false;
    }
};

const onClientRowSelect = (event) => {
    selectedClient.value = event.data;
};

const getClientRowClass = (data) => {
    return selectedClient.value && selectedClient.value.id === data.id ? 'p-highlight' : '';
};

const openClientModal = () => {
    selectedClient.value = null;
    clientPage.value = 0;
    clientSearch.value = '';
    clientStatusFilter.value = null;
    clientSortField.value = 'name';
    clientSortOrder.value = 1;
    showClientModal.value = true;

    fetchClientList(0, '');
};

const closeClientModal = () => {
    showClientModal.value = false;
    selectedClient.value = null;
};

const confirmClient = () => {
    if (selectedClient.value) {
        form.value.client_id = selectedClient.value.id;
        form.value.client_name = selectedClient.value.name;
        form.value.pic_name = selectedClient.value.perusahaan || selectedClient.value.company || '';
        form.value.nama_klien = '';
        form.value.perusahaan_klien = '';
        form.value.pic_phone = '';
        showClientModal.value = false;
        selectedClient.value = null;
    }
};

// Watch untuk search Client
watch([clientSearch, clientStatusFilter], (val) => {
    clientPage.value = 0;
    fetchClientList(clientPage.value, clientSearch.value);
});

// Helper function untuk mendapatkan nama client
const getClientName = (clientId) => {
    const client = clientOptions.value.find((c) => c.id === clientId);
    return client ? client.name : '';
};

const formatCurrency = (amount) => {
    // Selalu tampilkan dua desimal
    if (amount === null || amount === undefined || amount === '') return 'Rp 0,00';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num) || num === 0) return 'Rp 0,00';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(num);
};

const addTask = () => {
    form.value.tasks.push({
        _id: generateUniqueId(),
        task: '',
        estimasi_waktu: ''
    });
};

const removeTask = (idx) => {
    if (form.value.tasks.length > 1) {
        form.value.tasks.splice(idx, 1);
    }
};

const addDetail = () => {
    form.value.details.push({
        _id: generateUniqueId(),
        modul: '',
        qty: 1,
        satuan: 0,
        jenis_produk_id: null,
        total_manual: null
    });
};

// Fetch initial data
onMounted(() => {
    fetchJenisProduk();
});

const removeDetail = (idx) => {
    if (form.value.details.length > 1) {
        form.value.details.splice(idx, 1);
    }
};

// Syarat & Ketentuan Items
const syaratItems = ref(['']);

const addSyaratItem = () => {
    syaratItems.value.push('');
};

const removeSyaratItem = (idx) => {
    if (syaratItems.value.length > 1) {
        syaratItems.value.splice(idx, 1);
    }
};

// Convert array ke string dengan format "- item1\n- item2"
const formatSyaratKetentuan = () => {
    const filtered = syaratItems.value.filter(item => item && item.trim());
    if (filtered.length === 0) return '';
    return filtered.map(item => `- ${item.trim()}`).join('\n');
};

// Parse string kembali ke array saat load data
const parseSyaratKetentuan = (str) => {
    if (!str || !str.trim()) return [''];
    const lines = str.split('\n');
    const items = lines.map(line => {
        // Hapus prefix "- " atau "-"
        return line.replace(/^-\s*/, '').trim();
    }).filter(item => item);
    return items.length > 0 ? items : [''];
};

const addTermin = () => {
    form.value.termins.push({
        _id: generateUniqueId(),
        termin_no: form.value.termins.length + 1,
        nama_termin: '',
        persentase: null,
        keterangan: ''
    });
};

const removeTermin = (idx) => {
    form.value.termins.splice(idx, 1);

    form.value.termins.forEach((term, index) => {
        term.termin_no = index + 1;
    });
};

const discountOptions = ref([
    { label: 'Persentase', value: 'percentage' },
    { label: 'Nominal', value: 'nominal' }
]);

const totalJob = computed(() => {
    return form.value.details.reduce((sum, job) => {
        return sum + calculateRowTotal(job);
    }, 0);
});

const discountAmount = computed(() => {
    if (!form.value.discount_type || !form.value.discount_value) return 0;

    if (form.value.discount_type === 'percentage') {
        return Math.round((totalJob.value * form.value.discount_value) / 100);
    } else {
        return parseFloat(form.value.discount_value) || 0;
    }
});

const handleTotalChange = (value) => {
    form.value.biaya = value;
};

const subtotalAfterDiscount = computed(() => {
    return totalJob.value - discountAmount.value;
});

const ppnValue = computed(() => {
    return Math.round((subtotalAfterDiscount.value * (form.value.ppn_percent || 0)) / 100);
});

// Grand Total harus dibulatkan untuk konsistensi dengan backend
const grandTotal = computed(() => {
    const total = subtotalAfterDiscount.value + ppnValue.value;
    return Math.round(total); // Bulatkan untuk konsistensi
});

watch(
    grandTotal,
    (newVal) => {
        // Selalu update besaran biaya mengikuti grand total yang sudah dibulatkan
        form.value.biaya = Math.round(newVal);
    },
    { immediate: true }
);

// Helper function to convert number to Indonesian words
const numberToWords = (num) => {
    // Pisahkan bagian bulat dan desimal
    const parts = num.toString().split('.');
    const integerPart = parseInt(parts[0]) || 0;
    const decimalPart = parts[1] ? parseInt(parts[1].padEnd(2, '0').substring(0, 2)) : 0;

    if (integerPart === 0 && decimalPart === 0) return 'NOL RUPIAH';

    const ones = ['', 'SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA', 'ENAM', 'TUJUH', 'DELAPAN', 'SEMBILAN'];
    const teens = ['SEPULUH', 'SEBELAS', 'DUA BELAS', 'TIGA BELAS', 'EMPAT BELAS', 'LIMA BELAS', 'ENAM BELAS', 'TUJUH BELAS', 'DELAPAN BELAS', 'SEMBILAN BELAS'];
    const tens = ['', '', 'DUA PULUH', 'TIGA PULUH', 'EMPAT PULUH', 'LIMA PULUH', 'ENAM PULUH', 'TUJUH PULUH', 'DELAPAN PULUH', 'SEMBILAN PULUH'];

    const convertLessThanThousand = (n) => {
        if (n === 0) return '';
        if (n < 10) return ones[n];
        if (n < 20) return teens[n - 10];
        if (n < 100) {
            const ten = Math.floor(n / 10);
            const one = n % 10;
            return tens[ten] + (one ? ' ' + ones[one] : '');
        }
        const hundred = Math.floor(n / 100);
        const remainder = n % 100;
        const hundredWord = hundred === 1 ? 'SERATUS' : ones[hundred] + ' RATUS';
        return hundredWord + (remainder ? ' ' + convertLessThanThousand(remainder) : '');
    };

    const convertInteger = (n) => {
        if (n === 0) return '';
        if (n < 1000) return convertLessThanThousand(n);
        if (n < 1000000) {
            const thousands = Math.floor(n / 1000);
            const remainder = n % 1000;
            const thousandWord = thousands === 1 ? 'SERIBU' : convertLessThanThousand(thousands) + ' RIBU';
            return thousandWord + (remainder ? ' ' + convertLessThanThousand(remainder) : '');
        }
        if (n < 1000000000) {
            const millions = Math.floor(n / 1000000);
            const remainder = n % 1000000;
            const millionWord = millions === 1 ? 'SATU JUTA' : convertLessThanThousand(millions) + ' JUTA';
            let result = millionWord;
            if (remainder >= 1000) {
                result += ' ' + convertInteger(remainder);
            } else if (remainder > 0) {
                result += ' ' + convertLessThanThousand(remainder);
            }
            return result;
        }
        const billions = Math.floor(n / 1000000000);
        const remainder = n % 1000000000;
        let result = convertLessThanThousand(billions) + ' MILIAR';
        if (remainder > 0) {
            result += ' ' + convertInteger(remainder);
        }
        return result;
    };

    // Konversi bagian bulat
    let result = integerPart > 0 ? convertInteger(integerPart) + ' RUPIAH' : '';

    // Tambahkan bagian desimal jika ada
    if (decimalPart > 0) {
        const senWord = convertLessThanThousand(decimalPart);
        result += result ? ' ' + senWord + ' SEN' : senWord + ' SEN';
    } else if (!result) {
        result = 'NOL RUPIAH';
    }

    return result;
};

watch(
    () => form.value.biaya,
    (newVal) => {
        if (newVal && newVal > 0) {
            const words = numberToWords(Math.round(newVal));
            form.value.terbilang = words;
        } else {
            form.value.terbilang = '';
        }
    },
    { immediate: true }
);

const isFormValid = computed(() => {
    return (
        form.value.type &&
        form.value.perihal &&
        form.value.tanggal_terbit &&
        form.value.client_id &&
        form.value.project_name &&
        form.value.tasks.some((task) => task.task && task.task.trim()) &&
        form.value.details.some((job) => job.modul && job.modul.trim()) &&
        form.value.termins.some((term) => term.persentase > 0) &&
        form.value.biaya &&
        form.value.biaya > 0
    );
});

const loadClients = async () => {
    try {
        const response = await apiClient.get('/clients', {
            params: {
                status: 'active' // Filter only active clients
            }
        });

        let clients = response.data.data || [];

        // Additional client-side filtering as backup
        clients = clients.filter((client) => {
            return client.status === 'active' || client.status === 1 || client.is_active === true || client.is_active === 1 || !client.hasOwnProperty('status') || !client.hasOwnProperty('is_active');
        });

        clientOptions.value = clients.map((c) => ({
            id: c.id,
            name: c.name,
            pic_name: c.pic_name || c.pic || '',
            pic_phone: c.pic_phone || c.no_hp || ''
        }));
    } catch (error) {
        console.error('Error loading clients:', error);
        clientOptions.value = [];
    }
};

const formatDate = (date) => {
    if (!date) return '';
    if (typeof date === 'string') return date;
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const fieldErrors = ref({});

const handleSubmit = async () => {
    fieldErrors.value = {};
    let valid = true;
    const missingFields = [];

    if (!form.value.type) {
        fieldErrors.value.type = 'Tipe penawaran wajib diisi.';
        missingFields.push('Tipe Penawaran');
        valid = false;
    }
    if (!form.value.perihal) {
        fieldErrors.value.perihal = 'Perihal wajib diisi.';
        missingFields.push('Perihal');
        valid = false;
    }
    if (!form.value.tanggal_terbit) {
        fieldErrors.value.tanggal_terbit = 'Tanggal terbit wajib diisi.';
        missingFields.push('Tanggal Terbit');
        valid = false;
    }
    if (!form.value.client_id) {
        fieldErrors.value.client_id = 'Client wajib dipilih.';
        missingFields.push('Client');
        valid = false;
    }
    if (!form.value.project_name) {
        fieldErrors.value.project_name = 'Nama project wajib diisi.';
        missingFields.push('Nama Project');
        valid = false;
    }
    if (!form.value.biaya || form.value.biaya <= 0) {
        fieldErrors.value.biaya = 'Besaran biaya wajib diisi dan lebih dari 0.';
        missingFields.push('Besaran Biaya');
        valid = false;
    }
    if (!form.value.terbilang || !form.value.terbilang.trim()) {
        fieldErrors.value.terbilang = 'Terbilang wajib diisi';
        missingFields.push('Terbilang');
        valid = false;
    }

    // Validate each detail row
    form.value.details.forEach((job, index) => {
        if (!job.modul || !job.modul.trim()) {
            fieldErrors.value[`detail_${index}_modul`] = 'Modul wajib diisi';
            missingFields.push(` Di "Detail Pekerjaan" Modul pada baris ${index + 1}`);
            valid = false;
        }
        if (!job.qty || job.qty <= 0) {
            fieldErrors.value[`detail_${index}_qty`] = 'Qty wajib diisi dan harus lebih dari 0';
            missingFields.push(` Di "Detail Pekerjaan" Qty pada baris ${index + 1}`);
            valid = false;
        }
        if (job.satuan === null || job.satuan === undefined || job.satuan === '' || parseFloat(job.satuan) === 0) {
            fieldErrors.value[`detail_${index}_satuan`] = 'Satuan wajib diisi dan harus lebih dari 0';
            missingFields.push(` Di "Detail Pekerjaan" Satuan pada baris ${index + 1}`);
            valid = false;
        }
        if (!job.jenis_produk_id) {
            fieldErrors.value[`detail_${index}_jenis_produk`] = 'Jenis Produk wajib dipilih';
            missingFields.push(` Di "Detail Pekerjaan" Jenis Produk pada baris ${index + 1}`);
            valid = false;
        }
        if (!job.total_manual || job.total_manual <= 0) {
            fieldErrors.value[`detail_${index}_total`] = 'Total wajib diisi dan harus lebih dari 0';
            missingFields.push(` Di "Detail Pekerjaan" Total pada baris ${index + 1}`);
            valid = false;
        }
    });

    if (!valid) {
        errorMessage.value = 'Mohon lengkapi data yang wajib diisi.';
        missingFields.forEach((field) => {
            toast.add({ severity: 'warn', summary: 'Field Belum Diisi', detail: `${field} wajib diisi.`, life: 4000 });
        });
        return;
    }

    processing.value = true;
    errorMessage.value = '';

    try {
        const details = form.value.details.map((detail, index) => ({
            no: index + 1,
            modul: detail.modul,
            qty: parseInt(detail.qty) || 1,
            satuan: parseFloat(detail.satuan) || 0,
            jenis_produk_id: parseInt(detail.jenis_produk_id),
            total: parseFloat(detail.total_manual) || 0
        }));

        // ==========================================
        // KALKULASI ULANG DENGAN PEMBULATAN KONSISTEN
        // ==========================================
        const subtotal = details.reduce((sum, d) => sum + d.total, 0);

        let discount = 0;
        if (form.value.discount_type && form.value.discount_value) {
            if (form.value.discount_type === 'percentage') {
                discount = Math.round((subtotal * form.value.discount_value) / 100);
            } else {
                discount = parseFloat(form.value.discount_value) || 0;
            }
        }

        const subtotalAfterDiscount = subtotal - discount;
        const ppn = Math.round((subtotalAfterDiscount * form.value.ppn_percent) / 100);
        const finalBesaranBiaya = Math.round(subtotalAfterDiscount + ppn);

        // Debug logging untuk memastikan kalkulasi konsisten
        console.log('💾 Data yang akan dikirim ke server:', {
            subtotal: subtotal,
            discount: discount,
            subtotalAfterDiscount: subtotalAfterDiscount,
            ppn: ppn,
            finalBesaranBiaya: finalBesaranBiaya,
            formBiaya: form.value.biaya,
            formTerbilang: form.value.terbilang
        });

        const basePayload = {
            type: form.value.type,
            no_surat: form.value.no_surat,
            perihal: form.value.perihal,
            lampiran: form.value.lampiran,
            tanggal_terbit: formatDate(form.value.tanggal_terbit),
            client_id: form.value.client_id,
            client_name: form.value.client_name,
            pic_name: form.value.pic_name,
            pic_phone: form.value.pic_phone,
            project_name: form.value.project_name,
            terbilang: form.value.terbilang,
            notes: form.value.notes || '',
            syarat_ketentuan: formatSyaratKetentuan(),
            details: details,
            tasks:
                form.value.tasks.length > 0
                    ? form.value.tasks.map((task) => ({
                          task: task.task,
                          estimasi_waktu: task.estimasi_waktu
                      }))
                    : [],
            discount_type: form.value.discount_type,
            discount_value: parseFloat(form.value.discount_value) || 0,
            ppn_percent: form.value.ppn_percent,
            termins:
                form.value.termins.length > 0
                    ? form.value.termins.map((term) => ({
                          termin_no: term.termin_no,
                          nama_termin: term.nama_termin,
                          persentase: term.persentase,
                          keterangan: term.keterangan
                      }))
                    : [],
            besaran_biaya: finalBesaranBiaya // PASTIKAN INTEGER BULAT
        };

        if (id) {
            const response = await apiClient.put(`/penawarans/${id}`, basePayload);
            console.log('=== RESPONSE UPDATE ===', response);
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Penawaran berhasil diperbarui!', life: 3000 });
        } else {
            const createPayload = {
                ...basePayload,
                number: form.value.no_surat ? parseInt(form.value.no_surat.replace(/\D/g, '')) || null : null
            };

            const response = await apiClient.post('/penawarans', createPayload);
            console.log('=== RESPONSE CREATE ===', response);
            toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Penawaran berhasil disimpan!', life: 3000 });
        }
        router.push({ name: 'penawaran_list' });
    } catch (error) {
        // LOG ERROR LENGKAP
        console.error('=== ERROR DETAILS ===');
        console.error('Full error:', error);
        console.error('Error response:', error.response);
        console.error('Error response data:', error.response?.data);
        console.error('Error response status:', error.response?.status);
        console.error('Error message:', error.message);

        let message = 'Terjadi kesalahan saat menyimpan!';

        if (error.response?.data) {
            // Laravel validation errors
            if (error.response.data.errors) {
                const errors = error.response.data.errors;
                message = Object.values(errors).flat().join(', ');
            } else if (error.response.data.message) {
                message = error.response.data.message;
            }
        }

        errorMessage.value = message;
        toast.add({ severity: 'error', summary: 'Gagal', detail: message, life: 5000 });
    } finally {
        processing.value = false;
    }
};

const loadData = async () => {
    if (!id) return;

    try {
        const response = await apiClient.get(`/penawarans/${id}`);
        const data = response.data;

        form.value = {
            ...form.value,
            ...data,
            no_surat: data.no_surat || '',
            number: data.number || '',
            tanggal_terbit: data.tanggal_terbit ? new Date(data.tanggal_terbit) : '',
            client_name: data.client?.name || data.client_name || '',
            pic_name: data.pic_name || '',
            pic_phone: data.pic_phone || '',
            project_name: data.project_name || '',
            notes: data.notes || '',
            syarat_ketentuan: data.syarat_ketentuan || '',
            discount_type: data.discount_type || null,
            discount_value: data.discount_value || 0,
            tasks: data.tasks?.length
                ? data.tasks.map((t) => ({
                      _id: generateUniqueId(), // ADD THIS
                      task: t.task,
                      estimasi_waktu: t.estimasi_waktu
                  }))
                : [],
            details: data.details?.length
                ? data.details.map((d) => ({
                      _id: generateUniqueId(), // ADD THIS
                      modul: d.modul,
                      qty: d.qty,
                      satuan: parseFloat(d.satuan) || 0,
                      jenis_produk_id: d.jenis_produk_id,
                      total_manual: d.total || 0
                  }))
                : [{ _id: generateUniqueId(), modul: '', qty: 1, satuan: 0, jenis_produk_id: null, total_manual: 0 }],
            termins: data.termins?.length
                ? data.termins.map((t) => ({
                      _id: generateUniqueId(), // ADD THIS
                      termin_no: t.termin_no,
                      nama_termin: t.nama_termin,
                      persentase: t.persentase,
                      keterangan: t.keterangan
                  }))
                : [],
            terbilang: data.terbilang || '',
            biaya: data.biaya ?? data.besaran_biaya ?? null
        };
        // Parse syarat_ketentuan ke array
        syaratItems.value = parseSyaratKetentuan(data.syarat_ketentuan || '');
    } catch (error) {
        errorMessage.value = 'Gagal memuat data penawaran';
        toast.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal memuat data penawaran', life: 5000 });
        router.push({ name: 'penawaran_list' });
    }
};

// State untuk tracking drag
const dragState = ref({
    isDragging: false,
    sourceType: null,
    draggedIndex: null
});

const initializeSortable = () => {
    nextTick(() => {
        // Sortable untuk Tasks
        if (taskTableBody.value) {
            if (taskTableBody.value._sortable) {
                taskTableBody.value._sortable.destroy();
            }

            taskTableBody.value._sortable = Sortable.create(taskTableBody.value, {
                animation: 200,
                handle: '.drag-handle',
                ghostClass: 'sortable-ghost-tasks',
                chosenClass: 'sortable-chosen',
                dragClass: 'sortable-drag',
                forceFallback: false,
                scrollSpeed: 10,
                scrollSensitivity: 30,
                delayOnTouchOnly: true,
                delay: 100,
                onStart: (evt) => {
                    dragState.value.isDragging = true;
                    dragState.value.sourceType = 'tasks';
                    dragState.value.draggedIndex = evt.oldIndex;
                },
                onMove: (evt) => {
                    // Preview effect
                    return true;
                },
                onEnd: (evt) => {
                    const { oldIndex, newIndex } = evt;
                    dragState.value.isDragging = false;

                    if (oldIndex === newIndex) return;

                    // Clone array
                    const newTasks = [...form.value.tasks];

                    // Move item
                    const [movedItem] = newTasks.splice(oldIndex, 1);
                    newTasks.splice(newIndex, 0, movedItem);

                    // Update state dengan trigger update Vue
                    form.value.tasks = JSON.parse(JSON.stringify(newTasks));

                    // Trigger recalculation jika perlu
                    nextTick(() => {
                        console.log('Tasks reordered:', oldIndex, '->', newIndex);
                    });
                }
            });
        }

        // Sortable untuk Detail Pekerjaan (IMPROVED)
        if (detailTableBody.value) {
            if (detailTableBody.value._sortable) {
                detailTableBody.value._sortable.destroy();
            }

            detailTableBody.value._sortable = Sortable.create(detailTableBody.value, {
                animation: 200,
                handle: '.drag-handle',
                ghostClass: 'sortable-ghost-details',
                chosenClass: 'sortable-chosen',
                dragClass: 'sortable-drag',
                forceFallback: false,
                scrollSpeed: 10,
                scrollSensitivity: 30,
                delayOnTouchOnly: true,
                delay: 100,
                easing: 'cubic-bezier(1, 0, 0, 1)', // smooth easing
                onStart: (evt) => {
                    dragState.value.isDragging = true;
                    dragState.value.sourceType = 'details';
                    dragState.value.draggedIndex = evt.oldIndex;
                },
                onMove: (evt) => {
                    return true;
                },
                onEnd: (evt) => {
                    const { oldIndex, newIndex } = evt;
                    dragState.value.isDragging = false;

                    if (oldIndex === newIndex) return;

                    // Clone array untuk immutability
                    const newDetails = [...form.value.details];

                    // Move item
                    const [movedItem] = newDetails.splice(oldIndex, 1);
                    newDetails.splice(newIndex, 0, movedItem);

                    // Force update dengan deep clone
                    form.value.details = JSON.parse(JSON.stringify(newDetails));

                    // Recalculate totals
                    nextTick(() => {
                        updateTotals();
                        console.log('Details reordered:', oldIndex, '->', newIndex);
                    });
                }
            });
        }

        // Sortable untuk Termins (IMPROVED)
        if (terminTableBody.value) {
            if (terminTableBody.value._sortable) {
                terminTableBody.value._sortable.destroy();
            }

            terminTableBody.value._sortable = Sortable.create(terminTableBody.value, {
                animation: 200,
                handle: '.drag-handle',
                ghostClass: 'sortable-ghost-termins',
                chosenClass: 'sortable-chosen',
                dragClass: 'sortable-drag',
                forceFallback: false,
                scrollSpeed: 10,
                scrollSensitivity: 30,
                delayOnTouchOnly: true,
                delay: 100,
                easing: 'cubic-bezier(1, 0, 0, 1)',
                onStart: (evt) => {
                    dragState.value.isDragging = true;
                    dragState.value.sourceType = 'termins';
                    dragState.value.draggedIndex = evt.oldIndex;
                },
                onMove: (evt) => {
                    return true;
                },
                onEnd: (evt) => {
                    const { oldIndex, newIndex } = evt;
                    dragState.value.isDragging = false;

                    if (oldIndex === newIndex) return;

                    // Clone array
                    const newTermins = [...form.value.termins];

                    // Move item
                    const [movedItem] = newTermins.splice(oldIndex, 1);
                    newTermins.splice(newIndex, 0, movedItem);

                    // Re-number and update dengan deep clone
                    form.value.termins = JSON.parse(
                        JSON.stringify(
                            newTermins.map((term, index) => ({
                                ...term,
                                termin_no: index + 1
                            }))
                        )
                    );

                    nextTick(() => {
                        console.log('Termins reordered:', oldIndex, '->', newIndex);
                    });
                }
            });
        }
    });
};

onBeforeUnmount(() => {
    // Cleanup sortable instances
    if (taskTableBody.value?._sortable) {
        taskTableBody.value._sortable.destroy();
    }
    if (detailTableBody.value?._sortable) {
        detailTableBody.value._sortable.destroy();
    }
    if (terminTableBody.value?._sortable) {
        terminTableBody.value._sortable.destroy();
    }
});

const generateUniqueId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

watch([() => form.value.tasks.length, () => form.value.details.length, () => form.value.termins.length], () => {
    nextTick(() => {
        initializeSortable();
    });
});

onMounted(async () => {
    await loadClients();
    await loadData();
    initializeSortable();
});
</script>

<template>
    <div class="flex">
        <div class="card w-full max-w-7xl mx-auto">
            <!-- Header dengan spacing yang lebih compact -->
            <header class="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <div class="font-semibold text-xl text-gray-800 dark:text-gray-200">{{ id ? 'Edit' : 'Create' }} Penawaran</div>
            </header>

            <!-- Error message dengan styling yang lebih halus -->
            <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 border border-red-200 dark:border-red-800">
                <i class="pi pi-exclamation-triangle mr-2"></i>
                {{ errorMessage }}
            </div>

            <div class="space-y-5">
                <!-- Basic Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">Informasi Dasar</h3>

                    <div class="grid gap-4 lg:grid-cols-2">
                        <!-- Tipe Penawaran -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Tipe Penawaran</label>
                            <Dropdown
                                v-model="form.type"
                                :options="[
                                    { label: 'DIM', value: 'DIM' },
                                    { label: 'DMT', value: 'DMT' }
                                ]"
                                optionLabel="label"
                                optionValue="value"
                                placeholder="Pilih Tipe Penawaran"
                                class="w-full"
                            />
                        </div>

                        <!-- No Surat -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">No Surat</label>
                            <template v-if="id">
                                <InputText v-model="form.no_surat" placeholder="No. Surat" class="w-full" readonly />
                            </template>
                            <template v-else>
                                <InputText
                                    type="number"
                                    v-model="form.no_surat"
                                    placeholder="No. Surat"
                                    class="w-full"
                                    @keypress="
                                        (e) => {
                                            const charCode = e.which ? e.which : e.keyCode;
                                            if (charCode > 31 && (charCode < 48 || charCode > 57)) {
                                                e.preventDefault();
                                            }
                                        }
                                    "
                                />
                            </template>
                            <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">{{ id ? '' : 'Generate otomatis jika dikosongkan.' }}</small>
                        </div>

                        <!-- Perihal -->
                        <div class="flex flex-col lg:col-span-2">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Perihal</label>
                            <InputText v-model="form.perihal" placeholder="Perihal" class="w-full" />
                            <span v-if="fieldErrors.perihal" class="text-red-500 text-xs mt-1">{{ fieldErrors.perihal }}</span>
                        </div>

                        <!-- Lampiran & Tanggal Terbit -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Lampiran</label>
                            <InputText v-model="form.lampiran" placeholder="Lampiran" class="w-full" />
                            <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">{{ id ? '' : 'Pisahkan dengan koma (,)' }}</small>
                        </div>

                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Tanggal Terbit</label>
                            <Calendar v-model="form.tanggal_terbit" dateFormat="dd-mm-yy" showIcon class="w-full" :disabled="!!id" />
                            <span v-if="fieldErrors.tanggal_terbit" class="text-red-500 text-xs mt-1">{{ fieldErrors.tanggal_terbit }}</span>
                        </div>
                    </div>
                </div>

                <!-- Client Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">Informasi Client</h3>

                    <div class="grid gap-4 lg:grid-cols-3">
                        <!-- Client (Nama) -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm">Client</label>
                            <div class="flex gap-2 items-center">
                                <InputText v-model="form.client_name" placeholder="Pilih Client" readonly class="flex-1 bg-gray-50" />
                                <Button icon="pi pi-search" size="small" severity="info" @click="openClientModal" />
                            </div>
                        </div>

                        <!-- PIC (Perusahaan dari Client) -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm">PIC</label>
                            <InputText v-model="form.pic_name" placeholder="PIC (dari Perusahaan Client)" class="w-full bg-gray-50" readonly />
                        </div>

                        <!-- Nama Klien - BARU (Opsional) -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm">Nama Klien <small class="text-gray-500">(Opsional)</small></label>
                            <InputText v-model="form.nama_klien" placeholder="Nama Klien" class="w-full" />
                        </div>

                        <!-- Perusahaan - BARU (Opsional) -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm">Perusahaan <small class="text-gray-500">(Opsional)</small></label>
                            <InputText v-model="form.perusahaan_klien" placeholder="Perusahaan" class="w-full" />
                        </div>

                        <!-- No HP (Opsional) -->
                        <div class="flex flex-col">
                            <label class="mb-2 font-medium text-sm">No HP <small class="text-gray-500">(Opsional)</small></label>
                            <InputText v-model="form.pic_phone" placeholder="No HP" class="w-full" />
                        </div>
                    </div>
                </div>

                <!-- Project Information Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">Informasi Project</h3>

                    <div class="grid gap-4 lg:grid-cols-2">
                        <!-- Nama Project -->
                        <div class="flex flex-col lg:col-span-2">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Nama Project</label>
                            <InputText v-model="form.project_name" placeholder="Nama Project" class="w-full" />
                            <span v-if="fieldErrors.project_name" class="text-red-500 text-xs mt-1">{{ fieldErrors.project_name }}</span>
                        </div>

                        <!-- Besaran Biaya -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Besaran Biaya (Rp.)</label>
                            <template v-if="form.details.length === 0 || !form.details.some((d) => d.modul && d.qty && d.satuan)">
                                <div class="w-full border border-amber-300 bg-amber-50 dark:bg-amber-900/20 rounded px-3 py-3 text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
                                    <i class="pi pi-info-circle mt-0.5"></i>
                                    <span>Harap isi <strong>Detail Pekerjaan</strong> terlebih dahulu untuk menghitung besaran biaya secara otomatis</span>
                                </div>
                            </template>
                            <template v-else>
                                <InputNumber v-model="form.biaya" :min="0" mode="currency" currency="IDR" locale="id-ID" class="w-full" placeholder="Besaran Biaya" readonly :disabled="true" :class="'bg-gray-100 dark:bg-gray-700'" />
                                <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">
                                    <i class="pi pi-calculator mr-1"></i>
                                    Dihitung otomatis dari Detail Pekerjaan
                                </small>
                            </template>
                            <span v-if="fieldErrors.biaya" class="text-red-500 text-xs mt-1">{{ fieldErrors.biaya }}</span>
                        </div>

                        <!-- Terbilang -->
                        <div class="flex flex-col">
                            <label class="required mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Terbilang</label>
                            <template v-if="form.details.length === 0 || !form.details.some((d) => d.modul && d.qty && d.satuan)">
                                <div class="w-full border border-amber-300 bg-amber-50 dark:bg-amber-900/20 rounded px-3 py-3 text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
                                    <i class="pi pi-info-circle mt-0.5"></i>
                                    <span>Harap isi <strong>Detail Pekerjaan</strong> terlebih dahulu untuk menghasilkan terbilang secara otomatis</span>
                                </div>
                            </template>
                            <template v-else>
                                <InputText v-model="form.terbilang" placeholder="Terbilang" class="w-full bg-gray-100 dark:bg-gray-700" readonly :disabled="true" />
                                <small class="text-gray-500 dark:text-gray-400 mt-1 text-xs">
                                    <i class="pi pi-align-left mr-1"></i>
                                    Dihasilkan otomatis dari Besaran Biaya
                                </small>
                            </template>
                            <span v-if="fieldErrors.terbilang" class="text-red-500 text-xs mt-1">{{ fieldErrors.terbilang }}</span>
                        </div>

                        <!-- Notes -->
                        <div class="flex flex-col lg:col-span-2">
                            <label class="mb-2 font-medium text-sm text-gray-700 dark:text-gray-300">Catatan</label>
                            <textarea
                                v-model="form.notes"
                                placeholder="Catatan tambahan (opsional)"
                                class="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-800"
                                rows="3"
                            ></textarea>
                        </div>
                    </div>
                </div>

                <!-- <tbody ref="taskTableBody" class="sortable-container">
                    <tr
                        v-for="(task, idx) in form.tasks"
                        :key="`task_${task._id || idx}`"
                        class="border-t border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-150 ease-out"
                        :class="{ 'opacity-50': dragState.isDragging && dragState.sourceType === 'tasks' && dragState.draggedIndex === idx }"
                    >
                        <td class="p-3 text-center">
                            <div class="flex items-center justify-center gap-2">
                                <button type="button" class="drag-handle cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-all duration-200" title="Drag untuk mengurutkan">
                                    <i class="pi pi-bars text-gray-500 dark:text-gray-400"></i>
                                </button>
                                <span class="text-gray-600 dark:text-gray-400 font-medium">{{ idx + 1 }}</span>
                            </div>
                        </td>
                        <td class="p-3">
                            <InputText v-model="task.task" placeholder="Task" class="w-full border-0 bg-transparent transition-all duration-200" />
                        </td>
                        <td class="p-3">
                            <InputText v-model="task.estimasi_waktu" placeholder="Estimasi" class="w-full border-0 bg-transparent transition-all duration-200" />
                        </td>
                        <td class="p-3 text-center">
                            <Button icon="pi pi-trash" severity="danger" size="small" text rounded @click="removeTask(idx)" />
                        </td>
                    </tr>
                    <tr v-if="!form.tasks || form.tasks.length === 0" class="border-t border-gray-200 dark:border-gray-600">
                        <td colspan="4" class="p-8 text-center text-gray-500 dark:text-gray-400">
                            <i class="pi pi-info-circle text-2xl mb-2 block"></i>
                            <p class="text-sm">Tidak ada task. Klik "Tambah Task" untuk menambahkan.</p>
                        </td>
                    </tr>
                </tbody> -->

                <!-- Detail Pekerjaan Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 flex items-center">Detail Pekerjaan</h3>
                        <Button label="Tambah Pekerjaan" icon="pi pi-plus" class="text-white px-4 py-2 rounded border-0" size="small" @click="addDetail" />
                    </div>

                    <!-- Table Container (keeping original table structure) -->
                    <div class="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
                        <!-- Table Header -->
                        <div class="grid grid-cols-12 bg-gray-50 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600">
                            <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">No.</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Jenis Produk</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Rincian</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Jumlah</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Harga Satuan</div>
                            <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600 text-center font-medium text-gray-700 dark:text-gray-300">Harga Total</div>
                            <div class="col-span-1 p-3 text-center font-medium text-gray-700 dark:text-gray-300">Aksi</div>
                        </div>

                        <!-- Table Body -->
                        <div ref="detailTableBody" class="sortable-container">
                            <div
                                v-for="(job, idx) in form.details"
                                :key="`detail_${job._id || idx}`"
                                class="grid grid-cols-12 border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-150 ease-out"
                                :class="{ 'opacity-50': dragState.isDragging && dragState.sourceType === 'details' && dragState.draggedIndex === idx }"
                            >
                                <div class="col-span-1 p-3 border-r border-gray-300 dark:border-gray-600 flex items-center justify-center gap-2">
                                    <button type="button" class="drag-handle cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-all duration-200" title="Drag untuk mengurutkan">
                                        <i class="pi pi-bars text-gray-500 dark:text-gray-400"></i>
                                    </button>
                                    <span class="text-gray-600 dark:text-gray-400 font-medium">{{ idx + 1 }}</span>
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <Dropdown v-model="job.jenis_produk_id" :options="jenisProdukList" optionLabel="nama" optionValue="id" placeholder="Pilih Jenis" class="w-full" :class="{ 'border-gray-300 dark:border-gray-600': true }" required />
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <textarea
                                        v-model="job.modul"
                                        placeholder="Rincian"
                                        rows="3"
                                        class="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-800 resize-vertical transition-all duration-200"
                                        required
                                    ></textarea>
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <InputText
                                        v-model="job.qty"
                                        placeholder="Jumlah"
                                        class="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-800 transition-all duration-200"
                                        required
                                        type="number"
                                        min="1"
                                        @input="updateTotals"
                                    />
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <InputNumber
                                        v-model="job.satuan"
                                        :min="0"
                                        mode="currency"
                                        currency="IDR"
                                        locale="id-ID"
                                        class="w-full !max-w-full transition-all duration-200"
                                        :inputStyle="{ width: '100%' }"
                                        placeholder="Harga Satuan (Rp.)"
                                        @input="updateTotals"
                                    />
                                </div>
                                <div class="col-span-2 p-3 border-r border-gray-300 dark:border-gray-600">
                                    <InputNumber
                                        v-model="job.total_manual"
                                        :min="0"
                                        mode="currency"
                                        currency="IDR"
                                        locale="id-ID"
                                        class="w-full !max-w-full bg-gray-50 dark:bg-gray-700 transition-all duration-200"
                                        :inputStyle="{ width: '100%', backgroundColor: '#f9fafb' }"
                                        placeholder="Harga Total (Auto)"
                                        @input="updateTotals"
                                    />
                                </div>
                                <div class="col-span-1 p-3 text-center flex items-center justify-center">
                                    <Button icon="pi pi-trash" severity="danger" size="small" text rounded @click="removeDetail(idx)" />
                                </div>
                            </div>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!form.details || form.details.length === 0" class="p-8 text-center text-gray-500 dark:text-gray-400">
                            <i class="pi pi-inbox text-3xl mb-2 block"></i>
                            <p>Belum ada pekerjaan ditambahkan</p>
                            <p class="text-sm">Klik "Tambah Pekerjaan" untuk menambah item</p>
                        </div>

                        <!-- Empty State -->
                        <div v-if="!form.details || form.details.length === 0" class="p-8 text-center text-gray-500 dark:text-gray-400">
                            <i class="pi pi-inbox text-3xl mb-2 block"></i>
                            <p>Belum ada pekerjaan ditambahkan</p>
                            <p class="text-sm">Klik "Tambah Pekerjaan" untuk menambah item</p>
                        </div>
                    </div>
                    <span v-if="fieldErrors.details" class="text-red-500 text-xs mt-2 block">{{ fieldErrors.details }}</span>

                    <!-- Summary Section (dengan pembatas vertikal) -->
                    <div class="mt-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                        <!-- Total Row -->
                        <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500">
                            <div class="p-3 text-center font-medium text-gray-700 dark:text-gray-300 w-full">Total</div>
                            <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                {{ formatCurrency(totalJob) }}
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
                                        :max="form.discount_type === 'percentage' ? 100 : undefined"
                                        class="w-24"
                                        :useGrouping="false"
                                        @input="updateTotals"
                                    />
                                </div>
                            </div>
                            <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                {{ formatCurrency(discountAmount) }}
                            </div>
                        </div>

                        <!-- Subtotal After Discount Row -->
                        <div class="flex justify-between items-center border-b border-gray-300 dark:border-gray-500">
                            <div class="p-3 text-center font-medium text-gray-700 dark:text-gray-300 w-full">DPP Setelah Diskon</div>
                            <div class="p-3 text-right font-medium text-gray-700 dark:text-gray-300 min-w-[204px] border-l border-gray-300 dark:border-gray-500">
                                {{ formatCurrency(subtotalAfterDiscount) }}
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
                                {{ formatCurrency(ppnValue) }}
                            </div>
                        </div>

                        <!-- Grand Total Row -->
                        <div class="flex justify-between items-center bg-gradient-to-r from-green-500 to-green-600 text-white">
                            <div class="p-4 text-center font-bold w-full">Grand Total</div>
                            <div class="p-4 text-right font-bold text-lg min-w-[204px] border-l border-green-400">
                                {{ formatCurrency(grandTotal) }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Pengajuan Termin Pembayaran Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 flex items-center">Pengajuan Termin Pembayaran (Opsional)</h3>
                        <Button label="Tambah Termin" icon="pi pi-plus" class="text-white px-4 py-2 rounded border-0" size="small" @click="addTermin" />
                    </div>

                    <div class="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th class="p-3 text-left font-medium" style="width: 60px">No.</th>
                                    <th class="p-3 text-left font-medium">Termin</th>
                                    <th class="p-3 text-left font-medium" style="width: 150px">Persentase</th>
                                    <th class="p-3 text-left font-medium">Keterangan</th>
                                    <th class="p-3 text-left font-medium" style="width: 80px">Aksi</th>
                                </tr>
                            </thead>
                            <tbody ref="terminTableBody" class="sortable-container">
                                <tr
                                    v-for="(term, idx) in form.termins"
                                    :key="`termin_${term._id || idx}`"
                                    class="border-t border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-150 ease-out"
                                    :class="{ 'opacity-50': dragState.isDragging && dragState.sourceType === 'termins' && dragState.draggedIndex === idx }"
                                >
                                    <td class="p-3 text-center">
                                        <div class="flex items-center justify-center gap-2">
                                            <button type="button" class="drag-handle cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-all duration-200" title="Drag untuk mengurutkan">
                                                <i class="pi pi-bars text-gray-500 dark:text-gray-400"></i>
                                            </button>
                                            <span class="text-gray-600 dark:text-gray-400 font-medium">{{ idx + 1 }}</span>
                                        </div>
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="term.nama_termin" placeholder="Termin" class="w-full border-0 bg-transparent transition-all duration-200" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="term.persentase" placeholder="Persentase" class="w-full border-0 bg-transparent transition-all duration-200" />
                                    </td>
                                    <td class="p-3">
                                        <InputText v-model="term.keterangan" placeholder="Keterangan" class="w-full border-0 bg-transparent transition-all duration-200" />
                                    </td>
                                    <td class="p-3 text-center">
                                        <Button icon="pi pi-trash" severity="danger" size="small" text rounded @click="removeTermin(idx)" />
                                    </td>
                                </tr>
                                <tr v-if="!form.termins || form.termins.length === 0" class="border-t border-gray-200 dark:border-gray-600">
                                    <td colspan="5" class="p-8 text-center text-gray-500 dark:text-gray-400">
                                        <i class="pi pi-info-circle text-2xl mb-2 block"></i>
                                        <p class="text-sm">Tidak ada termin. Klik "Tambah Termin" untuk menambahkan.</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Syarat & Ketentuan Card -->
                <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">Syarat & Ketentuan <small class="text-gray-500">(Opsional)</small></h3>

                    <!-- Input untuk menambah item -->
                    <div class="space-y-3">
                        <div v-for="(item, idx) in syaratItems" :key="idx" class="flex items-start gap-2">
                            <span class="text-gray-500 mt-2">-</span>
                            <InputText v-model="syaratItems[idx]" placeholder="Masukkan syarat/ketentuan..." class="flex-1" @keydown.enter.prevent="addSyaratItem" />
                            <Button icon="pi pi-trash" severity="danger" text rounded size="small" @click="removeSyaratItem(idx)" v-if="syaratItems.length > 1" />
                        </div>

                        <Button label="Tambah Syarat" icon="pi pi-plus" size="small" severity="secondary" @click="addSyaratItem" />
                    </div>

                    <small class="text-gray-500 dark:text-gray-400 mt-3 text-xs block">
                        <i class="pi pi-info-circle mr-1"></i>
                        Tekan Enter atau klik "Tambah Syarat" untuk menambah item baru
                    </small>
                </div>

                <!-- Sticky Form Actions -->
                <div class="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 -mx-4 -mb-4">
                    <div class="flex justify-end gap-3">
                        <Button type="button" label="Kembali" severity="secondary" icon="pi pi-arrow-left" @click="router.push({ name: 'penawaran_list' })" />
                        <Button type="button" :label="processing ? 'Menyimpan...' : 'Simpan'" :disabled="processing" icon="pi pi-check" :loading="processing" @click="handleSubmit" />
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Client -->
    <Dialog v-model:visible="showClientModal" :style="{ width: '900px' }" header="Daftar Client" :modal="true">
        <div>
            <!-- Header dengan Filter -->
            <div class="flex flex-col gap-4 mb-4">
                <div class="flex flex-wrap gap-2 items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="text-sm text-gray-600 dark:text-gray-400">Show</span>
                        <Dropdown v-model="clientRowsPerPage" :options="[5, 10, 20, 50]" @change="onClientRowsPerPageChange(clientRowsPerPage)" class="w-20" />
                        <span class="text-sm text-gray-600 dark:text-gray-400">entries</span>
                    </div>

                    <div class="flex gap-2 items-center">
                        <!-- Status Filter -->
                        <Dropdown v-model="clientStatusFilter" :options="clientStatusOptions" optionLabel="label" optionValue="value" placeholder="Filter Status" class="w-40" :showClear="clientStatusFilter !== null" />

                        <!-- Search -->
                        <IconField>
                            <InputIcon><i class="pi pi-search" /></InputIcon>
                            <InputText v-model="clientSearch" placeholder="Cari nama/perusahaan/NPWP/NIK..." class="w-64" />
                        </IconField>
                    </div>
                </div>
            </div>

            <!-- DataTable -->
            <DataTable
                :value="clientList"
                :paginator="true"
                :rows="clientRowsPerPage"
                :totalRecords="clientTotal"
                :loading="clientLoading"
                @page="onClientPage"
                :lazy="true"
                selectionMode="single"
                v-model:selection="selectedClient"
                :rowClass="getClientRowClass"
                @rowSelect="onClientRowSelect"
                :sortField="clientSortField"
                :sortOrder="clientSortOrder"
                @sort="onClientSort"
                :first="clientPage * clientRowsPerPage"
                removableSort
                dataKey="id"
            >
                <template #empty>
                    <div class="text-center py-6">
                        <i class="pi pi-info-circle text-3xl text-gray-400 mb-3 block"></i>
                        <p class="text-gray-600">Data client tidak ditemukan.</p>
                        <p class="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian.</p>
                    </div>
                </template>

                <template #loading>
                    <div class="text-center py-4">
                        <i class="pi pi-spin pi-spinner text-xl text-gray-400 mb-2"></i>
                        <p>Memuat data client...</p>
                    </div>
                </template>

                <Column header="No." style="width: 60px">
                    <template #body="slotProps">
                        {{ slotProps.index + 1 + clientPage * clientRowsPerPage }}
                    </template>
                </Column>

                <Column field="pic_name" header="PIC" :sortable="true" style="min-width: 120px">
                    <template #body="slotProps">
                        {{ slotProps.data.pic_name || slotProps.data.pic || '-' }}
                    </template>
                </Column>

                <Column field="name" header="Nama" :sortable="true" style="min-width: 150px">
                    <template #body="slotProps">
                        {{ slotProps.data.name || '-' }}
                    </template>
                </Column>

                <Column field="pic_phone" header="No HP" :sortable="true" style="min-width: 120px">
                    <template #body="slotProps">
                        {{ slotProps.data.pic_phone || slotProps.data.no_hp || '-' }}
                    </template>
                </Column>

                <Column field="perusahaan" header="Perusahaan" :sortable="true" style="min-width: 150px">
                    <template #body="slotProps">
                        {{ slotProps.data.perusahaan || slotProps.data.company || '-' }}
                    </template>
                </Column>

                <Column field="domisili" header="Domisili" :sortable="true" style="min-width: 120px">
                    <template #body="slotProps">
                        {{ slotProps.data.domisili || '-' }}
                    </template>
                </Column>

                <Column field="category" header="Kategori" :sortable="true" style="min-width: 100px">
                    <template #body="slotProps">
                        {{ slotProps.data.category || slotProps.data.kategori || '-' }}
                    </template>
                </Column>

                <Column header="NPWP/NIK" style="min-width: 140px">
                    <template #body="slotProps">
                        <div class="flex flex-col gap-1 text-xs">
                            <span v-if="slotProps.data.npwp"> <strong>NPWP:</strong> {{ slotProps.data.npwp }} </span>
                            <span v-if="slotProps.data.nik"> <strong>NIK:</strong> {{ slotProps.data.nik }} </span>
                            <span v-if="!slotProps.data.npwp && !slotProps.data.nik" class="text-gray-400">-</span>
                        </div>
                    </template>
                </Column>

                <Column field="status" header="Status" style="width: 100px">
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status === 'active' ? 'Active' : 'Inactive'" :severity="slotProps.data.status === 'active' ? 'success' : 'danger'" class="text-xs" />
                    </template>
                </Column>
            </DataTable>

            <!-- Footer Buttons -->
            <div class="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button label="Tutup" icon="pi pi-times" severity="secondary" @click="closeClientModal" />
                <Button label="Pilih Client" icon="pi pi-check" @click="confirmClient" :disabled="!selectedClient" />
            </div>
        </div>
    </Dialog>
</template>

<style scoped>
.sortable-ghost {
    opacity: 0.4;
    background: #dbeafe;
}

.dark .sortable-ghost {
    background: #1e3a5f;
}

.sortable-drag {
    opacity: 0.8;
    background: #fff;
    box-shadow:
        0 4px 6px -1px rgba(0, 0, 0, 0.1),
        0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.dark .sortable-drag {
    background: #1f2937;
}

.drag-handle {
    cursor: move;
    touch-action: none;
    user-select: none;
}

.drag-handle:hover {
    background-color: rgba(59, 130, 246, 0.1);
}

.drag-handle:active {
    cursor: grabbing;
}

/* Transition for smooth reordering */
.transition-colors {
    transition: all 0.2s ease;
}

/* Styling untuk disabled inputs */
.p-inputtext:disabled,
.p-inputnumber:disabled input {
    background-color: #f3f4f6 !important;
    cursor: not-allowed;
    opacity: 0.7;
}

/* Dark mode untuk disabled inputs */
.dark .p-inputtext:disabled,
.dark .p-inputnumber:disabled input {
    background-color: #374151 !important;
    color: #d1d5db !important;
}

/* Info box animation */
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-5px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.border-amber-300 {
    animation: fadeIn 0.3s ease-in-out;
}
.required {
    position: relative;
}
.required::after {
    content: ' *';
    color: #ef4444; /* Ubah ke warna merah */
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

/* Styling untuk client modal input readonly */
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
    background: #4ade80 !important; /* hijau muda */
    border-color: #4ade80 !important;
    color: #fff !important;
}
.p-button-info:hover,
.p-button.p-button-info:hover:enabled {
    background: #22c55e !important; /* hijau lebih tua saat hover */
    border-color: #22c55e !important;
}

/* Custom hijau muda for icon-only buttons (search, dsb) if needed */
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

/* ===== DRAG AND DROP STYLING (Trello-like) ===== */

/* Drag handle cursor and hover effect */
.drag-handle {
    cursor: grab;
    transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.drag-handle:hover {
    cursor: grab;
}

.drag-handle:active {
    cursor: grabbing;
}

/* Ghost class for Details */
.sortable-ghost-details {
    opacity: 0.4;
    background: linear-gradient(135deg, #e0f2fe 0%, #cffafe 100%);
    transition: all 0.2s ease;
}

.dark .sortable-ghost-details {
    background: linear-gradient(135deg, #083344 0%, #064e3b 100%);
    opacity: 0.3;
}

/* Ghost class for Tasks */
.sortable-ghost-tasks {
    opacity: 0.4;
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    transition: all 0.2s ease;
}

.dark .sortable-ghost-tasks {
    background: linear-gradient(135deg, #78350f 0%, #92400e 100%);
    opacity: 0.3;
}

/* Ghost class for Termins */
.sortable-ghost-termins {
    opacity: 0.4;
    background: linear-gradient(135deg, #f3e8ff 0%, #ede9fe 100%);
    transition: all 0.2s ease;
}

.dark .sortable-ghost-termins {
    background: linear-gradient(135deg, #3f0f5c 0%, #4c1d95 100%);
    opacity: 0.3;
}

/* Chosen element (currently being dragged) */
.sortable-chosen {
    opacity: 0.5;
    transform: scale(1.02);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
    border-radius: 0.5rem;
    transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.dark .sortable-chosen {
    box-shadow: 0 8px 16px rgba(255, 255, 255, 0.1);
}

/* Drag element appearance */
.sortable-drag {
    opacity: 0.3;
    background-color: #f3f4f6;
    transition: all 0.2s ease;
}

.dark .sortable-drag {
    background-color: #1f2937;
    opacity: 0.2;
}

/* Table row smooth hover and transition effects */
div[class*='grid-cols-12'] {
    transition: all 0.15s ease;
}

/* Enhanced row hover when not dragging */
div[class*='grid-cols-12']:hover:not(.sortable-ghost-details):not(.sortable-ghost-tasks):not(.sortable-ghost-termins) {
    background-color: #f9fafb !important;
}

.dark div[class*='grid-cols-12']:hover:not(.sortable-ghost-details):not(.sortable-ghost-tasks):not(.sortable-ghost-termins) {
    background-color: #374151 !important;
}

/* Sortable animation smoothness */
.sortable-ghost-details,
.sortable-ghost-tasks,
.sortable-ghost-termins {
    animation: ghostPulse 0.6s ease-in-out infinite;
}

@keyframes ghostPulse {
    0%,
    100% {
        opacity: 0.4;
    }
    50% {
        opacity: 0.6;
    }
}

/* Smooth animation for item swap */
.sortable-chosen {
    animation: dragFloat 0.3s ease-out;
}

@keyframes dragFloat {
    0% {
        transform: scale(1);
        opacity: 1;
    }
    50% {
        transform: scale(1.02);
        opacity: 0.8;
    }
    100% {
        transform: scale(1.02);
        opacity: 0.5;
    }
}

/* Drag handle icon animation on hover */
.drag-handle i {
    transition: all 0.2s ease;
}

.drag-handle:hover i {
    color: #10b981;
    transform: scale(1.15);
}

.dark .drag-handle:hover i {
    color: #34d399;
}

/* Smooth scrolling during drag */
html {
    scroll-behavior: smooth;
}

/* Placeholder visual indicator */
.sortable-placeholder {
    opacity: 0.5;
    border: 2px dashed #10b981;
    border-radius: 0.5rem;
    background-color: #ecfdf5;
}

.dark .sortable-placeholder {
    background-color: #064e3b;
    border-color: #34d399;
}

/* Improved table row spacing during drag */
div[class*='grid-cols-12'].sortable-ghost-details,
div[class*='grid-cols-12'].sortable-ghost-tasks,
div[class*='grid-cols-12'].sortable-ghost-termins {
    margin: 4px 0;
    padding: 8px 12px;
    border-radius: 0.375rem;
}

/* Responsive drag handle on mobile */
@media (max-width: 768px) {
    .drag-handle {
        padding: 8px 12px;
        font-size: 1.25rem;
    }
}

/* Prevent text selection while dragging */
.sortable-drag,
.sortable-chosen {
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
}
</style>
