
const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER PEMBELI
exports.register = async (req, res) => {
    try {
        const { nama, email, kata_sandi, no_hp } = req.body;

        if (!nama || !email || !kata_sandi) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Nama, email, dan kata sandi wajib diisi.'
            });
        }

        if (kata_sandi.length < 8) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Kata sandi minimal 8 karakter.'
            });
        }

        const [pengguna] = await db.query(
            'SELECT id_pengguna FROM pengguna WHERE email = ?',
            [email]
        );

        if (pengguna.length > 0) {
            return res.status(409).json({
                berhasil: false,
                pesan: 'Email sudah terdaftar.'
            });
        }

        const hashPassword = await bcrypt.hash(kata_sandi, 10);

        const [hasil] = await db.query(
            `INSERT INTO pengguna
            (nama, email, kata_sandi, no_hp, role)
            VALUES (?, ?, ?, ?, 'pembeli')`,
            [nama, email, hashPassword, no_hp || null]
        );

        res.status(201).json({
            berhasil: true,
            pesan: 'Pendaftaran berhasil!',
            id_pengguna: hasil.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            berhasil: false,
            pesan: 'Terjadi kesalahan pada server.'
        });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { email, kata_sandi } = req.body;

        if (!email || !kata_sandi) {
            return res.status(400).json({
                berhasil: false,
                pesan: 'Email dan kata sandi wajib diisi.'
            });
        }

        const [hasil] = await db.query(
            'SELECT * FROM pengguna WHERE email = ?',
            [email]
        );

        if (hasil.length === 0) {
            return res.status(401).json({
                berhasil: false,
                pesan: 'Email atau kata sandi salah.'
            });
        }

        const pengguna = hasil[0];

        const cocok = await bcrypt.compare(
            kata_sandi,
            pengguna.kata_sandi
        );

        if (!cocok) {
            return res.status(401).json({
                berhasil: false,
                pesan: 'Email atau kata sandi salah.'
            });
        }

        const token = jwt.sign(
            {
                id_pengguna: pengguna.id_pengguna,
                role: pengguna.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            berhasil: true,
            pesan: 'Login berhasil!',
            token,
            pengguna: {
                id_pengguna: pengguna.id_pengguna,
                nama: pengguna.nama,
                email: pengguna.email,
                role: pengguna.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            berhasil: false,
            pesan: 'Terjadi kesalahan pada server.'
        });
    }
};
