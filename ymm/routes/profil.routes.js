const express = require('express');
const router = express.Router();
const db = require('../config/database');

const {
    verifikasiToken,
    cekRole
} = require('../middleware/auth.middleware');

router.get('/saya', verifikasiToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id_pengguna, nama, email, role, no_hp
             FROM pengguna
             WHERE id_pengguna = ?`,
            [req.pengguna.id_pengguna]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Pengguna tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Profil berhasil diakses.',
            pengguna: rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil profil pengguna.'
        });
    }
});

router.get('/pembeli', verifikasiToken, cekRole('pembeli'), (req, res) => {
    res.json({ pesan: 'Selamat datang di area Pembeli.' });
});

router.get('/penjual', verifikasiToken, cekRole('penjual'), (req, res) => {
    res.json({ pesan: 'Selamat datang di area Penjual.' });
});

router.get('/admin', verifikasiToken, cekRole('admin'), (req, res) => {
    res.json({ pesan: 'Selamat datang di area Admin.' });
});

module.exports = router;