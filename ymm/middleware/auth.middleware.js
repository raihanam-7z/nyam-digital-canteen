
const jwt = require('jsonwebtoken');

exports.verifikasiToken = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            berhasil: false,
            pesan: 'Silakan login terlebih dahulu.'
        });
    }

    const token = header.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.pengguna = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            berhasil: false,
            pesan: 'Token tidak valid atau sudah kedaluwarsa.'
        });
    }
};

exports.cekRole = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.pengguna.role)) {
            return res.status(403).json({
                berhasil: false,
                pesan: 'Kamu tidak memiliki akses.'
            });
        }

        next();
    };
};
