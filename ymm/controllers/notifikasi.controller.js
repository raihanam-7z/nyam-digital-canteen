
const db = require('../config/database');

// MELIHAT SEMUA NOTIFIKASI PENGGUNA
exports.semuaNotifikasi = async (req, res) => {
    try {
        const id_pengguna = req.pengguna.id_pengguna;

        const [notifikasi] = await db.query(
            `SELECT *
             FROM notifikasi
             WHERE id_pengguna = ?
             ORDER BY dibuat_pada DESC`,
            [id_pengguna]
        );

        const [jumlah] = await db.query(
            `SELECT COUNT(*) AS belum_dibaca
             FROM notifikasi
             WHERE id_pengguna = ?
             AND sudah_dibaca = 0`,
            [id_pengguna]
        );

        res.json({
            berhasil: true,
            jumlah_belum_dibaca: jumlah[0].belum_dibaca,
            data: notifikasi
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil notifikasi.'
        });
    }
};


// MENANDAI SATU NOTIFIKASI SEBAGAI DIBACA
exports.tandaiDibaca = async (req, res) => {
    try {
        const { id } = req.params;
        const id_pengguna = req.pengguna.id_pengguna;

        const [hasil] = await db.query(
            `UPDATE notifikasi
             SET sudah_dibaca = 1
             WHERE id_notifikasi = ?
             AND id_pengguna = ?`,
            [id, id_pengguna]
        );

        if (hasil.affectedRows === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Notifikasi tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Notifikasi berhasil ditandai sebagai dibaca.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal memperbarui notifikasi.'
        });
    }
};


// MENANDAI SEMUA NOTIFIKASI SEBAGAI DIBACA
exports.tandaiSemuaDibaca = async (req, res) => {
    try {
        await db.query(
            `UPDATE notifikasi
             SET sudah_dibaca = 1
             WHERE id_pengguna = ?`,
            [req.pengguna.id_pengguna]
        );

        res.json({
            berhasil: true,
            pesan: 'Semua notifikasi berhasil ditandai sebagai dibaca.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal memperbarui notifikasi.'
        });
    }
};


// MENGHAPUS NOTIFIKASI
exports.hapusNotifikasi = async (req, res) => {
    try {
        const { id } = req.params;

        const [hasil] = await db.query(
            `DELETE FROM notifikasi
             WHERE id_notifikasi = ?
             AND id_pengguna = ?`,
            [id, req.pengguna.id_pengguna]
        );

        if (hasil.affectedRows === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Notifikasi tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Notifikasi berhasil dihapus.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menghapus notifikasi.'
        });
    }
};


// FUNGSI UNTUK MEMBUAT NOTIFIKASI DARI CONTROLLER LAIN
exports.buatNotifikasi = async (id_pengguna, judul, pesan) => {
    try {
        await db.query(
            `INSERT INTO notifikasi
             (id_pengguna, judul, pesan, sudah_dibaca)
             VALUES (?, ?, ?, 0)`,
            [id_pengguna, judul, pesan]
        );
    } catch (error) {
        console.error('Gagal membuat notifikasi:', error);
    }
};
