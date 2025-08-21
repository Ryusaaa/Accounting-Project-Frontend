<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>{{ isEdit ? 'Edit' : 'Tambah' }} Transaksi Jurnal Umum</h5>
                <div class="form-wrapper">
                    <form @submit.prevent="submitForm" class="p-fluid">
                        <!-- Add your form fields here -->
                        <div class="flex justify-content-end mt-4">
                            <router-link :to="{ name: 'transaksi_jurnal_umum_list' }" class="p-button p-button-secondary mr-2"> <i class="pi pi-times mr-2"></i> Batal </router-link>
                            <button type="submit" class="p-button"><i class="pi pi-check mr-2"></i> {{ isEdit ? 'Update' : 'Simpan' }}</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'TransaksiJurnalUmumForm',
    data() {
        return {
            isEdit: this.$route.name === 'transaksi_jurnal_umum_edit',
            form: {},
            loading: false
        };
    },
    methods: {
        async submitForm() {
            // Implement form submission
        },
        async loadData() {
            if (this.isEdit) {
                // Load data for editing
            }
        }
    },
    mounted() {
        this.loadData();
    }
};
</script>
