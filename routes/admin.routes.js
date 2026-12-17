const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { verifikasiToken, cekRole } = require('../middleware/auth.middleware');

router.use(verifikasiToken, cekRole('admin'));

router.get('/pengguna', adminController.getAllPengguna);
router.post('/pengguna', adminController.tambahPengguna);
router.put('/pengguna/:id', adminController.updatePengguna);
router.put('/pengguna/:id/status', adminController.ubahStatusPengguna);
router.delete('/pengguna/:id', adminController.hapusPengguna);

router.get('/laporan', adminController.getLaporanTidakMembayar);
router.post('/laporan/:id/peringatan', adminController.kirimPeringatan);

module.exports = router;