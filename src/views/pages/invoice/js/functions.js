// functions.js
import axios from '@/axios';
import { nextTick } from 'vue';
import { filterAvailableTermins, formatDateYMD, mapPenawaranDetailToFakturKerja, parseDate } from './helpers.js';
import { calendarKey, errorMessage, fieldErrors, form, jenisProdukList, penawaranList, processing, selectedPenawaran, selectedPenawaranTermins, showPenawaranModal } from './state.js';

// Fetch jenis produk
export async function fetchJenisProduk() {
    try {
        const response = await axios.get('/jenis-produk');
        jenisProdukList.value = (response.data.data || []).filter((p) => p.is_active && p.status?.toLowerCase() === 'active');
    } catch (error) {
        console.error('Error fetching jenis produk:', error);
        jenisProdukList.value = [];
    }
}

// Handle jenis produk change
export function handleJenisProdukChange(selectedValue, itemIndex) {
    if (form.value.faktur_kerja && form.value.faktur_kerja[itemIndex]) {
        let jenisProdukId = null;
        if (selectedValue != null && selectedValue !== '') {
            jenisProdukId = Number(selectedValue);
            if (isNaN(jenisProdukId)) {
                console.error('Invalid jenis_produk_id:', selectedValue);
                return;
            }
        }
        form.value.faktur_kerja[itemIndex].jenis_produk_id = jenisProdukId;
        nextTick(() => {
            console.log('Item updated:', form.value.faktur_kerja[itemIndex]);
        });
    }
}

// Add faktur kerja item
export function addFakturKerja() {
    form.value.faktur_kerja.push({
        id: 0,
        modul: '',
        qty: 1,
        satuan: '',
        harga_satuan: 0,
        total: 0,
        jenis_produk_id: null,
        manualTotal: false
    });
}

// Remove faktur kerja item
export function removeFakturKerja(idx) {
    form.value.faktur_kerja.splice(idx, 1);
}

// Update item total
export function updateItemTotal(item) {
    const qty = Number(item.qty) || 0;
    const harga = Number(item.harga_satuan) || 0;
    item.total = qty * harga;
}

// Open penawaran modal
export function openPenawaranModal() {
    selectedPenawaran.value = null;
    showPenawaranModal.value = true;
}

// Load penawaran list
export async function loadPenawaranData() {
    try {
        const res = await axios.get('/penawarans');
        console.log('Penawaran data loaded:', res.data); // Debug log
        penawaranList.value = (res.data.data || []).filter((item) => item.status?.toLowerCase() === 'release');
        console.log('Filtered penawaran list:', penawaranList.value); // Debug log
    } catch (err) {
        console.error('Error fetching penawarans:', err);
        errorMessage.value = 'Gagal mengambil daftar penawaran';
    }
}

export async function calculateSubtotal(item) {
    if (!item.manualTotal) {
        const qty = Number(item.qty) || 0;
        const harga = Number(item.harga_satuan) || 0;
        item.total = qty * harga;
    }
}

// Confirm penawaran selection
export async function confirmPenawaran() {
    if (!selectedPenawaran.value) return;

    try {
        const res = await axios.get(`/penawarans/${selectedPenawaran.value.id}`);
        const penawaran = res.data;

        // ============================================
        // PERBAIKAN: Alamat TIDAK otomatis diambil dari client
        // ============================================
        let clientAddress = '';
        // Hanya ambil jika ada di route query
        if (route.query.client_address) {
            clientAddress = route.query.client_address;
        }
        // JANGAN fetch client detail untuk ambil alamat!

        selectedPenawaranTermins.value = filterAvailableTermins(penawaran.termins);

        const mappedDetails = Array.isArray(penawaran.details) ? penawaran.details.map((detail) => mapPenawaranDetailToFakturKerja(detail, form)) : [];

        // ============================================
        // PERBAIKAN: Update form dengan mapping yang benar
        // ============================================
        form.value = {
            ...form.value,
            penawaran_number: penawaran.no_surat || '',
            termin: selectedPenawaranTermins.value?.[0]?.id || null,
            client_name: penawaran.client?.name || '',
            pic_name: penawaran.client?.perusahaan || '', // PIC dari PERUSAHAAN
            client_address: clientAddress || '', // Kosong jika tidak ada di query
            // Field opsional DIKOSONGKAN
            nama_klien: '',
            perusahaan_klien: '',
            pic_phone: '', // KOSONG, tidak otomatis diisi
            ppn_percent: penawaran.ppn_percent || 11,
            tipe_jatuh_tempo: penawaran.tipe_jatuh_tempo || 'hari',
            jatuh_tempo: penawaran.jatuh_tempo_days || penawaran.jatuh_tempo_date || null,
            client_id: penawaran.client?.id || null,
            discount_type: penawaran.discount_type || 'percentage',
            discount_value: parseFloat(penawaran.discount_value) || 0,
            faktur_kerja: mappedDetails
        };

        selectedPenawaran.value = {
            id: penawaran.id,
            number: penawaran.no_surat,
            client_id: penawaran.client?.id,
            client_name: penawaran.client?.name || '',
            pic_name: penawaran.client?.perusahaan || '', // PIC dari PERUSAHAAN
            pic_phone: '', // KOSONG
            termin: penawaran.termins?.[0]?.nama_termin || '',
            termin_id: penawaran.termins?.[0]?.id || null
        };

        showPenawaranModal.value = false;
        fieldErrors.value = {};
    } catch (err) {
        console.error('Error fetching penawaran detail:', err);
        errorMessage.value = 'Gagal mengambil detail penawaran';
    }
}

// Reset penawaran
export function resetPenawaran() {
    form.value.penawaran_number = '';
    form.value.termin = '';
    form.value.client_name = '';
    form.value.client_address = '';
    form.value.pic_name = '';
    form.value.pic_phone = '';
    selectedPenawaran.value = null;
    selectedPenawaranTermins.value = [];
}

// Handle jatuh tempo type change
export function handleJatuhTempoTypeChange() {
    form.value.jatuh_tempo = null;
}

// Validate form
export function validateForm() {
    const errors = {};
    const validationMessages = [];

    if (!form.value.tanggal_terbit) {
        errors.tanggal_terbit = 'Tanggal terbit harus diisi';
        validationMessages.push('Tanggal terbit harus diisi');
    }

    if (!form.value.client_name) {
        errors.client_name = 'Nama client harus diisi';
        validationMessages.push('Nama client harus diisi');
    }

    // if (form.value.penawaran_number && !form.value.termin) {
    //     errors.termin = 'Termin penawaran harus dipilih';
    //     validationMessages.push('Termin penawaran harus dipilih');
    // }

    if (!form.value.pic_name) {
        errors.pic_name = 'PIC harus diisi';
        validationMessages.push('PIC harus diisi');
    }

    if (!form.value.client_address) {
        errors.client_address = 'Alamat client harus diisi';
        validationMessages.push('Alamat client harus diisi');
    }

    if (!form.value.faktur_kerja || form.value.faktur_kerja.length === 0) {
        errors.items = 'Minimal harus ada 1 modul';
        validationMessages.push('Minimal harus ada 1 modul');
    } else {
        let moduleErrors = [];
        form.value.faktur_kerja.forEach((item, index) => {
            if (!item.modul) moduleErrors.push(`Modul #${index + 1} harus diisi`);
            if (!item.qty) moduleErrors.push(`Quantity modul #${index + 1} harus diisi`);
            if (!item.satuan) moduleErrors.push(`Satuan modul #${index + 1} harus diisi`);
            if (!item.jenis_produk_id) moduleErrors.push(`Jenis produk modul #${index + 1} harus dipilih`);
        });

        if (moduleErrors.length > 0) {
            errors.items = 'Semua field modul termasuk jenis produk harus diisi lengkap';
            validationMessages.push(...moduleErrors);
        }
    }

    if (!form.value.tipe_jatuh_tempo) {
        errors.tipe_jatuh_tempo = 'Tipe jatuh tempo harus dipilih';
        validationMessages.push('Tipe jatuh tempo harus dipilih');
    }

    if (!form.value.jatuh_tempo) {
        const msg = form.value.tipe_jatuh_tempo === 'hari' ? 'Jumlah hari jatuh tempo harus diisi' : 'Tanggal jatuh tempo harus dipilih';
        errors.jatuh_tempo = msg;
        validationMessages.push(msg);
    }

    return { errors, validationMessages };
}

// Load invoice data for edit
export async function loadInvoiceData(id) {
    try {
        const res = await axios.get(`/invoices/${id}`);
        const invoice = res.data;

        let jatuhTempoValue = null;
        if (invoice.tipe_jatuh_tempo === 'hari') {
            jatuhTempoValue = invoice.jatuh_tempo_days;
        } else if (invoice.tipe_jatuh_tempo === 'tanggal' && invoice.jatuh_tempo_date) {
            jatuhTempoValue = parseDate(invoice.jatuh_tempo_date);
        }

        let fakturKerjaArr = [];
        if (Array.isArray(invoice.details) && invoice.details.length > 0) {
            fakturKerjaArr = invoice.details.map((item) => {
                const qty = parseFloat(item.qty || 1);
                const total = parseFloat(item.total || 0);
                const harga_satuan = total / qty;

                return {
                    id: item.id,
                    modul: item.modul || item.nama || '',
                    qty: qty,
                    satuan: item.satuan || '',
                    harga_satuan: harga_satuan || 0,
                    total: total,
                    jenis_produk_id: item.jenis_produk_id || null,
                    manualTotal: true
                };
            });
        }

        // Fetch penawaran details if available
        if (invoice.penawaran?.id) {
            try {
                const penawaranRes = await axios.get(`/penawarans/${invoice.penawaran.id}`);
                const detailPenawaran = penawaranRes.data;

                if (Array.isArray(detailPenawaran.termins)) {
                    selectedPenawaranTermins.value = detailPenawaran.termins;
                } else if (invoice.termin) {
                    selectedPenawaranTermins.value = [
                        {
                            id: invoice.termin.id,
                            nama_termin: invoice.termin.nama_termin,
                            penawaran_id: invoice.penawaran.id
                        }
                    ];
                }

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

        // Update form dengan field opsional
        form.value = {
            ...form.value,
            tanggal_terbit: parseDate(invoice.tanggal_terbit),
            penawaran_number: invoice.penawaran?.no_surat || '',
            termin: invoice.termin?.id || '',
            client_name: invoice.client_name || invoice.client?.name || '',
            client_address: invoice.client_address || invoice.client?.address || '',
            pic_name: invoice.client_pic || invoice.pic_name || '',
            // Field opsional
            nama_klien: invoice.nama_klien || '',
            perusahaan_klien: invoice.perusahaan_klien || '',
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

        await new Promise((resolve) => setTimeout(resolve, 50));
        calendarKey.value++;
    } catch (err) {
        console.error('Error loading invoice:', err);
        errorMessage.value = 'Gagal mengambil data invoice';
    }
}

// Handle submit
export async function handleSubmit(router, toast, id) {
    processing.value = true;
    fieldErrors.value = {};
    errorMessage.value = '';

    try {
        toast.removeAllGroups();

        const { errors, validationMessages } = validateForm();
        if (Object.keys(errors).length > 0) {
            fieldErrors.value = errors;
            errorMessage.value = 'Mohon lengkapi semua field yang wajib diisi';

            validationMessages.forEach((message) => {
                toast.add({
                    severity: 'warn',
                    summary: 'Field Belum Lengkap',
                    detail: message,
                    life: 3000
                });
            });

            const firstError = document.querySelector('.text-red-500');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        const clientId = id ? selectedPenawaran.value?.client_id || form.value.client_id : selectedPenawaran.value?.client_id;

        const itemsData = form.value.faktur_kerja.map((item, index) => {
            let jenis_produk_id = null;
            if (item.jenis_produk_id != null && item.jenis_produk_id !== '') {
                jenis_produk_id = Number(item.jenis_produk_id);
                if (isNaN(jenis_produk_id) || jenis_produk_id <= 0) {
                    throw new Error(`Jenis modul tidak valid untuk item ${item.modul || `#${index + 1}`}`);
                }
            } else {
                throw new Error(`Jenis modul harus dipilih untuk item ${item.modul || `#${index + 1}`}`);
            }

            const itemPayload = {
                id: item.id,
                penawaran_id: item.penawaran_id,
                no: index + 1,
                nama: item.modul,
                qty: Number(item.qty),
                satuan: item.satuan,
                total: Number(item.total),
                jenis_produk_id: jenis_produk_id
            };

            if (id && item.id) {
                itemPayload.id = item.id;
            }

            return itemPayload;
        });

        const basePayload = {
            tanggal_terbit: formatDateYMD(form.value.tanggal_terbit),
            no_invoice: form.value.invoice_number || undefined,
            client_id: clientId,
            client_name: form.value.client_name,
            client_pic: form.value.pic_name,
            nama_klien: form.value.nama_klien || null,
            perusahaan_klien: form.value.perusahaan_klien || null,
            client_phone: form.value.pic_phone || null,
            client_address: form.value.client_address,
            faktur_pajak: form.value.faktur_pajak,
            ppn_percent: form.value.ppn_percent,
            tipe_jatuh_tempo: form.value.tipe_jatuh_tempo,
            jatuh_tempo_days: form.value.tipe_jatuh_tempo === 'hari' ? parseInt(form.value.jatuh_tempo) : null,
            jatuh_tempo_date: form.value.tipe_jatuh_tempo === 'tanggal' && form.value.jatuh_tempo ? formatDateYMD(form.value.jatuh_tempo) : null,
            discount_type: form.value.discount_type,
            discount_value: form.value.discount_value,
            details: itemsData
        };

        if (selectedPenawaran.value) {
            basePayload.penawaran_id = selectedPenawaran.value.id;
            if (form.value.termin) {
                basePayload.penawaran_termin_id = form.value.termin;
            }
        }

        if (form.value.termin) {
            const selectedTermin = selectedPenawaranTermins.value.find((t) => t.id == form.value.termin);
            if (selectedTermin) {
                basePayload.jatuh_tempo_id = selectedTermin.id;
            }
        }

        let response;
        if (id) {
            response = await axios.put(`/invoices/${id}`, basePayload);
        } else {
            response = await axios.post('/invoices', basePayload);
        }

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: id ? 'Invoice berhasil diperbarui' : 'Invoice berhasil dibuat',
            life: 3000
        });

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
