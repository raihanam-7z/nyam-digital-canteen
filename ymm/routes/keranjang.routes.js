
const express = require('express');
const router = express.Router();

const keranjangController = require('../controllers/keranjang.controller');
const { verifikasiToken, cekRole } = require('../middleware/auth.middleware');

// SEMUA ROUTE KHUSUS PEMBELI
router.use(verifikasiToken, cekRole('pembeli'));

// MELIHAT KERANJANG
router.get('/', keranjangController.lihatKeranjang);

// MENAMBAHKAN PRODUK
router.post('/', keranjangController.tambahKeranjang);

// MENGUBAH JUMLAH PRODUK
router.put('/:id', keranjangController.ubahJumlah);

// MENGHAPUS SATU ITEM
router.delete('/:id', keranjangController.hapusItem);

// MENGOSONGKAN KERANJANG
router.delete('/', keranjangController.kosongkanKeranjang);

module.exports = router;
