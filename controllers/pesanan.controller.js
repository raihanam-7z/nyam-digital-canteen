const db = require('../config/database');
const { buatNotifikasi } = require('./notifikasi.controller');

// ========================================
// CHECKOUT / MEMBUAT PESANAN
// ========================================
exports.checkout = async (req, res) => {
    const koneksi = await db.getConnection();

    try {
        const id_pengguna = req.pengguna.id_pengguna;
        const { catatan } = req.body;

        await koneksi.beginTransaction();

        const [keranjang] = await koneksi.query(
            `SELECT id_keranjang
             FROM keranjang
             WHERE id_pengguna = ?
             FOR UPDATE`,
            [id_pengguna]
        );

        if (keranjang.length === 0) {
            await koneksi.rollback();
            return res.status(400).json({
                berhasil: false,
                pesan: 'Keranjang masih kosong.'
            });
        }

        const id_keranjang = keranjang[0].id_keranjang;

        const [items] = await koneksi.query(
            `SELECT
                dk.id_produk,
                dk.jumlah,
                p.nama_produk,
                p.harga,
                p.stok,
                p.status
             FROM detail_keranjang dk
             JOIN produk p ON dk.id_produk = p.id_produk
             WHERE dk.id_keranjang = ?
             FOR UPDATE`,
            [id_keranjang]
        );

        if (items.length === 0) {
            await koneksi.rollback();
            return res.status(400).json({
                berhasil: false,
                pesan: 'Keranjang masih kosong.'
            });
        }

        let total_harga = 0;

        for (const item of items) {
            if (
                item.status !== 'tersedia' ||
                Number(item.jumlah) > Number(item.stok)
            ) {
                await koneksi.rollback();

                return res.status(400).json({
                    berhasil: false,
                    pesan: `Stok ${item.nama_produk} tidak mencukupi.`
                });
            }

            total_harga += Number(item.harga) * Number(item.jumlah);
        }

        const kode_pesanan = 'NYAM-' + Date.now();

        const [hasilPesanan] = await koneksi.query(
            `INSERT INTO pesanan
            (kode_pesanan, id_pengguna, total_harga, status, catatan)
            VALUES (?, ?, ?, 'menunggu_pembayaran', ?)`,
            [
                kode_pesanan,
                id_pengguna,
                total_harga,
                catatan || null
            ]
        );

        const id_pesanan = hasilPesanan.insertId;

        for (const item of items) {
            const subtotal = Number(item.harga) * Number(item.jumlah);

            await koneksi.query(
                `INSERT INTO detail_pesanan
                (id_pesanan, id_produk, nama_produk, harga, jumlah, subtotal)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    id_pesanan,
                    item.id_produk,
                    item.nama_produk,
                    item.harga,
                    item.jumlah,
                    subtotal
                ]
            );
        }

        await koneksi.query(
            `DELETE FROM detail_keranjang
             WHERE id_keranjang = ?`,
            [id_keranjang]
        );

        await koneksi.commit();

        res.status(201).json({
            berhasil: true,
            pesan: 'Pesanan berhasil dibuat.',
            data: {
                id_pesanan,
                kode_pesanan,
                total_harga,
                status: 'menunggu_pembayaran'
            }
        });

    } catch (error) {
        await koneksi.rollback();
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal membuat pesanan.'
        });

    } finally {
        koneksi.release();
    }
};


// ========================================
// RIWAYAT PESANAN PEMBELI
// ========================================
exports.riwayatPesanan = async (req, res) => {
    try {
        const id_pengguna = req.pengguna.id_pengguna;

        const [pesanan] = await db.query(
            `SELECT *
             FROM pesanan
             WHERE id_pengguna = ?
             ORDER BY tanggal_pesanan DESC`,
            [id_pengguna]
        );

        res.json({
            berhasil: true,
            jumlah: pesanan.length,
            data: pesanan
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil riwayat pesanan.'
        });
    }
};


// ========================================
// DETAIL PESANAN PEMBELI
// ========================================
exports.detailPesanan = async (req, res) => {
    try {
        const id_pengguna = req.pengguna.id_pengguna;
        const { id } = req.params;

        const [pesanan] = await db.query(
            `SELECT *
             FROM pesanan
             WHERE id_pesanan = ?
             AND id_pengguna = ?`,
            [id, id_pengguna]
        );

        if (pesanan.length === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Pesanan tidak ditemukan.'
            });
        }

        const [detail] = await db.query(
            `SELECT *
             FROM detail_pesanan
             WHERE id_pesanan = ?`,
            [id]
        );

        res.json({
            berhasil: true,
            pesanan: pesanan[0],
            detail: detail
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil detail pesanan.'
        });
    }
};


// ========================================
// MELIHAT SEMUA PESANAN (PENJUAL / ADMIN)
// ========================================
exports.semuaPesanan = async (req, res) => {
    try {
        const [pesanan] = await db.query(
            `SELECT
                p.*,
                u.nama AS nama_pembeli,
                u.role AS role_pembeli,
                pb.id_pembayaran,
                pb.metode AS metode_pembayaran,
                pb.status AS status_pembayaran
             FROM pesanan p
             JOIN pengguna u
                ON p.id_pengguna = u.id_pengguna
             LEFT JOIN pembayaran pb
                ON p.id_pesanan = pb.id_pesanan
             ORDER BY p.tanggal_pesanan DESC`
        );

        if (pesanan.length === 0) {
            return res.json({
                berhasil: true,
                jumlah: 0,
                data: []
            });
        }

        const daftarId = pesanan.map((item) => item.id_pesanan);
        const [semuaDetail] = await db.query(
            `SELECT *
             FROM detail_pesanan
             WHERE id_pesanan IN (?)`,
            [daftarId]
        );

        const petaDetail = {};
        for (const d of semuaDetail) {
            if (!petaDetail[d.id_pesanan]) {
                petaDetail[d.id_pesanan] = [];
            }
            petaDetail[d.id_pesanan].push(d);
        }

        const hasilLengkap = pesanan.map((item) => ({
            ...item,
            items: petaDetail[item.id_pesanan] || []
        }));

        res.json({
            berhasil: true,
            jumlah: hasilLengkap.length,
            data: hasilLengkap
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil semua pesanan.'
        });
    }
};


// ========================================
// MEMPERBARUI STATUS PESANAN
// ========================================
exports.ubahStatus = async (req, res) => {
    const koneksi = await db.getConnection();

    try {
        const { id } = req.params;
        const { status, catatan_laporan } = req.body;

        const statusValid = [
            'menunggu_pembayaran',
            'menunggu_konfirmasi',
            'diproses',
            'siap_diambil',
            'selesai',
            'dibatalkan'
        ];

        if (!statusValid.includes(status)) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Status pesanan tidak valid.'
            });
        }

        await koneksi.beginTransaction();

        const [pesananLama] = await koneksi.query(
            `SELECT p.*, u.nama AS nama_pembeli
             FROM pesanan p
             JOIN pengguna u ON p.id_pengguna = u.id_pengguna
             WHERE p.id_pesanan = ?
             FOR UPDATE`,
            [id]
        );

        if (pesananLama.length === 0) {
            await koneksi.rollback();
            return res.status(404).json({
                berhasil: false,
                pesan: 'Pesanan tidak ditemukan.'
            });
        }

        const dataPesanan = pesananLama[0];

        // Kurangi stok saat pesanan mulai diproses (jika sebelumnya belum diproses)
        if (
            status === 'diproses' &&
            ['menunggu_pembayaran', 'menunggu_konfirmasi'].includes(dataPesanan.status)
        ) {
            const [items] = await koneksi.query(
                `SELECT id_produk, jumlah FROM detail_pesanan WHERE id_pesanan = ?`,
                [id]
            );

            for (const item of items) {
                await koneksi.query(
                    `UPDATE produk
                     SET stok = GREATEST(0, stok - ?),
                         status = CASE
                             WHEN status = 'nonaktif' THEN 'nonaktif'
                             WHEN GREATEST(0, stok - ?) = 0 THEN 'habis'
                             ELSE 'tersedia'
                         END
                     WHERE id_produk = ?`,
                    [item.jumlah, item.jumlah, item.id_produk]
                );
            }
        }

        // Jika selesai & ada pembayaran pending (misal tunai di tempat), tandai berhasil
        if (status === 'selesai') {
            await koneksi.query(
                `UPDATE pembayaran
                 SET status = 'berhasil', waktu_bayar = CURRENT_TIMESTAMP
                 WHERE id_pesanan = ? AND status = 'pending'`,
                [id]
            );
        }

        const catatanBaru = catatan_laporan
            ? catatan_laporan
            : dataPesanan.catatan;

        await koneksi.query(
            `UPDATE pesanan
             SET status = ?, catatan = ?
             WHERE id_pesanan = ?`,
            [status, catatanBaru, id]
        );

        await koneksi.commit();

        // Kirim notifikasi ke pembeli & admin jika dilaporkan belum bayar
        const labelNotif = {
            diproses: `Pesanan ${dataPesanan.kode_pesanan} sedang disiapkan oleh kantin.`,
            siap_diambil: `Pesanan ${dataPesanan.kode_pesanan} sudah siap diambil di kantin!`,
            selesai: `Pesanan ${dataPesanan.kode_pesanan} telah selesai. Terima kasih!`,
            dibatalkan: catatan_laporan
                ? `Pesanan ${dataPesanan.kode_pesanan} dilaporkan belum dibayar: ${catatan_laporan}`
                : `Pesanan ${dataPesanan.kode_pesanan} dibatalkan oleh kantin.`
        };

        if (labelNotif[status]) {
            await buatNotifikasi(
                dataPesanan.id_pengguna,
                `Update Pesanan ${dataPesanan.kode_pesanan}`,
                labelNotif[status]
            );
        }

        if (status === 'dibatalkan' && catatan_laporan) {
            const [daftarAdmin] = await db.query(
                `SELECT id_pengguna FROM pengguna WHERE role = 'admin'`
            );
            for (const admin of daftarAdmin) {
                await buatNotifikasi(
                    admin.id_pengguna,
                    `Laporan Belum Bayar (${dataPesanan.kode_pesanan})`,
                    `Pelanggan ${dataPesanan.nama_pembeli} dilaporkan belum membayar pesanan ${dataPesanan.kode_pesanan}. Detail: ${catatan_laporan}`
                );
            }
        }

        res.json({
            berhasil: true,
            pesan: 'Status pesanan berhasil diperbarui.'
        });

    } catch (error) {
        await koneksi.rollback();
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal memperbarui status pesanan.'
        });
    } finally {
        koneksi.release();
    }
};