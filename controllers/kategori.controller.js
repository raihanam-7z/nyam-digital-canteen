const db = require('../config/database');

// MENAMPILKAN SEMUA KATEGORI
exports.semuaKategori = async (req, res) => {
    try {
        const [kategori] = await db.query(`
            SELECT
                k.id_kategori,
                k.nama_kategori,
                k.deskripsi,
                COUNT(p.id_produk) AS jumlah_produk
            FROM kategori k
            LEFT JOIN produk p
                ON k.id_kategori = p.id_kategori
                AND p.status != 'nonaktif'
            GROUP BY k.id_kategori, k.nama_kategori, k.deskripsi
            ORDER BY k.id_kategori ASC
        `);

        res.json({
            berhasil: true,
            jumlah: kategori.length,
            data: kategori
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil data kategori.'
        });
    }
};


// MENAMPILKAN DETAIL KATEGORI
exports.detailKategori = async (req, res) => {
    try {
        const { id } = req.params;

        const [kategori] = await db.query(
            'SELECT * FROM kategori WHERE id_kategori = ?',
            [id]
        );

        if (kategori.length === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            data: kategori[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil detail kategori.'
        });
    }
};


// MENAMBAHKAN KATEGORI
exports.tambahKategori = async (req, res) => {
    try {
        const { nama_kategori, deskripsi } = req.body;

        if (!nama_kategori || !nama_kategori.trim()) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Nama kategori wajib diisi.'
            });
        }

        const [hasil] = await db.query(
            `INSERT INTO kategori (nama_kategori, deskripsi)
             VALUES (?, ?)`,
            [
                nama_kategori.trim(),
                deskripsi || null
            ]
        );

        res.status(201).json({
            berhasil: true,
            pesan: 'Kategori berhasil ditambahkan.',
            id_kategori: hasil.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menambahkan kategori.'
        });
    }
};


// MENGEDIT KATEGORI
exports.editKategori = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama_kategori, deskripsi } = req.body;

        if (!nama_kategori || !nama_kategori.trim()) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Nama kategori wajib diisi.'
            });
        }

        const [hasil] = await db.query(
            `UPDATE kategori
             SET nama_kategori = ?, deskripsi = ?
             WHERE id_kategori = ?`,
            [
                nama_kategori.trim(),
                deskripsi || null,
                id
            ]
        );

        if (hasil.affectedRows === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Kategori berhasil diperbarui.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal memperbarui kategori.'
        });
    }
};


// MENGHAPUS KATEGORI
exports.hapusKategori = async (req, res) => {
    try {
        const { id } = req.params;

        const [cekProduk] = await db.query(
            `SELECT COUNT(*) AS total
             FROM produk
             WHERE id_kategori = ? AND status != 'nonaktif'`,
            [id]
        );

        if (cekProduk[0].total > 0) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Kategori yang masih punya produk tidak bisa dihapus. Pindahkan produknya dulu.'
            });
        }

        const [hasil] = await db.query(
            `DELETE FROM kategori
             WHERE id_kategori = ?`,
            [id]
        );

        if (hasil.affectedRows === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Kategori berhasil dihapus.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menghapus kategori. Pastikan kategori tidak sedang digunakan produk.'
        });
    }
};