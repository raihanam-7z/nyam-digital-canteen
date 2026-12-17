
const express = require('express');
const router = express.Router();

const notifikasiController = require('../controllers/notifikasi.controller');
const { verifikasiToken } = require('../middleware/auth.middleware');

router.use(verifikasiToken);

// MELIHAT NOTIFIKASI
router.get('/', notifikasiController.semuaNotifikasi);

// MENANDAI SATU NOTIFIKASI DIBACA
router.put('/:id/baca', notifikasiController.tandaiDibaca);

// MENANDAI SEMUA NOTIFIKASI DIBACA
router.put('/baca-semua', notifikasiController.tandaiSemuaDibaca);

// MENGHAPUS NOTIFIKASI
router.delete('/:id', notifikasiController.hapusNotifikasi);

module.exports = router;
