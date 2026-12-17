
const express = require('express');
const router = express.Router();

const produkController = require('../controllers/produk.controller');
const uploadProduk = require('../config/upload');
const multer = require('multer');

const {
    verifikasiToken,
    cekRole
} = require('../middleware/auth.middleware');

// ========================================
// MELIHAT PRODUK (PUBLIK)
// ========================================

router.get('/', produkController.semuaProduk);
router.get('/:id', produkController.detailProduk);


// ========================================
// MENGELOLA PRODUK (PENJUAL DAN ADMIN)
// ========================================

// Menambahkan produk + upload gambar
router.post(
    '/',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    uploadProduk.single('gambar'),
    produkController.tambahProduk
);

// Mengedit produk + upload gambar baru (opsional)
router.put(
    '/:id',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    uploadProduk.single('gambar'),
    produkController.editProduk
);

// Menonaktifkan produk
router.delete(
    '/:id',
    verifikasiToken,
    cekRole('penjual', 'admin'),
    produkController.hapusProduk
);


// ========================================
// PENANGANAN ERROR UPLOAD
// ========================================

router.use((error, req, res, next) => {
    console.error(error);

    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            berhasil: false,
            pesan: 'Terjadi kesalahan upload gambar.'
        });
    }

    if (error) {
        return res.status(400).json({
            berhasil: false,
            pesan: error.message || 'Terjadi kesalahan.'
        });
    }

    next();
});

module.exports = router;
