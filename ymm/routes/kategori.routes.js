
const express = require('express');
const router = express.Router();

const kategoriController = require('../controllers/kategori.controller');
const { verifikasiToken, cekRole } = require('../middleware/auth.middleware');

// PUBLIK: MELIHAT KATEGORI
router.get('/', kategoriController.semuaKategori);
router.get('/:id', kategoriController.detailKategori);

// KHUSUS PENJUAL DAN ADMIN
router.post(
    '/',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    kategoriController.tambahKategori
);

router.put(
    '/:id',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    kategoriController.editKategori
);

router.delete(
    '/:id',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    kategoriController.hapusKategori
);

module.exports = router;
