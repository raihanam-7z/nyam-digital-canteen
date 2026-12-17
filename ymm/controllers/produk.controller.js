const db = require('../config/database');

// ========================================
// MENAMPILKAN SEMUA PRODUK
// ========================================
exports.semuaProduk = async (req, res) => {
    try {
        const tampilkanSemua = req.query.semua === '1';
        const kondisiWhere = tampilkanSemua ? '' : "WHERE p.status != 'nonaktif'";

        const [produk] = await db.query(`
            SELECT
                p.id_produk,
                p.id_kategori,
                p.nama_produk,
                p.deskripsi,
                p.kalori,
                p.waktu_saji,
                p.harga,
                p.stok,
                p.gambar,
                p.status,
                k.nama_kategori
            FROM produk p
            LEFT JOIN kategori k
                ON p.id_kategori = k.id_kategori
            ${kondisiWhere}
            ORDER BY p.id_produk DESC
        `);

        res.json({
            berhasil: true,
            jumlah: produk.length,
            data: produk
        });

    } catch (error) {
        console.error('Semua Produk:', error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil data produk.'
        });
    }
};


// ========================================
// MENAMPILKAN DETAIL PRODUK
// ========================================
exports.detailProduk = async (req, res) => {
    try {
        const { id } = req.params;
        const tampilkanSemua = req.query.semua === '1';
        const kondisiStatus = tampilkanSemua ? '' : "AND p.status != 'nonaktif'";

        const [produk] = await db.query(
            `SELECT
                p.*,
                k.nama_kategori
             FROM produk p
             LEFT JOIN kategori k
                ON p.id_kategori = k.id_kategori
             WHERE p.id_produk = ?
             ${kondisiStatus}`,
            [id]
        );

        if (produk.length === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Produk tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            data: produk[0]
        });

    } catch (error) {
        console.error('Detail Produk:', error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil detail produk.'
        });
    }
};


// ========================================
// MENAMBAHKAN PRODUK
// ========================================
exports.tambahProduk = async (req, res) => {
    try {
        const {
            id_kategori,
            nama_produk,
            deskripsi,
            kalori,
            waktu_saji,
            harga,
            stok,
            status
        } = req.body;

        if (
            !nama_produk ||
            harga === undefined ||
            stok === undefined
        ) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Nama produk, harga, dan stok wajib diisi.'
            });
        }

        const angkaHarga = Number(harga);
        const angkaStok = Number(stok);
        const angkaKalori = kalori !== undefined && kalori !== '' ? Number(kalori) : 450;
        const estimasiWaktu = waktu_saji && String(waktu_saji).trim()
            ? String(waktu_saji).trim()
            : '10-15 Menit';

        if (
            !Number.isFinite(angkaHarga) ||
            !Number.isInteger(angkaStok) ||
            angkaHarga < 0 ||
            angkaStok < 0
        ) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Harga atau stok tidak valid.'
            });
        }

        const statusValid = ['tersedia', 'habis', 'nonaktif'];
        let statusFinal = statusValid.includes(status)
            ? status
            : (angkaStok === 0 ? 'habis' : 'tersedia');

        if (statusFinal !== 'nonaktif' && angkaStok === 0) {
            statusFinal = 'habis';
        }

        const gambar = req.file
            ? `/uploads/produk/${req.file.filename}`
            : null;

        const [hasil] = await db.query(
            `INSERT INTO produk (
                id_kategori,
                nama_produk,
                deskripsi,
                kalori,
                waktu_saji,
                harga,
                stok,
                gambar,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id_kategori || null,
                nama_produk.trim(),
                deskripsi || null,
                Number.isFinite(angkaKalori) && angkaKalori >= 0 ? Math.round(angkaKalori) : 450,
                estimasiWaktu,
                angkaHarga,
                angkaStok,
                gambar,
                statusFinal
            ]
        );

        res.status(201).json({
            berhasil: true,
            pesan: 'Produk berhasil ditambahkan.',
            id_produk: hasil.insertId,
            gambar
        });

    } catch (error) {
        console.error('Tambah Produk:', error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menambahkan produk.'
        });
    }
};


// ========================================
// MENGEDIT PRODUK
// ========================================
exports.editProduk = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            id_kategori,
            nama_produk,
            deskripsi,
            kalori,
            waktu_saji,
            harga,
            stok,
            status
        } = req.body;

        const statusValid = [
            'tersedia',
            'habis',
            'nonaktif'
        ];

        if (
            !nama_produk ||
            harga === undefined ||
            stok === undefined ||
            !statusValid.includes(status)
        ) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Data produk tidak lengkap atau tidak valid.'
            });
        }

        const angkaHarga = Number(harga);
        const angkaStok = Number(stok);

        if (
            !Number.isFinite(angkaHarga) ||
            !Number.isInteger(angkaStok) ||
            angkaHarga < 0 ||
            angkaStok < 0
        ) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Harga atau stok tidak valid.'
            });
        }

        const [produkLama] = await db.query(
            `SELECT gambar, kalori, waktu_saji
             FROM produk
             WHERE id_produk = ?`,
            [id]
        );

        if (produkLama.length === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Produk tidak ditemukan.'
            });
        }

        const angkaKalori = kalori !== undefined && kalori !== ''
            ? Number(kalori)
            : (produkLama[0].kalori ?? 450);

        const estimasiWaktu = waktu_saji && String(waktu_saji).trim()
            ? String(waktu_saji).trim()
            : (produkLama[0].waktu_saji || '10-15 Menit');

        let statusFinal = status;
        if (statusFinal !== 'nonaktif') {
            statusFinal = angkaStok === 0 ? 'habis' : 'tersedia';
        }

        const gambar = req.file
            ? `/uploads/produk/${req.file.filename}`
            : produkLama[0].gambar;

        await db.query(
            `UPDATE produk SET
                id_kategori = ?,
                nama_produk = ?,
                deskripsi = ?,
                kalori = ?,
                waktu_saji = ?,
                harga = ?,
                stok = ?,
                gambar = ?,
                status = ?
             WHERE id_produk = ?`,
            [
                id_kategori || null,
                nama_produk.trim(),
                deskripsi || null,
                Number.isFinite(angkaKalori) && angkaKalori >= 0 ? Math.round(angkaKalori) : 450,
                estimasiWaktu,
                angkaHarga,
                angkaStok,
                gambar,
                statusFinal,
                id
            ]
        );

        res.json({
            berhasil: true,
            pesan: 'Produk berhasil diperbarui.',
            gambar
        });

    } catch (error) {
        console.error('Edit Produk:', error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal memperbarui produk.'
        });
    }
};


// ========================================
// MENGHAPUS PRODUK (NONAKTIFKAN)
// ========================================
exports.hapusProduk = async (req, res) => {
    try {
        const { id } = req.params;

        const [hasil] = await db.query(
            `UPDATE produk
             SET status = 'nonaktif'
             WHERE id_produk = ?
             AND status != 'nonaktif'`,
            [id]
        );

        if (hasil.affectedRows === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Produk tidak ditemukan atau sudah dinonaktifkan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Produk berhasil dinonaktifkan.'
        });

    } catch (error) {
        console.error('Hapus Produk:', error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menonaktifkan produk.'
        });
    }
};