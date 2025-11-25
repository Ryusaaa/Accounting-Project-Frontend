import { ref } from 'vue';

export const form = ref({
    tanggal_terbit: new Date(),
    penawaran_number: '',
    termin: '',
    penawaran_termin_id: null,
    client_name: '',
    client_address: '',
    pic_name: '',
    nama_klien: '',
    perusahaan_klien: '',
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

export const jenisProdukList = ref([]);
export const showPenawaranModal = ref(false);
export const penawaranList = ref([]);
export const selectedPenawaran = ref(null);
export const penawaranSearch = ref('');
export const penawaranRowsPerPage = ref(5);
export const penawaranPage = ref(0);
export const calendarKey = ref(0);
export const selectedPenawaranTermins = ref([]);
export const fieldErrors = ref({});
export const errorMessage = ref('');
export const processing = ref(false);