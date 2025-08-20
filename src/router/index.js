import AppLayout from '@/layout/AppLayout.vue';
import { createRouter, createWebHistory } from 'vue-router';
import store from '../store';

const routes = [{
        path: '/',
        component: AppLayout,
        children: [{
                path: '',
                name: 'dashboard',
                component: () =>
                    import ('@/views/Dashboard.vue')
            },
            {
                path: '/menu',
                children: [{
                        path: '',
                        name: 'menu_list',
                        component: () =>
                            import ('@/views/pages/menu/List.vue'),
                        meta: { permission: 'menu.view' }
                    },
                    {
                        path: 'add',
                        name: 'menu_add',
                        component: () =>
                            import ('@/views/pages/menu/Form.vue'),
                        meta: { permission: 'menu.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'menu_edit',
                        component: () =>
                            import ('@/views/pages/menu/Form.vue'),
                        meta: { permission: 'menu.edit' }
                    }
                ]
            },
            {
                path: '/modul',
                children: [{
                        path: '',
                        name: 'modul_list',
                        component: () =>
                            import ('@/views/pages/modul/List.vue'),
                        meta: { permission: 'modul.view' }
                    },
                    {
                        path: 'add',
                        name: 'modul_add',
                        component: () =>
                            import ('@/views/pages/modul/Form.vue'),
                        meta: { permission: 'modul.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'modul_edit',
                        component: () =>
                            import ('@/views/pages/modul/Form.vue'),
                        meta: { permission: 'modul.edit' }
                    }
                ]
            },
            {
                path: '/user-group',
                children: [{
                        path: '',
                        name: 'user_group_list',
                        component: () =>
                            import ('@/views/pages/user-group/List.vue'),
                        meta: { permission: 'user-group.view' }
                    },
                    {
                        path: 'add',
                        name: 'user_group_add',
                        component: () =>
                            import ('@/views/pages/user-group/Form.vue'),
                        meta: { permission: 'user-group.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'user_group_edit',
                        component: () =>
                            import ('@/views/pages/user-group/Form.vue'),
                        meta: { permission: 'user-group.edit' }
                    },
                    {
                        path: ':id',
                        name: 'user_group_detail',
                        component: () =>
                            import ('@/views/pages/user-group/Detail.vue'),
                        meta: { permission: 'user-group.detail' }
                    }
                ]
            },
            {
                path: '/user',
                children: [{
                        path: '',
                        name: 'user_list',
                        component: () =>
                            import ('@/views/pages/user/List.vue'),
                        meta: { permission: 'user.view' }
                    },
                    {
                        path: 'add',
                        name: 'user_add',
                        component: () =>
                            import ('@/views/pages/user/Form.vue'),
                        meta: { permission: 'user.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'user_edit',
                        component: () =>
                            import ('@/views/pages/user/Form.vue'),
                        meta: { permission: 'user.edit' }
                    }
                ]
            },
            {
                path: '/coa',
                children: [{
                        path: '',
                        name: 'coa_list',
                        component: () =>
                            import ('@/views/pages/coa/List.vue'),
                        meta: { permission: 'coa.view' }
                    },
                    {
                        path: 'add',
                        name: 'coa_add',
                        component: () =>
                            import ('@/views/pages/coa/Form.vue'),
                        meta: { permission: 'coa.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'coa_edit',
                        component: () =>
                            import ('@/views/pages/coa/Form.vue'),
                        meta: { permission: 'coa.edit' }
                    }
                ]
            },
            {
                path: '/config-jurnal-per-modul',
                children: [{
                        path: '',
                        name: 'config_jurnal_per_modul_list',
                        component: () =>
                            import ('@/views/pages/config-jurnal-per-modul/List.vue'),
                        meta: { permission: 'config-jurnal-per-modul.view' }
                    },
                    {
                        path: 'add',
                        name: 'config_jurnal_per_modul_add',
                        component: () =>
                            import ('@/views/pages/config-jurnal-per-modul/Form.vue'),
                        meta: { permission: 'config-jurnal-per-modul.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'config_jurnal_per_modul_edit',
                        component: () =>
                            import ('@/views/pages/config-jurnal-per-modul/Form.vue'),
                        meta: { permission: 'config-jurnal-per-modul.edit' }
                    }
                ]
            },
            {
                path: '/config-coa-barang',
                children: [{
                        path: '',
                        name: 'config_coa_barang_list',
                        component: () =>
                            import ('@/views/pages/config-coa-barang/List.vue'),
                        meta: { permission: 'config-coa-barang.view' }
                    },
                    {
                        path: 'add',
                        name: 'config_coa_barang_add',
                        component: () =>
                            import ('@/views/pages/config-coa-barang/Form.vue'),
                        meta: { permission: 'config-coa-barang.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'config_coa_barang_edit',
                        component: () =>
                            import ('@/views/pages/config-coa-barang/Form.vue'),
                        meta: { permission: 'config-coa-barang.edit' }
                    }
                ]
            },
            {
                path: '/transaksi-kas-dan-bank',
                children: [{
                        path: '',
                        name: 'transaksi_kas_dan_bank_list',
                        component: () =>
                            import ('@/views/pages/config-transaksi-kas-dan-bank/List.vue'),
                        meta: { permission: 'transaksi-kas-dan-bank.view' }
                    },
                    {
                        path: 'add',
                        name: 'transaksi_kas_dan_bank_add',
                        component: () =>
                            import ('@/views/pages/config-transaksi-kas-dan-bank/Form.vue'),
                        meta: { permission: 'transaksi-kas-dan-bank.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'transaksi_kas_dan_bank_edit',
                        component: () =>
                            import ('@/views/pages/config-transaksi-kas-dan-bank/Form.vue'),
                        meta: { permission: 'transaksi-kas-dan-bank.edit' }
                    }
                ]
            },
            {
                path: '/kasbon',
                children: [{
                        path: '',
                        name: 'kasbon_list',
                        component: () =>
                            import ('@/views/pages/kasbon/List.vue'),
                        meta: { permission: 'kasbon.view' }
                    },
                    {
                        path: 'add',
                        name: 'kasbon_add',
                        component: () =>
                            import ('@/views/pages/kasbon/Form.vue'),
                        meta: { permission: 'kasbon.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'kasbon_edit',
                        component: () =>
                            import ('@/views/pages/kasbon/Form.vue'),
                        meta: { permission: 'kasbon.edit' }
                    }
                ]
            },
            {
                path: '/kontra-bon',
                children: [{
                        path: '',
                        name: 'kontra-bon-list',
                        component: () =>
                            import ('@/views/pages/kontra-bon/List.vue'),
                        meta: { permission: 'kontra-bon.view' }
                    },
                    {
                        path: 'add',
                        name: 'kontra-bon-add',
                        component: () =>
                            import ('@/views/pages/kontra-bon/Form.vue'),
                        meta: { permission: 'kontra-bon.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'kontra-bon-edit',
                        component: () =>
                            import ('@/views/pages/kontra-bon/Form.vue'),
                        meta: { permission: 'kontra-bon.edit' }
                    }
                ]
            },
            {
                path: '/config-accounts',
                children: [{
                        path: '',
                        name: 'config_accounts_list',
                        component: () =>
                            import ('@/views/pages/account-config/List.vue'),
                        meta: { permission: 'config-accounts.view' }
                    },
                    {
                        path: 'add',
                        name: 'config_accounts_add',
                        component: () =>
                            import ('@/views/pages/account-config/Form.vue'),
                        meta: { permission: 'config-accounts.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'config_accounts_edit',
                        component: () =>
                            import ('@/views/pages/account-config/Form.vue'),
                        meta: { permission: 'config-accounts.edit' }
                    }
                ]
            },
            {
                path: '/jurnal-umum',
                children: [{
                        path: '',
                        name: 'jurnal-umum-list',
                        component: () =>
                            import ('@/views/pages/jurnal-umum/List.vue'),
                        meta: { permission: 'jurnal-umum.view' }
                    },
                    {
                        path: 'add',
                        name: 'jurnal-umum-add',
                        component: () =>
                            import ('@/views/pages/jurnal-umum/Form.vue'),
                        meta: { permission: 'jurnal-umum.add' }
                    }
                ]
            },
            {
                path: '/kas-keluar',
                children: [{
                        path: '',
                        name: 'kas_keluar_list',
                        component: () =>
                            import ('@/views/pages/kas-keluar/List.vue'),
                        meta: { permission: 'kas-keluar.view' }
                    },
                    {
                        path: 'add',
                        name: 'kas_keluar_add',
                        component: () =>
                            import ('@/views/pages/kas-keluar/Form.vue'),
                        meta: { permission: 'kas-keluar.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'kas_keluar_edit',
                        component: () =>
                            import ('@/views/pages/kas-keluar/Form.vue'),
                        meta: { permission: 'kas-keluar.edit' }
                    }
                ]
            },
            {
                path: '/pertanggung-jawaban-kasbon',
                children: [{
                        path: '',
                        name: 'pertanggung-jawaban-kasbon-list',
                        component: () =>
                            import ('@/views/pages/pertanggung-jawaban-kasbon/List.vue'),
                        meta: { permission: 'pertanggung-jawaban-kasbon.view' }
                    },
                    {
                        path: 'add',
                        name: 'pertanggung-jawaban-kasbon-add',
                        component: () =>
                            import ('@/views/pages/pertanggung-jawaban-kasbon/Form.vue'),
                        meta: { permission: 'pertanggung-jawaban-kasbon.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'pertanggung-jawaban-kasbon-edit',
                        component: () =>
                            import ('@/views/pages/pertanggung-jawaban-kasbon/Form.vue'),
                        meta: { permission: 'pertanggung-jawaban-kasbon.edit' }
                    }
                ]
            },
            {
                path: '/bank-keluar',
                children: [{
                        path: '',
                        name: 'bank_keluar_list',
                        component: () =>
                            import ('@/views/pages/bank-keluar/List.vue'),
                        meta: { permission: 'bank-keluar.view' }
                    },
                    {
                        path: 'add',
                        name: 'bank_keluar_add',
                        component: () =>
                            import ('@/views/pages/bank-keluar/Form.vue'),
                        meta: { permission: 'bank-keluar.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'bank_keluar_edit',
                        component: () =>
                            import ('@/views/pages/bank-keluar/Form.vue'),
                        meta: { permission: 'bank-keluar.edit' }
                    }
                ]
            },
            {
                path: '/bank-masuk',
                children: [{
                        path: '',
                        name: 'bank_masuk_list',
                        component: () =>
                            import ('@/views/pages/bank-masuk/List.vue'),
                        meta: { permission: 'bank-masuk.view' }
                    },
                    {
                        path: 'add',
                        name: 'bank_masuk_add',
                        component: () =>
                            import ('@/views/pages/bank-masuk/Form.vue'),
                        meta: { permission: 'bank-masuk.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'bank_masuk_edit',
                        component: () =>
                            import ('@/views/pages/bank-masuk/Form.vue'),
                        meta: { permission: 'bank-masuk.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'bank_masuk_detail',
                        component: () =>
                            import ('@/views/pages/bank-masuk/Detail.vue'),
                        meta: { permission: 'bank-masuk.detail' }
                    },
                    {
                        path: ':id/verifikasi',
                        name: 'bank_masuk_verifikasi',
                        component: () =>
                            import ('@/views/pages/bank-masuk/Verifikasi.vue'),
                        meta: { permission: 'bank-masuk.verifikasi' }
                    }
                ]
            },
            {
                path: '/kas-masuk',
                children: [{
                        path: '',
                        name: 'kas_masuk_list',
                        component: () =>
                            import ('@/views/pages/kas-masuk/List.vue'),
                        meta: { permission: 'kas-masuk.view' }
                    },
                    {
                        path: 'add',
                        name: 'kas_masuk_add',
                        component: () =>
                            import ('@/views/pages/kas-masuk/Form.vue'),
                        meta: { permission: 'kas-masuk.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'kas_masuk_edit',
                        component: () =>
                            import ('@/views/pages/kas-masuk/Form.vue'),
                        meta: { permission: 'kas-masuk.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'kas_masuk_detail',
                        component: () =>
                            import ('@/views/pages/kas-masuk/Detail.vue'),
                        meta: { permission: 'kas-masuk.detail' }
                    },
                    {
                        path: ':id/verifikasi',
                        name: 'kas_masuk_verifikasi',
                        component: () =>
                            import ('@/views/pages/kas-masuk/Verifikasi.vue'),
                        meta: { permission: 'kas-masuk.verifikasi' }
                    }
                ]
            },
            {
                path: '/invoice-penjualan',
                children: [{
                        path: '',
                        name: 'invoice_penjualan_list',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan/List.vue'),
                        meta: { permission: 'invoice-penjualan.view' }
                    },
                    {
                        path: 'add',
                        name: 'invoice_penjualan_add',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan/Form.vue'),
                        meta: { permission: 'invoice-penjualan.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'invoice_penjualan_edit',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan/Form.vue'),
                        meta: { permission: 'invoice-penjualan.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'invoice_penjualan_detail',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan/Detail.vue'),
                        meta: { permission: 'invoice-penjualan.detail' }
                    },
                    {
                        path: ':id/verifikasi',
                        name: 'invoice_penjualan_verifikasi',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan/Verifikasi.vue'),
                        meta: { permission: 'invoice-penjualan.verifikasi' }
                    }
                ]
            },
            {
                path: '/invoice-penjualan-bs',
                children: [{
                        path: '',
                        name: 'invoice_penjualan_bs_list',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan-bs/List.vue'),
                        meta: { permission: 'invoice-penjualan-bs.view' }
                    },
                    {
                        path: 'add',
                        name: 'invoice_penjualan_bs_add',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan-bs/Form.vue'),
                        meta: { permission: 'invoice-penjualan-bs.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'invoice_penjualan_bs_edit',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan-bs/Form.vue'),
                        meta: { permission: 'invoice-penjualan-bs.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'invoice_penjualan_bs_detail',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan-bs/Detail.vue'),
                        meta: { permission: 'invoice-penjualan-bs.detail' }
                    },
                    {
                        path: ':id/verifikasi',
                        name: 'invoice_penjualan_bs_verifikasi',
                        component: () =>
                            import ('@/views/pages/invoice-penjualan-bs/Verifikasi.vue'),
                        meta: { permission: 'invoice-penjualan-bs.verifikasi' }
                    }
                ]
            },
            {
                path: '/transaksi-jurnal-umum',
                children: [{
                        path: '',
                        name: 'transaksi_jurnal_umum_list',
                        component: () =>
                            import ('@/views/pages/transaksi-jurnal-umum/List.vue'),
                        meta: { permission: 'transaksi-jurnal-umum.view' }
                    },
                    {
                        path: 'add',
                        name: 'transaksi_jurnal_umum_add',
                        component: () =>
                            import ('@/views/pages/transaksi-jurnal-umum/Form.vue'),
                        meta: { permission: 'transaksi-jurnal-umum.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'transaksi_jurnal_umum_edit',
                        component: () =>
                            import ('@/views/pages/transaksi-jurnal-umum/Form.vue'),
                        meta: { permission: 'transaksi-jurnal-umum.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'transaksi_jurnal_umum_detail',
                        component: () =>
                            import ('@/views/pages/transaksi-jurnal-umum/Detail.vue'),
                        meta: { permission: 'transaksi-jurnal-umum.detail' }
                    }
                ]
            },
            {
                path: '/lp-rugi-laba-rajut',
                children: [{
                    path: '',
                    name: 'jurnal_umum_list',
                    component: () =>
                        import ('@/views/pages/lp-rugi-laba-rajut/List.vue'),
                    meta: { permission: 'lp-rugi-laba-rajut.view' }
                }, ]
            },
            {
                path: '/cut-off',
                children: [{
                        path: '',
                        name: 'cut-off_list',
                        component: () =>
                            import ('@/views/pages/cut-off/List.vue'),
                        meta: { permission: 'cut-off.view' }
                    },
                    {
                        path: 'add',
                        name: 'cut-off_add',
                        component: () =>
                            import ('@/views/pages/cut-off/Form.vue'),
                        meta: { permission: 'cut-off.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'cut-off_edit',
                        component: () =>
                            import ('@/views/pages/cut-off/Form.vue'),
                        meta: { permission: 'cut-off.edit' }
                    }
                ]
            },
            {
                path: '/laporan-aging-schedule',
                children: [{
                    path: '',
                    name: 'laporan_aging_schedule_list',
                    component: () =>
                        import ('@/views/pages/laporan-aging-schedule/List.vue'),
                    meta: { permission: 'laporan-aging-schedule.view' }
                }]
            }
        ],
        meta: { requiresAuth: true }
    },
    {
        path: '/landing',
        name: 'landing',
        component: () =>
            import ('@/views/pages/Landing.vue')
    },
    {
        path: '/pages/notfound',
        name: 'notfound',
        component: () =>
            import ('@/views/pages/NotFound.vue')
    },

    {
        path: '/login',
        name: 'login',
        component: () =>
            import ('@/views/pages/auth/Login.vue'),
        meta: { guest: true }
    },
    {
        path: '/access',
        name: 'accessDenied',
        component: () =>
            import ('@/views/pages/auth/Access.vue'),
    },
    {
        path: '/:pathMatch(.*)*',
        component: () =>
            import ('@/views/pages/NotFound.vue'),
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes: routes
});

router.beforeEach(async(to, from, next) => {
    const isAuthenticated = await store.dispatch('validateToken');

    if (to.meta.guest && isAuthenticated) {
        next({ name: 'dashboard' });
    } else if (to.meta.requiresAuth && !isAuthenticated) {
        next({ name: 'login' });
    } else {
        if (to.meta.permission && !store.getters.hasPermission(to.meta.permission)) {
            next({ name: 'accessDenied' });
        } else {
            next();
        }
    }
});

export default router;