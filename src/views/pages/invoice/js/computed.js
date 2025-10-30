import { computed } from 'vue';
import { form, selectedPenawaranTermins } from './state.js';

export const currentTerminPercent = computed(() => {
    if (!form.value.termin || !selectedPenawaranTermins.value.length) return null;
    let selected = selectedPenawaranTermins.value.find((t) => t.id == form.value.termin || t.nama_termin === form.value.termin);
    return selected && selected.persentase ? parseFloat(selected.persentase) : null;
});

export const totalTerminAmount = computed(() => {
    if (currentTerminPercent.value !== null) {
        return (grandTotalFakturKerja.value * currentTerminPercent.value) / 100;
    }
    return grandTotalFakturKerja.value;
});

export const totalFakturKerja = computed(() => {
    return form.value.faktur_kerja.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
});

export const ppnFakturKerja = computed(() => {
    return (totalFakturKerja.value * (Number(form.value.ppn_percent) || 0)) / 100;
});

export const discountAmount = computed(() => {
    if (!form.value.discount_value || form.value.discount_value <= 0) return 0;
    if (form.value.discount_type === 'percentage') {
        return (totalFakturKerja.value * form.value.discount_value) / 100;
    }
    return form.value.discount_value;
});

export const totalAfterDiscount = computed(() => {
    return totalFakturKerja.value - discountAmount.value;
});

export const ppnAmount = computed(() => {
    return (totalAfterDiscount.value * (form.value.ppn_percent || 0)) / 100;
});

export const grandTotalFakturKerja = computed(() => {
    return totalAfterDiscount.value + ppnAmount.value;
});
