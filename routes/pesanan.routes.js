
const express = require('express');
const router = express.Router();

const pesananController = require('../controllers/pesanan.controller');
const { verifikasiToken, cekRole } = require('../middleware/auth.middleware');

// CHECKOUT KHUSUS PEMBELI
router.post(
    '/checkout',
    verifikasiToken,
    cekRole('pembeli'),
    pesananController.checkout
);

// RIWAYAT DAN DETAIL PEMBELI
router.get(
    '/saya',
    verifikasiToken,
    cekRole('pembeli'),
    pesananController.riwayatPesanan
);

router.get(
    '/saya/:id',
    verifikasiToken,
    cekRole('pembeli'),
    pesananController.detailPesanan
);

// PESANAN UNTUK PENJUAL DAN ADMIN
router.get(
    '/',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    pesananController.semuaPesanan
);

router.put(
    '/:id/status',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    pesananController.ubahStatus
);

module.exports = router;
