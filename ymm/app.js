
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const produkRoutes = require('./routes/produk.routes');
const keranjangRoutes = require('./routes/keranjang.routes');
const notifikasiRoutes = require('./routes/notifikasi.routes');
const kategoriRoutes = require('./routes/kategori.routes');
const profilRoutes = require('./routes/profil.routes');
const db = require('./config/database');
const pesananRoutes = require('./routes/pesanan.routes');
const pembayaranRoutes = require('./routes/pembayaran.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ======================================
// API ROUTES
// ======================================

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pembayaran', pembayaranRoutes);
app.use('/api/produk', produkRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/notifikasi', notifikasiRoutes);
app.use('/api/keranjang', keranjangRoutes);
app.use('/api/pesanan', pesananRoutes);
app.use('/api/profil', profilRoutes);

// ======================================
// FOLDER PUBLIK
// ======================================

app.use(express.static('public'));

// ======================================
// HALAMAN UTAMA
// ======================================

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// ======================================
// TES KONEKSI DATABASE
// ======================================

app.get('/api/tes-database', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT COUNT(*) AS jumlah FROM pengguna'
        );

        res.json({
            berhasil: true,
            pesan: 'Koneksi database NYAM berhasil!',
            jumlah_pengguna: rows[0].jumlah
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Koneksi database gagal.'
        });
    }
});

// ======================================
// JALANKAN SERVER
// ======================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`NYAM! berjalan di http://localhost:${PORT}`);
});
