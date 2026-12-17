
const express = require('express');
const router = express.Router();

const pembayaranController = require('../controllers/pembayaran.controller');
const { verifikasiToken, cekRole } = require('../middleware/auth.middleware');

// PEMBELI
router.post(
    '/:id_pesanan',
    verifikasiToken,
    cekRole('pembeli'),
    pembayaranController.buatPembayaran
);

router.get(
    '/saya',
    verifikasiToken,
    cekRole('pembeli'),
    pembayaranController.pembayaranSaya
);

// PENJUAL DAN ADMIN
router.get(
    '/',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    pembayaranController.semuaPembayaran
);

router.put(
    '/:id/konfirmasi',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    pembayaranController.konfirmasiPembayaran
);

module.exports = router;
