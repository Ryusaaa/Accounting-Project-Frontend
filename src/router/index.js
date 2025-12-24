import AppLayout from '@/layout/AppLayout.vue';
import { createRouter, createWebHistory } from 'vue-router';
import store from '../store';

const routes = [
    {
        path: '/',
        component: AppLayout,
        children: [
            {
                path: '',
                name: 'dashboard',
                component: () => import('@/views/Dashboard.vue')
            },
            {
                path: '/menu',
                children: [
                    {
                        path: '',
                        name: 'menu_list',
                        component: () => import('@/views/pages/menu/List.vue'),
                        meta: { permission: 'menu.view' }
                    },
                    {
                        path: 'add',
                        name: 'menu_add',
                        component: () => import('@/views/pages/menu/Form.vue'),
                        meta: { permission: 'menu.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'menu_edit',
                        component: () => import('@/views/pages/menu/Form.vue'),
                        meta: { permission: 'menu.edit' }
                    }
                ]
            },
            {
                path: '/modul',
                children: [
                    {
                        path: '',
                        name: 'modul_list',
                        component: () => import('@/views/pages/modul/List.vue'),
                        meta: { permission: 'modul.view' }
                    },
                    {
                        path: 'add',
                        name: 'modul_add',
                        component: () => import('@/views/pages/modul/Form.vue'),
                        meta: { permission: 'modul.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'modul_edit',
                        component: () => import('@/views/pages/modul/Form.vue'),
                        meta: { permission: 'modul.edit' }
                    }
                ]
            },
            {
                path: '/user-group',
                children: [
                    {
                        path: '',
                        name: 'user_group_list',
                        component: () => import('@/views/pages/user-group/List.vue'),
                        meta: { permission: 'user-group.view' }
                    },
                    {
                        path: 'add',
                        name: 'user_group_add',
                        component: () => import('@/views/pages/user-group/Form.vue'),
                        meta: { permission: 'user-group.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'user_group_edit',
                        component: () => import('@/views/pages/user-group/Form.vue'),
                        meta: { permission: 'user-group.edit' }
                    },
                    {
                        path: ':id',
                        name: 'user_group_detail',
                        component: () => import('@/views/pages/user-group/Detail.vue'),
                        meta: { permission: 'user-group.detail' }
                    }
                ]
            },
            {
                path: '/user',
                children: [
                    {
                        path: '',
                        name: 'user_list',
                        component: () => import('@/views/pages/user/List.vue'),
                        meta: { permission: 'user.view' }
                    },
                    {
                        path: 'add',
                        name: 'user_add',
                        component: () => import('@/views/pages/user/Form.vue'),
                        meta: { permission: 'user.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'user_edit',
                        component: () => import('@/views/pages/user/Form.vue'),
                        meta: { permission: 'user.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'user_detail',
                        component: () => import('@/views/pages/user/Detail.vue'),
                        meta: { permission: 'user.detail' }
                    }
                ]
            },
            {
                path: '/laporan-transaksi-mingguan',
                children: [
                    {
                        path: '',
                        name: 'laporan_transaksi_mingguan',
                        component: () => import('@/views/pages/laporan-transaksi-mingguan/List.vue'),
                        meta: { permission: 'laporan-transaksi-mingguan.view' }
                    },
                    {
                        path: 'add',
                        name: 'laporan_transaksi_mingguan_add',
                        component: () => import('@/views/pages/laporan-transaksi-mingguan/Form.vue'),
                        meta: { permission: 'laporan-transaksi-mingguan.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'laporan_transaksi_mingguan_edit',
                        component: () => import('@/views/pages/laporan-transaksi-mingguan/Form.vue'),
                        meta: { permission: 'laporan-transaksi-mingguan.edit' }
                    }
                ]
            },
            {
                path: '/coa',
                children: [
                    {
                        path: '',
                        name: 'coa_list',
                        component: () => import('@/views/pages/coa/List.vue'),
                        meta: { permission: 'coa.view' }
                    },
                    {
                        path: 'add',
                        name: 'coa_add',
                        component: () => import('@/views/pages/coa/Form.vue'),
                        meta: { permission: 'coa.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'coa_edit',
                        component: () => import('@/views/pages/coa/Form.vue'),
                        meta: { permission: 'coa.edit' }
                    }
                ]
            },
            {
                path: '/kategori-biaya',
                children: [
                    {
                        path: '',
                        name: 'kategori_biaya_list',
                        component: () => import('@/views/pages/kategori-biaya/List.vue'),
                        meta: { permission: 'kategori-biaya.view' }
                    },
                    {
                        path: 'add',
                        name: 'kategori_biaya_add',
                        component: () => import('@/views/pages/kategori-biaya/Form.vue'),
                        meta: { permission: 'kategori-biaya.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'kategori_biaya_edit',
                        component: () => import('@/views/pages/kategori-biaya/Form.vue'),
                        meta: { permission: 'kategori-biaya.edit' }
                    }
                ]
            },
            {
                path: '/jurnal-umum',
                children: [
                    {
                        path: '',
                        name: 'jurnal-umum-list',
                        component: () => import('@/views/pages/jurnal-umum/List.vue'),
                        meta: { permission: 'jurnal-umum.view' }
                    },
                    {
                        path: 'add',
                        name: 'jurnal-umum-add',
                        component: () => import('@/views/pages/jurnal-umum/Form.vue'),
                        meta: { permission: 'jurnal-umum.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'jurnal-umum-edit',
                        component: () => import('@/views/pages/jurnal-umum/Form.vue'),
                        meta: { permission: 'jurnal-umum.edit' }
                    }
                ]
            },
            {
                path: '/invoice',
                children: [
                    {
                        path: '',
                        name: 'invoice_list',
                        component: () => import('@/views/pages/invoice/List.vue'),
                        meta: { permission: 'invoice.view' }
                    },
                    {
                        path: 'add',
                        name: 'invoice_add',
                        component: () => import('@/views/pages/invoice/Form.vue'),
                        meta: { permission: 'invoice.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'invoice_edit',
                        component: () => import('@/views/pages/invoice/Form.vue'),
                        meta: { permission: 'invoice.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'invoice_detail',
                        component: () => import('@/views/pages/invoice/Detail.vue'),
                        meta: { permission: 'invoice.detail' }
                    }
                ]
            },
            {
                path: '/pengadaan-barang',
                children: [
                    {
                        path: '',
                        name: 'pengadaan-barang-list',
                        component: () => import('@/views/pages/pengadaan-barang/List.vue'),
                        meta: { permission: 'pengadaan-barang.view' }
                    },
                    {
                        path: ':id/detail',
                        name: 'pengadaan-barang_detail',
                        component: () => import('@/views/pages/pengadaan-barang/Detail.vue'),
                        meta: { permission: 'pengadaan-barang.detail' }
                    }
                ]
            },
            {
                path: '/penggantian',
                children: [
                    {
                        path: '',
                        name: 'penggantian-list',
                        component: () => import('@/views/pages/penggantian/List.vue'),
                        meta: { permission: 'penggantian.view' }
                    },
                    {
                        path: ':id',
                        name: 'penggantian_detail',
                        component: () => import('@/views/pages/penggantian/Detail.vue'),
                        meta: { permission: 'penggantian.detail' }
                    }
                ]
            },
            {
                path: '/penawaran',
                children: [
                    {
                        path: '',
                        name: 'penawaran_list',
                        component: () => import('@/views/pages/penawaran/List.vue'),
                        meta: { permission: 'penawaran.view' }
                    },
                    {
                        path: 'add',
                        name: 'penawaran_add',
                        component: () => import('@/views/pages/penawaran/Form.vue'),
                        meta: { permission: 'penawaran.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'penawaran_edit',
                        component: () => import('@/views/pages/penawaran/Form.vue'),
                        meta: { permission: 'penawaran.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'penawaran_detail',
                        component: () => import('@/views/pages/penawaran/Detail.vue'),
                        meta: { permission: 'penawaran.detail' }
                    }
                ]
            },
            {
                path: '/client',
                children: [
                    {
                        path: '',
                        name: 'client_list',
                        component: () => import('@/views/pages/client/List.vue'),
                        meta: { permission: 'client.view' }
                    },
                    {
                        path: 'add',
                        name: 'client_add',
                        component: () => import('@/views/pages/client/Form.vue'),
                        meta: { permission: 'client.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'client_edit',
                        component: () => import('@/views/pages/client/Form.vue'),
                        meta: { permission: 'client.edit' }
                    }
                ]
            },
            {
                path: '/pembayaran',
                children: [
                    {
                        path: '',
                        name: 'pembayaran_list',
                        component: () => import('@/views/pages/pembayaran/List.vue'),
                        meta: { permission: 'pembayaran.view' }
                    },
                    {
                        path: 'add',
                        name: 'pembayaran_add',
                        component: () => import('@/views/pages/pembayaran/Form.vue'),
                        meta: { permission: 'pembayaran.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'pembayaran_edit',
                        component: () => import('@/views/pages/pembayaran/Form.vue'),
                        meta: { permission: 'pembayaran.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'pembayaran_detail',
                        component: () => import('@/views/pages/pembayaran/Detail.vue'),
                        meta: { permission: 'pembayaran.detail' }
                    }
                ]
            },
            {
                path: '/golongan-asset',
                children: [
                    {
                        path: '',
                        name: 'golongan-asset_list',
                        component: () => import('@/views/pages/golongan-asset/List.vue'),
                        meta: { permission: 'golongan-asset.view' }
                    },
                    {
                        path: 'add',
                        name: 'golongan-asset_add',
                        component: () => import('@/views/pages/golongan-asset/Form.vue'),
                        meta: { permission: 'golongan-asset.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'golongan-asset_edit',
                        component: () => import('@/views/pages/golongan-asset/Form.vue'),
                        meta: { permission: 'golongan-asset.edit' }
                    }
                ]
            },
            {
                path: '/asset',
                children: [
                    {
                        path: '',
                        name: 'asset_list',
                        component: () => import('@/views/pages/asset/List.vue'),
                        meta: { permission: 'asset.view' }
                    },
                    {
                        path: 'add',
                        name: 'asset_add',
                        component: () => import('@/views/pages/asset/Form.vue'),
                        meta: { permission: 'asset.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'asset_edit',
                        component: () => import('@/views/pages/asset/Form.vue'),
                        meta: { permission: 'asset.edit' }
                    }
                ]
            },
            {
                path: '/jenis-product',
                children: [
                    {
                        path: '',
                        name: 'jenis-product_list',
                        component: () => import('@/views/pages/jenis-product/List.vue'),
                        meta: { permission: 'jenis-product.view' }
                    },
                    {
                        path: 'add',
                        name: 'jenis-product_add',
                        component: () => import('@/views/pages/jenis-product/Form.vue'),
                        meta: { permission: 'jenis-product.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'jenis-product_edit',
                        component: () => import('@/views/pages/jenis-product/Form.vue'),
                        meta: { permission: 'jenis-product.edit' }
                    }
                ]
            },
            {
                path: '/manajemen-kontrak',
                children: [
                    {
                        path: '',
                        name: 'manajemen-kontrak_list',
                        component: () => import('@/views/pages/manajemen-kontrak/List.vue'),
                        meta: { permission: 'manajemen-kontrak.view' }
                    },
                    {
                        path: 'add',
                        name: 'manajemen-kontrak_add',
                        component: () => import('@/views/pages/manajemen-kontrak/Form.vue'),
                        meta: { permission: 'manajemen-kontrak.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'manajemen-kontrak_edit',
                        component: () => import('@/views/pages/manajemen-kontrak/Form.vue'),
                        meta: { permission: 'manajemen-kontrak.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'manajemen-kontrak_detail',
                        component: () => import('@/views/pages/manajemen-kontrak/Detail.vue'),
                        meta: { permission: 'manajemen-kontrak.view' }
                    }
                ]
            },
            {
                path: '/jenis-kontrak',
                children: [
                    {
                        path: '',
                        name: 'jenis-kontrak_list',
                        component: () => import('@/views/pages/jenis-kontrak/List.vue'),
                        meta: { permission: 'jenis-kontrak.view' }
                    },
                    {
                        path: 'add',
                        name: 'jenis-kontrak_add',
                        component: () => import('@/views/pages/jenis-kontrak/Form.vue'),
                        meta: { permission: 'jenis-kontrak.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'jenis-kontrak_edit',
                        component: () => import('@/views/pages/jenis-kontrak/Form.vue'),
                        meta: { permission: 'jenis-kontrak.edit' }
                    }
                ]
            },
            {
                path: '/config-jurnal-per-modul',
                children: [
                    {
                        path: '',
                        name: 'config-jurnal-per-modul_list',
                        component: () => import('@/views/pages/config-jurnal-per-modul/List.vue'),
                        meta: { permission: 'config-jurnal-per-modul.view' }
                    },
                    {
                        path: 'add',
                        name: 'config-jurnal-per-modul_add',
                        component: () => import('@/views/pages/config-jurnal-per-modul/Form.vue'),
                        meta: { permission: 'config-jurnal-per-modul.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'config-jurnal-per-modul_edit',
                        component: () => import('@/views/pages/config-jurnal-per-modul/Form.vue'),
                        meta: { permission: 'config-jurnal-per-modul.edit' }
                    }
                ]
            },
            {
                path: '/laporan-rekap-pajak',
                children: [
                    {
                        path: '',
                        name: 'laporan-rekap-pajak_list',
                        component: () => import('@/views/pages/laporan-rekap-pajak/List.vue'),
                        meta: { permission: 'laporan-rekap-pajak.view' }
                    }
                ]
            },
            {
                path: '/pajak-potongan',
                children: [
                    {
                        path: '',
                        name: 'pajak-potongan_list',
                        component: () => import('@/views/pages/pajak-potongan/List.vue'),
                        meta: { permission: 'pajak-potongan.view' }
                    },
                    {
                        path: 'add',
                        name: 'pajak-potongan_add',
                        component: () => import('@/views/pages/pajak-potongan/Form.vue'),
                        meta: { permission: 'pajak-potongan.add' }
                    },
                    {
                        path: ':id/edit',
                        name: 'pajak-potongan_edit',
                        component: () => import('@/views/pages/pajak-potongan/Form.vue'),
                        meta: { permission: 'pajak-potongan.edit' }
                    },
                    {
                        path: ':id/detail',
                        name: 'pajak-potongan_detail',
                        component: () => import('@/views/pages/pajak-potongan/Detail.vue'),
                        meta: { permission: 'pajak-potongan.detail' }
                    }
                ]
            },
            {
                path: '/pajak-keluaran',
                children: [
                    {
                        path: '/pajak-keluaran',
                        name: 'pajak-keluaran_list',
                        component: () => import('@/views/pages/pajak-keluaran/List.vue'),
                        meta: { permission: 'pajak-keluaran.view' }
                    },
                    {
                        path: '/pajak-keluaran/add',
                        name: 'pajak-keluaran_add',
                        component: () => import('@/views/pages/pajak-keluaran/Form.vue'),
                        meta: { permission: 'pajak-keluaran.add' }
                    },
                    {
                        path: '/pajak-keluaran/:id/edit',
                        name: 'pajak-keluaran_edit',
                        component: () => import('@/views/pages/pajak-keluaran/Form.vue'),
                        meta: { permission: 'pajak-keluaran.edit' }
                    },
                    {
                        path: '/pajak-keluaran/:id/detail',
                        name: 'pajak-keluaran_detail',
                        component: () => import('@/views/pages/pajak-keluaran/Detail.vue'),
                        meta: { permission: 'pajak-keluaran.detail' }
                    }
                ]
            },

            {
                path: '/jenis-arsip',
                name: 'jenis-arsip_list',
                component: () => import('@/views/pages/jenis-arsip/List.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: '/jenis-arsip/create',
                name: 'jenis-arsip_add',
                component: () => import('@/views/pages/jenis-arsip/Form.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: '/jenis-arsip/:id/edit',
                name: 'jenis-arsip_edit',
                component: () => import('@/views/pages/jenis-arsip/Form.vue'),
                meta: { requiresAuth: true }
            },

            {
                path: '/manajemen-dokumen',
                name: 'manajemen-dokumen_list',
                component: () => import('@/views/pages/manajemen-dokumen/List.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: '/manajemen-dokumen/create',
                name: 'manajemen-dokumen_add',
                component: () => import('@/views/pages/manajemen-dokumen/Form.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: '/manajemen-dokumen/:id/edit',
                name: 'manajemen-dokumen_edit',
                component: () => import('@/views/pages/manajemen-dokumen/Form.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: '/manajemen-dokumen/:id',
                name: 'manajemen-dokumen_detail',
                component: () => import('@/views/pages/manajemen-dokumen/Detail.vue'),
                meta: { requiresAuth: true }
            },

            {
                path: '/neraca-lajur',
                name: 'neraca-lajur',
                component: () => import('@/views/pages/neraca-lajur/List.vue'),
                meta: { requiresAuth: true }
            },

            {
                path: '/laba-rugi',
                children: [
                    {
                        path: '/laba-rugi',
                        name: 'laba-rugi_list',
                        component: () => import('@/views/pages/laba-rugi/List.vue'),
                        meta: { permission: 'laba-rugi.view' }
                    },
                    {
                        path: '/laba-rugi/:id/detail',
                        name: 'laba-rugi_detail',
                        component: () => import('@/views/pages/laba-rugi/Detail.vue'),
                        meta: { permission: 'laba-rugi.detail' }
                    }
                ]
            },

            {
                path: '/cash-flow',
                children: [{
                    path: '/cash-flow',
                    name: 'cash-flow_list',
                    component: () => import('@/views/pages/cash-flow/List.vue'),
                    meta: { permission: 'cash-flow.view' }
                },
                {
                    path: '/cash-flow/:id/detail',
                    name: 'cash-flow_detail',
                    component: () => import('@/views/pages/cash-flow/Detail.vue'),
                    meta: { permission: 'cash-flow.detail'}
                }
            ]
            }
        ],
        meta: { requiresAuth: true }
    },
    {
        path: '/landing',
        name: 'landing',
        component: () => import('@/views/pages/Landing.vue')
    },
    {
        path: '/pages/notfound',
        name: 'notfound',
        component: () => import('@/views/pages/NotFound.vue')
    },

    {
        path: '/login',
        name: 'login',
        component: () => import('@/views/pages/auth/Login.vue'),
        meta: { guest: true }
    },
    {
        path: '/access',
        name: 'accessDenied',
        component: () => import('@/views/pages/auth/Access.vue')
    },
    {
        path: '/:pathMatch(.*)*',
        component: () => import('@/views/pages/NotFound.vue')
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes: routes
});

router.beforeEach(async (to, from, next) => {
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
