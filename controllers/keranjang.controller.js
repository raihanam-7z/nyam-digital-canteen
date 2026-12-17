
const db = require('../config/database');

// ========================================
// MELIHAT KERANJANG PEMBELI
// ========================================
exports.lihatKeranjang = async (req, res) => {
    try {
        const id_pengguna = req.pengguna.id_pengguna;

        const [keranjang] = await db.query(
            `SELECT id_keranjang
             FROM keranjang
             WHERE id_pengguna = ?`,
            [id_pengguna]
        );

        if (keranjang.length === 0) {
            return res.json({
                berhasil: true,
                jumlah_item: 0,
                total_harga: 0,
                data: []
            });
        }

        const id_keranjang = keranjang[0].id_keranjang;

        const [produk] = await db.query(
            `SELECT
                dk.id_detail_keranjang,
                dk.id_produk,
                p.nama_produk,
                p.gambar,
                p.harga,
                p.stok,
                p.status,
                dk.jumlah,
                (p.harga * dk.jumlah) AS subtotal
             FROM detail_keranjang dk
             LEFT JOIN produk p
                ON dk.id_produk = p.id_produk
             WHERE dk.id_keranjang = ?
             ORDER BY dk.id_detail_keranjang DESC`,
            [id_keranjang]
        );

        const total_harga = produk.reduce(
            (total, item) => total + Number(item.subtotal || 0),
            0
        );

        res.json({
            berhasil: true,
            jumlah_item: produk.length,
            total_harga,
            data: produk
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengambil data keranjang.'
        });
    }
};


// ========================================
// MENAMBAHKAN PRODUK KE KERANJANG
// ========================================
exports.tambahKeranjang = async (req, res) => {
    const koneksi = await db.getConnection();

    try {
        const id_pengguna = req.pengguna.id_pengguna;
        const id_produk = Number(req.body.id_produk);
        const jumlah = Number(req.body.jumlah);

        if (
            !Number.isInteger(id_produk) ||
            id_produk <= 0 ||
            !Number.isInteger(jumlah) ||
            jumlah <= 0
        ) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'ID produk dan jumlah harus berupa angka yang valid.'
            });
        }

        await koneksi.beginTransaction();

        const [produk] = await koneksi.query(
            `SELECT id_produk, nama_produk, harga, stok, status
             FROM produk
             WHERE id_produk = ?
             FOR UPDATE`,
            [id_produk]
        );

        if (produk.length === 0) {
            await koneksi.rollback();

            return res.status(404).json({
                berhasil: false,
                pesan: 'Produk tidak ditemukan.'
            });
        }

        const dataProduk = produk[0];

        if (dataProduk.status !== 'tersedia') {
            await koneksi.rollback();

            return res.status(400).json({
                berhasil: false,
                pesan: 'Produk sedang tidak tersedia.'
            });
        }

        const [hasilKeranjang] = await koneksi.query(
            `INSERT INTO keranjang (id_pengguna)
             VALUES (?)
             ON DUPLICATE KEY UPDATE
             id_keranjang = LAST_INSERT_ID(id_keranjang)`,
            [id_pengguna]
        );

        const id_keranjang = hasilKeranjang.insertId;

        const [detail] = await koneksi.query(
            `SELECT id_detail_keranjang, jumlah
             FROM detail_keranjang
             WHERE id_keranjang = ? AND id_produk = ?
             FOR UPDATE`,
            [id_keranjang, id_produk]
        );

        const jumlahLama = detail.length > 0
            ? Number(detail[0].jumlah)
            : 0;

        const jumlahBaru = jumlahLama + jumlah;

        if (jumlahBaru > Number(dataProduk.stok)) {
            await koneksi.rollback();

            return res.status(400).json({
                berhasil: false,
                pesan: 'Jumlah produk melebihi stok yang tersedia.'
            });
        }

        if (detail.length > 0) {
            await koneksi.query(
                `UPDATE detail_keranjang
                 SET jumlah = ?
                 WHERE id_detail_keranjang = ?`,
                [jumlahBaru, detail[0].id_detail_keranjang]
            );
        } else {
            await koneksi.query(
                `INSERT INTO detail_keranjang
                 (id_keranjang, id_produk, jumlah)
                 VALUES (?, ?, ?)`,
                [id_keranjang, id_produk, jumlah]
            );
        }

        await koneksi.commit();

        res.status(201).json({
            berhasil: true,
            pesan: 'Produk berhasil ditambahkan ke keranjang.'
        });

    } catch (error) {
        await koneksi.rollback();
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menambahkan produk ke keranjang.'
        });

    } finally {
        koneksi.release();
    }
};


// ========================================
// MENGUBAH JUMLAH PRODUK
// ========================================
exports.ubahJumlah = async (req, res) => {
    const koneksi = await db.getConnection();

    try {
        const id_pengguna = req.pengguna.id_pengguna;
        const id_detail = Number(req.params.id);
        const jumlah = Number(req.body.jumlah);

        if (
            !Number.isInteger(id_detail) ||
            id_detail <= 0 ||
            !Number.isInteger(jumlah) ||
            jumlah <= 0
        ) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'ID detail dan jumlah tidak valid.'
            });
        }

        await koneksi.beginTransaction();

        const [detail] = await koneksi.query(
            `SELECT
                dk.id_detail_keranjang,
                p.stok,
                p.status
             FROM detail_keranjang dk
             JOIN keranjang k
                ON dk.id_keranjang = k.id_keranjang
             JOIN produk p
                ON dk.id_produk = p.id_produk
             WHERE dk.id_detail_keranjang = ?
               AND k.id_pengguna = ?
             FOR UPDATE`,
            [id_detail, id_pengguna]
        );

        if (detail.length === 0) {
            await koneksi.rollback();

            return res.status(404).json({
                berhasil: false,
                pesan: 'Item keranjang tidak ditemukan.'
            });
        }

        if (
            detail[0].status !== 'tersedia' ||
            jumlah > Number(detail[0].stok)
        ) {
            await koneksi.rollback();

            return res.status(400).json({
                berhasil: false,
                pesan: 'Jumlah melebihi stok atau produk tidak tersedia.'
            });
        }

        await koneksi.query(
            `UPDATE detail_keranjang
             SET jumlah = ?
             WHERE id_detail_keranjang = ?`,
            [jumlah, id_detail]
        );

        await koneksi.commit();

        res.json({
            berhasil: true,
            pesan: 'Jumlah produk berhasil diperbarui.'
        });

    } catch (error) {
        await koneksi.rollback();
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengubah jumlah produk.'
        });

    } finally {
        koneksi.release();
    }
};


// ========================================
// MENGHAPUS SATU ITEM KERANJANG
// ========================================
exports.hapusItem = async (req, res) => {
    try {
        const id_pengguna = req.pengguna.id_pengguna;
        const id_detail = Number(req.params.id);

        const [hasil] = await db.query(
            `DELETE dk FROM detail_keranjang dk
             JOIN keranjang k
                ON dk.id_keranjang = k.id_keranjang
             WHERE dk.id_detail_keranjang = ?
               AND k.id_pengguna = ?`,
            [id_detail, id_pengguna]
        );

        if (hasil.affectedRows === 0) {
            return res.status(404).json({
                berhasil: false,
                pesan: 'Item keranjang tidak ditemukan.'
            });
        }

        res.json({
            berhasil: true,
            pesan: 'Produk berhasil dihapus dari keranjang.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal menghapus produk dari keranjang.'
        });
    }
};


// ========================================
// MENGOSONGKAN KERANJANG
// ========================================
exports.kosongkanKeranjang = async (req, res) => {
    try {
        const id_pengguna = req.pengguna.id_pengguna;

        const [keranjang] = await db.query(
            `SELECT id_keranjang
             FROM keranjang
             WHERE id_pengguna = ?`,
            [id_pengguna]
        );

        if (keranjang.length === 0) {
            return res.json({
                berhasil: true,
                pesan: 'Keranjang sudah kosong.'
            });
        }

        await db.query(
            `DELETE FROM detail_keranjang
             WHERE id_keranjang = ?`,
            [keranjang[0].id_keranjang]
        );

        res.json({
            berhasil: true,
            pesan: 'Keranjang berhasil dikosongkan.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            berhasil: false,
            pesan: 'Gagal mengosongkan keranjang.'
        });
    }
};
