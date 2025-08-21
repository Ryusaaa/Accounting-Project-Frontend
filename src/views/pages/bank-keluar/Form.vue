<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>{{ isEdit ? 'Edit' : 'Tambah' }} Bank Keluar</h5>
                <div class="form-wrapper">
                    <!-- Add your bank keluar form implementation here -->
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'BankKeluarForm',
    data() {
        return {
            isEdit: this.$route.name === 'bank_keluar_edit'
            // Add your form data properties here
        };
    },
    methods: {
        // Add your methods here
    },
    mounted() {
        if (this.isEdit) {
            // Load data if in edit mode
        }
    }
};
</script>
