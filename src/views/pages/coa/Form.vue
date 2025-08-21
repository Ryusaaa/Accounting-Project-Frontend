<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>{{ isEdit ? 'Edit' : 'Add' }} Chart of Account</h5>
                <!-- Add your COA form implementation here -->
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'CoaForm',
    data() {
        return {
            isEdit: this.$route.name === 'coa_edit'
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
