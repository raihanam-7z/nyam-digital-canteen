
const db = require('../config/database');

// PEMBELI MEMBUAT PEMBAYARAN
exports.buatPembayaran = async (req, res) => {
    const koneksi = await db.getConnection();

    try {
        const { id_pesanan } = req.params;
        const { metode } = req.body;
        const id_pengguna = req.pengguna.id_pengguna;

        if (!metode || !['tunai', 'qris'].includes(metode)) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Metode pembayaran harus tunai atau qris.'
            });
        }

        await koneksi.beginTransaction();

        const [pesanan] = await koneksi.query(
            `SELECT * FROM pesanan
             WHERE id_pesanan = ? AND id_pengguna = ?
             FOR UPDATE`,
            [id_pesanan, id_pengguna]
        );

        if (pesanan.length === 0) {
            await koneksi.rollback();
            return res.status(404).json({
                berhasil: false,
                pesan: 'Pesanan tidak ditemukan.'
            });
        }

        if (pesanan[0].status !== 'menunggu_pembayaran') {
            await koneksi.rollback();
            return res.status(400).json({
                berhasil: false,
                pesan: 'Pesanan tidak dapat dibayar pada status ini.'
            });
        }

        const [pembayaranAda] = await koneksi.query(
            'SELECT id_pembayaran FROM pembayaran WHERE id_pesanan = ?',
            [id_pesanan]
        );

        if (pembayaranAda.length > 0) {
            await koneksi.rollback();
            return res.status(400).json({
                berhasil: false,
                pesan: 'Pembayaran untuk pesanan ini sudah dibuat.'
            });
        }

        const [hasil] = await koneksi.query(
            `INSERT INTO pembayaran
             (id_pesanan, metode, jumlah_bayar, status)
             VALUES (?, ?, ?, 'pending')`,
            [id_pesanan, metode, pesanan[0].total_harga]
        );

        await koneksi.query(
            `UPDATE pesanan
             SET status = 'menunggu_konfirmasi'
             WHERE id_pesanan = ?`,
            [id_pesanan]
        );

        await koneksi.commit();

        res.status(201).json({
            berhasil: true,
            pesan: 'Pembayaran berhasil dibuat dan menunggu konfirmasi.',
            data: {
                id_pembayaran: hasil.insertId,
                id_pesanan,
                metode,
                jumlah_bayar: pesanan[0].total_harga,
                status: 'pending'
            }
        });

    } catch (error) {
        await koneksi.rollback();
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Terjadi kesalahan saat membuat pembayaran.'
        });
    } finally {
        koneksi.release();
    }
};


// RIWAYAT PEMBAYARAN PEMBELI
exports.pembayaranSaya = async (req, res) => {
    try {
        const [pembayaran] = await db.query(
            `SELECT
                pb.id_pembayaran,
                pb.id_pesanan,
                ps.kode_pesanan,
                pb.metode,
                pb.jumlah_bayar,
                pb.status,
                pb.waktu_bayar,
                pb.dibuat_pada
             FROM pembayaran pb
             JOIN pesanan ps
                ON pb.id_pesanan = ps.id_pesanan
             WHERE ps.id_pengguna = ?
             ORDER BY pb.dibuat_pada DESC`,
            [req.pengguna.id_pengguna]
        );

        res.json({
            berhasil: true,
            data: pembayaran
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil riwayat pembayaran.'
        });
    }
};


// SEMUA PEMBAYARAN UNTUK PENJUAL / ADMIN
exports.semuaPembayaran = async (req, res) => {
    try {
        const [pembayaran] = await db.query(
            `SELECT
                pb.*,
                ps.kode_pesanan,
                ps.status AS status_pesanan,
                pg.nama AS nama_pembeli
             FROM pembayaran pb
             JOIN pesanan ps
                ON pb.id_pesanan = ps.id_pesanan
             JOIN pengguna pg
                ON ps.id_pengguna = pg.id_pengguna
             ORDER BY pb.dibuat_pada DESC`
        );

        res.json({
            berhasil: true,
            data: pembayaran
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil data pembayaran.'
        });
    }
};


// KONFIRMASI PEMBAYARAN OLEH PENJUAL / ADMIN
exports.konfirmasiPembayaran = async (req, res) => {
    const koneksi = await db.getConnection();

    try {
        const { id } = req.params;

        await koneksi.beginTransaction();

        const [pembayaran] = await koneksi.query(
            `SELECT * FROM pembayaran
             WHERE id_pembayaran = ?
             FOR UPDATE`,
            [id]
        );

        if (pembayaran.length === 0) {
            await koneksi.rollback();
            return res.status(404).json({
                berhasil: false,
                pesan: 'Data pembayaran tidak ditemukan.'
            });
        }

        if (pembayaran[0].status !== 'pending') {
            await koneksi.rollback();
            return res.status(400).json({
                berhasil: false,
                pesan: 'Pembayaran sudah pernah diproses.'
            });
        }

        await koneksi.query(
            `UPDATE pembayaran
             SET status = 'berhasil',
                 waktu_bayar = CURRENT_TIMESTAMP
             WHERE id_pembayaran = ?`,
            [id]
        );

        await koneksi.query(
            `UPDATE pesanan
             SET status = 'diproses'
             WHERE id_pesanan = ?`,
            [pembayaran[0].id_pesanan]
        );

        await koneksi.commit();

        res.json({
            berhasil: true,
            pesan: 'Pembayaran berhasil dikonfirmasi. Pesanan masuk ke proses.'
        });

    } catch (error) {
        await koneksi.rollback();
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengonfirmasi pembayaran.'
        });
    } finally {
        koneksi.release();
    }
};
