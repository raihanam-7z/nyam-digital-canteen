
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');

const folderProduk = path.join(
    __dirname,
    '../public/uploads/produk'
);

// Pastikan folder upload tersedia
fs.mkdirSync(folderProduk, { recursive: true });

const penyimpanan = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, folderProduk);
    },

    filename: (req, file, cb) => {
        const ekstensi = {
            'image/jpeg': '.jpg',
            'image/png': '.png',
            'image/webp': '.webp'
        }[file.mimetype];

        cb(null, `${randomUUID()}${ekstensi}`);
    }
});

const uploadProduk = multer({
    storage: penyimpanan,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const tipeDiizinkan = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!tipeDiizinkan.includes(file.mimetype)) {
            return cb(
                new Error('Format foto harus JPG, PNG, atau WEBP.')
            );
        }

        cb(null, true);
    }
});

module.exports = uploadProduk;
