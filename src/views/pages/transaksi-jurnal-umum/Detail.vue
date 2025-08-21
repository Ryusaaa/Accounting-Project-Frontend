<template>
    <div class="grid">
        <div class="col-12">
            <div class="card">
                <h5>Detail Transaksi Jurnal Umum</h5>
                <div class="detail-wrapper">
                    <!-- Add your detail implementation here -->
                    <div class="flex justify-content-end mt-4">
                        <router-link :to="{ name: 'transaksi_jurnal_umum_list' }" class="p-button p-button-secondary"> <i class="pi pi-arrow-left mr-2"></i> Kembali </router-link>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'TransaksiJurnalUmumDetail',
    data() {
        return {
            item: null,
            loading: false
        };
    },
    methods: {
        async loadData() {
            // Load detail data
        }
    },
    mounted() {
        this.loadData();
    }
};
</script>
