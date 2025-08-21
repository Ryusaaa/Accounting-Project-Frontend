<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>{{ isEdit ? 'Edit' : 'Tambah' }} Kas Keluar</h5>
                <div class="form-wrapper">
                    <!-- Add your kas keluar form implementation here -->
                    <form @submit.prevent="submitForm" class="p-fluid">
                        <!-- Form fields will be implemented here -->

                        <div class="flex justify-content-end mt-4">
                            <router-link :to="{ name: 'kas_keluar_list' }" class="p-button p-button-secondary mr-2"> <i class="pi pi-times mr-2"></i> Batal </router-link>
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
    name: 'KasKeluarForm',
    data() {
        return {
            isEdit: this.$route.name === 'kas_keluar_edit',
            form: {
                // Add your form fields here
            },
            loading: false
        };
    },
    methods: {
        async submitForm() {
            // Implement form submission logic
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
