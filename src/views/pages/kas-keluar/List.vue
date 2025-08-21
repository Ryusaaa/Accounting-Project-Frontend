<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>Kas Keluar</h5>
                <div class="datatable-wrapper">
                    <!-- Add your kas keluar list implementation here -->
                    <div class="card-header mb-4">
                        <div class="flex justify-content-between align-items-center">
                            <router-link :to="{ name: 'kas_keluar_add' }" class="p-button"> <i class="pi pi-plus mr-2"></i> Tambah </router-link>
                        </div>
                    </div>

                    <!-- Datatable will be implemented here -->
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'KasKeluarList',
    data() {
        return {
            items: [],
            loading: false
        };
    },
    methods: {
        // Add your methods here
        loadData() {
            // Implement data loading logic
        }
    },
    mounted() {
        this.loadData();
    }
};
</script>
