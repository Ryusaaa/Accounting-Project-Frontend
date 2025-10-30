// helpers.js

// Filter available termins (belum di-invoice)
export const filterAvailableTermins = (termins, currentTerminId = null) => {
    if (!Array.isArray(termins)) return [];
    return termins.filter(termin => !termin.is_invoiced || termin.id === currentTerminId);
};

// Map penawaran detail to faktur_kerja format
export const mapPenawaranDetailToFakturKerja = (detail, form) => {
    const modul = detail.nama || detail.modul || '';
    const qty = parseFloat(detail.qty) || 1;
    let total = parseFloat(detail.total) || 0;
    const hargaSatuan = total > 0 ? total / qty : parseFloat(detail.harga_satuan) || parseFloat(detail.harga) || 0;
    if (total === 0 && hargaSatuan > 0) total = qty * hargaSatuan;
    let jenisProdukId = detail.jenis_produk_id != null ? Number(detail.jenis_produk_id) : null;
    if (isNaN(jenisProdukId)) jenisProdukId = null;
    
    return {
        id: detail.id || 0,
        no: detail.no || 1,
        penawaran_id: detail.penawaran_id || form.value.penawaran_id,
        modul,
        qty: qty.toFixed(2),
        satuan: detail.satuan || '',
        harga_satuan: hargaSatuan,
        total,
        jenis_produk_id: jenisProdukId,
        manualTotal: true
    };
};

// Parse date from various formats
export function parseDate(dateString) {
    if (!dateString) return null;
    if (dateString instanceof Date && !isNaN(dateString.getTime())) {
        return dateString;
    }
    if (typeof dateString !== 'string') {
        dateString = String(dateString);
    }
    
    // ISO 8601 or with timezone (2025-09-03T00:00:00.000Z or 2025-09-03T00:00:00.000000Z)
    if (/^\d{4}-\d{2}-\d{2}T/.test(dateString)) {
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

// Format Date to YYYY-MM-DD string
export function formatDateYMD(date) {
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

// Format currency to IDR
export function formatCurrency(val) {
    return new Intl.NumberFormat('id-ID', { 
        style: 'currency', 
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(val || 0);
}