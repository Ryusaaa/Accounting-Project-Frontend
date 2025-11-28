<script setup>
import apiClient from '@/axios';
import { ref, onMounted } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';

const router = useRouter();
const toast = useToast();

const form = ref({
    keterangan: '',
    nominal: null,
    dibayarkan_kepada: '',
    tanggal_jatuh_tempo: null,
    coa_debit_id: null,
    coa_kredit_id: null
});

const errors = ref({});
const loading = ref(false);
const coaList = ref([]);

const getCoaDisplay = (id) => {
    const coa = coaList.value.find(c => c.id === id);
    return coa ? `${coa.code} - ${coa.name}` : '';
};

const loadCOAList = async () => {
    try {
        const response = await apiClient.get('/config-jurnal-moduls/accounts/list');
        if (response.data.success) {
            coaList.value = response.data.data;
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

const validateForm = () => {
    errors.value = {};

    if (!form.value.keterangan) {
        errors.value.keterangan = 'Keterangan harus diisi';
    }

    if (!form.value.nominal || form.value.nominal <= 0) {
        errors.value.nominal = 'Nominal harus lebih dari 0';
    }

    if (!form.value.dibayarkan_kepada) {
        errors.value.dibayarkan_kepada = 'Penerima harus diisi';
    }

    if (!form.value.tanggal_jatuh_tempo) {
        errors.value.tanggal_jatuh_tempo = 'Tanggal jatuh tempo harus diisi';
    }

    if (!form.value.coa_debit_id) {
        errors.value.coa_debit_id = 'COA Debit harus dipilih';
    }

    if (!form.value.coa_kredit_id) {
        errors.value.coa_kredit_id = 'COA Kredit harus dipilih';
    }

    return Object.keys(errors.value).length === 0;
};

const handleSubmit = async () => {
    if (!validateForm()) {
        toast.add({
            severity: 'warn',
            summary: 'Validasi',
            detail: 'Mohon lengkapi semua field yang wajib diisi',
            life: 3000
        });
        return;
    }

    loading.value = true;

    try {
        const payload = {
            keterangan: form.value.keterangan,
            nominal: form.value.nominal,
            dibayarkan_kepada: form.value.dibayarkan_kepada,
            tanggal_jatuh_tempo: formatDate(form.value.tanggal_jatuh_tempo),
            coa_debit_id: form.value.coa_debit_id,
            coa_kredit_id: form.value.coa_kredit_id
        };

        await apiClient.post('/laporan/mingguan/cash-out-manual', payload);

        toast.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Cash out manual berhasil ditambahkan',
            life: 3000
        });

        router.push({ name: 'laporan_transaksi_mingguan' });
    } catch (error) {
        console.error('Error saving data:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Gagal menyimpan data',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

const formatDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

onMounted(() => {
    loadCOAList();
});
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <h4 class="m-0 font-semibold text-xl">Tambah Cash Out Manual</h4>
                </template>
                <template #end>
                </template>
            </Toolbar>

            <div class="p-6">
                <div class="grid grid-cols-1 gap-6">
                    <!-- Keterangan -->
                    <div class="field">
                        <label for="keterangan" class="block mb-2 font-medium">
                            Keterangan <span class="text-red-500">*</span>
                        </label>
                        <InputText
                            id="keterangan"
                            v-model="form.keterangan"
                            class="w-full"
                            placeholder="Masukkan keterangan"
                            :class="{'p-invalid': errors.keterangan}"
                        />
                        <small v-if="errors.keterangan" class="p-error">{{ errors.keterangan }}</small>
                    </div>

                    <!-- Nominal -->
                    <div class="field">
                        <label for="nominal" class="block mb-2 font-medium">
                            Nominal <span class="text-red-500">*</span>
                        </label>
                        <InputNumber
                            id="nominal"
                            v-model="form.nominal"
                            mode="currency"
                            currency="IDR"
                            locale="id-ID"
                            class="w-full"
                            placeholder="Masukkan nominal"
                            :class="{'p-invalid': errors.nominal}"
                        />
                        <small v-if="errors.nominal" class="p-error">{{ errors.nominal }}</small>
                    </div>

                    <!-- Dibayarkan Kepada -->
                    <div class="field">
                        <label for="dibayarkan_kepada" class="block mb-2 font-medium">
                            Dibayarkan Kepada <span class="text-red-500">*</span>
                        </label>
                        <InputText
                            id="dibayarkan_kepada"
                            v-model="form.dibayarkan_kepada"
                            class="w-full"
                            placeholder="Nama penerima"
                            :class="{'p-invalid': errors.dibayarkan_kepada}"
                        />
                        <small v-if="errors.dibayarkan_kepada" class="p-error">{{ errors.dibayarkan_kepada }}</small>
                    </div>

                    <!-- Tanggal Jatuh Tempo -->
                    <div class="field">
                        <label for="tanggal_jatuh_tempo" class="block mb-2 font-medium">
                            Tanggal Jatuh Tempo <span class="text-red-500">*</span>
                        </label>
                        <Calendar
                            id="tanggal_jatuh_tempo"
                            v-model="form.tanggal_jatuh_tempo"
                            dateFormat="dd/mm/yy"
                            showIcon
                            class="w-full"
                            placeholder="Pilih tanggal"
                            :class="{'p-invalid': errors.tanggal_jatuh_tempo}"
                        />
                        <small v-if="errors.tanggal_jatuh_tempo" class="p-error">{{ errors.tanggal_jatuh_tempo }}</small>
                    </div>

                    <!-- COA Debit -->
                    <div class="field">
                        <label for="coa_debit_id" class="block mb-2 font-medium">
                            COA Debit <span class="text-red-500">*</span>
                        </label>
                        <Dropdown
                            id="coa_debit_id"
                            v-model="form.coa_debit_id"
                            :options="coaList"
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Pilih COA Debit"
                            filter
                            class="w-full"
                            :class="{'p-invalid': errors.coa_debit_id}"
                        >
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
                        <small v-if="errors.coa_debit_id" class="p-error">{{ errors.coa_debit_id }}</small>
                    </div>

                    <!-- COA Kredit -->
                    <div class="field">
                        <label for="coa_kredit_id" class="block mb-2 font-medium">
                            COA Kredit <span class="text-red-500">*</span>
                        </label>
                        <Dropdown
                            id="coa_kredit_id"
                            v-model="form.coa_kredit_id"
                            :options="coaList"
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Pilih COA Kredit"
                            filter
                            class="w-full"
                            :class="{'p-invalid': errors.coa_kredit_id}"
                        >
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
                        <small v-if="errors.coa_kredit_id" class="p-error">{{ errors.coa_kredit_id }}</small>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex justify-end gap-3 mt-6">
                    <Button
                        label="Batal"
                        icon="pi pi-times"
                        severity="secondary"
                        @click="$router.push({ name: 'laporan_transaksi_mingguan' })"
                        outlined
                        type="button"
                    />
                    <Button
                        label="Simpan"
                        icon="pi pi-check"
                        severity="success"
                        @click="handleSubmit"
                        :loading="loading"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.field {
    margin-bottom: 1.5rem;
}

:deep(.p-inputtext),
:deep(.p-dropdown),
:deep(.p-calendar) {
    width: 100%;
}

:deep(.p-invalid) {
    border-color: #ef4444;
}

.p-error {
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.25rem;
}
</style>