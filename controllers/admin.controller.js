const db = require('../config/database');
const bcrypt = require('bcryptjs');

// GET /api/admin/pengguna
exports.getAllPengguna = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id_pengguna, nama, email, role, no_hp, status, dibuat_pada FROM pengguna ORDER BY id_pengguna DESC'
    );
    res.json({ berhasil: true, data: rows });
  } catch (err) {
    try {
      const [rows] = await db.query(
        'SELECT id_pengguna, nama, email, role, dibuat_pada FROM pengguna ORDER BY id_pengguna DESC'
      );
      res.json({ berhasil: true, data: rows });
    } catch (e) {
      res.status(500).json({ berhasil: false, pesan: e.message });
    }
  }
};

// POST /api/admin/pengguna
exports.tambahPengguna = async (req, res) => {
  const { nama, email, password, role, no_hp } = req.body;
  if (!nama || !email || !password) {
    return res.status(400).json({ berhasil: false, pesan: 'Nama, email, dan password wajib diisi.' });
  }
  try {
    const [cek] = await db.query('SELECT id_pengguna FROM pengguna WHERE email = ?', [email]);
    if (cek.length > 0) {
      return res.status(400).json({ berhasil: false, pesan: 'Email sudah terdaftar.' });
    }
    const hash = await bcrypt.hash(password, 10);
    try {
      await db.query(
        'INSERT INTO pengguna (nama, email, password, role, no_hp, status) VALUES (?, ?, ?, ?, ?, ?)',
        [nama, email, hash, role || 'pembeli', no_hp || null, 'aktif']
      );
    } catch {
      await db.query(
        'INSERT INTO pengguna (nama, email, password, role) VALUES (?, ?, ?, ?)',
        [nama, email, hash, role || 'pembeli']
      );
    }
    res.json({ berhasil: true, pesan: 'Akun berhasil ditambahkan.' });
  } catch (err) {
    res.status(500).json({ berhasil: false, pesan: err.message });
  }
};

// PUT /api/admin/pengguna/:id
exports.updatePengguna = async (req, res) => {
  const { id } = req.params;
  const { nama, email, role, password } = req.body;
  try {
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      if (nama && email && role) {
        await db.query(
          'UPDATE pengguna SET nama = ?, email = ?, role = ?, password = ? WHERE id_pengguna = ?',
          [nama, email, role, hash, id]
        );
      } else {
        await db.query('UPDATE pengguna SET password = ? WHERE id_pengguna = ?', [hash, id]);
      }
    } else {
      await db.query(
        'UPDATE pengguna SET nama = ?, email = ?, role = ? WHERE id_pengguna = ?',
        [nama, email, role, id]
      );
    }
    res.json({ berhasil: true, pesan: 'Data pengguna diperbarui.' });
  } catch (err) {
    res.status(500).json({ berhasil: false, pesan: err.message });
  }
};

// PUT /api/admin/pengguna/:id/status
exports.ubahStatusPengguna = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.query('UPDATE pengguna SET status = ? WHERE id_pengguna = ?', [status, id]);
    res.json({ berhasil: true, pesan: `Status diubah menjadi ${status}` });
  } catch (err) {
    res.status(500).json({ berhasil: false, pesan: err.message });
  }
};

// DELETE /api/admin/pengguna/:id
exports.hapusPengguna = async (req, res) => {
  try {
    await db.query('DELETE FROM pengguna WHERE id_pengguna = ?', [req.params.id]);
    res.json({ berhasil: true, pesan: 'Akun berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ berhasil: false, pesan: err.message });
  }
};

// GET /api/admin/laporan
exports.getLaporanTidakMembayar = async (req, res) => {
  const periode = req.query.periode || 'minggu';
  let filterTanggal = 'INTERVAL 7 DAY';
  if (periode === 'hari') filterTanggal = 'INTERVAL 1 DAY';
  if (periode === 'bulan') filterTanggal = 'INTERVAL 30 DAY';

  try {
    const [rows] = await db.query(`
      SELECT 
        u.id_pengguna,
        u.nama,
        u.email,
        COUNT(p.id_pesanan) AS jumlah_kejadian,
        SUM(p.total_harga) AS total_nilai,
        GROUP_CONCAT(CONCAT('#', p.kode_pesanan) SEPARATOR ' · ') AS daftar_kode
      FROM pesanan p
      JOIN pengguna u ON p.id_pengguna = u.id_pengguna
      WHERE p.status = 'dibatalkan'
        AND p.tanggal_pesanan >= DATE_SUB(NOW(), ${filterTanggal})
      GROUP BY u.id_pengguna, u.nama, u.email
      ORDER BY jumlah_kejadian DESC
    `);

    let totalNonaktif = 0;
    try {
      const [nonaktifRows] = await db.query(
        "SELECT COUNT(*) AS total FROM pengguna WHERE status = 'nonaktif'"
      );
      totalNonaktif = nonaktifRows[0]?.total || 0;
    } catch {
      totalNonaktif = 0;
    }

    const kpi = {
      pesanan_tidak_dibayar: rows.reduce((s, r) => s + Number(r.jumlah_kejadian || 0), 0),
      akun_terkait: rows.length,
      nilai_tidak_terbayar: rows.reduce((s, r) => s + Number(r.total_nilai || 0), 0),
      akun_dinonaktifkan: totalNonaktif
    };

    res.json({ berhasil: true, kpi, data: rows });
  } catch (err) {
    res.status(500).json({ berhasil: false, pesan: err.message });
  }
};

// POST /api/admin/laporan/:id/peringatan
exports.kirimPeringatan = async (req, res) => {
  try {
    await db.query(
      'INSERT INTO notifikasi (id_pengguna, judul, pesan) VALUES (?, ?, ?)',
      [
        req.params.id,
        'Peringatan Pesanan Tidak Dibayar',
        'Harap segera selesaikan atau ambil pesananmu di kantin. Setelah 3 kejadian, akun dapat dinonaktifkan.'
      ]
    );
    res.json({ berhasil: true, pesan: 'Peringatan terkirim.' });
  } catch (err) {
    res.status(500).json({ berhasil: false, pesan: err.message });
  }
};