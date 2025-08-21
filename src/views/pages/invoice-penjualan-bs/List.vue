<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>Invoice Penjualan BS</h5>
                <div class="datatable-wrapper">
                    <div class="card-header mb-4">
                        <div class="flex justify-content-between align-items-center">
                            <router-link :to="{ name: 'invoice_penjualan_bs_add' }" class="p-button"> <i class="pi pi-plus mr-2"></i> Tambah </router-link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'InvoicePenjualanBsList',
    data() {
        return {
            items: [],
            loading: false
        };
    },
    methods: {
        loadData() {
            // Implement data loading logic
        }
    },
    mounted() {
        this.loadData();
    }
};
</script>
