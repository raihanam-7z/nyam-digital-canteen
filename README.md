# 🍜 NYAM! — Digital School Canteen

**NYAM!** adalah aplikasi kantin digital berbasis website yang dirancang untuk mempermudah proses pemesanan makanan dan minuman di lingkungan sekolah.

Melalui NYAM!, siswa dapat melihat menu makanan, memilih produk, dan melakukan pemesanan secara online. Penjual dapat mengelola produk serta pesanan melalui dashboard khusus penjual.

Project ini dikembangkan sebagai project pembelajaran dan penerapan kompetensi di bidang Pengembangan Perangkat Lunak dan Gim (PPLG).

---

## 📌 Tentang Project

| Informasi         | Keterangan                         |
| ----------------- | ---------------------------------- |
| Nama aplikasi     | NYAM!                              |
| Jenis aplikasi    | Digital School Canteen             |
| Platform          | Website                            |
| Target pengguna   | Siswa, penjual, administrator      |
| Lokasi penggunaan | Kantin sekolah                     |
| Database          | MySQL                              |
| Backend           | Node.js + Express.js               |
| Frontend          | HTML, CSS, JavaScript, Bootstrap 5 |
| Status            | Dalam pengembangan                 |

### 🎯 Tujuan

1. Mempermudah siswa dalam memesan makanan dan minuman.
2. Memudahkan penjual dalam mengelola menu kantin.
3. Membantu pengelolaan pesanan secara digital.
4. Mengurangi proses pemesanan secara manual.
5. Menciptakan pengalaman kantin sekolah yang lebih praktis dan modern.

---

## ✨ Fitur Utama

### 👨‍🎓 Pembeli

- Registrasi akun dan login.
- Melihat daftar makanan dan minuman.
- Melihat detail produk.
- Menambahkan produk ke keranjang.
- Mengelola jumlah pesanan.
- Melakukan pemesanan.
- Melihat riwayat pesanan.
- Mengelola profil pengguna.

### 🧑‍🍳 Penjual

- Dashboard pengelolaan kantin.
- Mengelola daftar produk.
- Menambahkan produk baru.
- Mengedit informasi produk.
- Menghapus produk.
- Mengelola gambar produk.
- Mengatur ketersediaan produk.
- Mengelola pesanan pembeli.

### ⚙️ Administrator

- Pengelolaan sistem.
- Pengelolaan akun pengguna.
- Pengawasan data dan aktivitas aplikasi.

*Ketersediaan setiap fitur mengikuti perkembangan implementasi project.*

---

## 🛠️ Teknologi yang Digunakan

| Teknologi    | Kegunaan                                |
| ------------ | --------------------------------------- |
| HTML5        | Struktur halaman website                |
| CSS3         | Mengatur tampilan website               |
| JavaScript   | Interaksi dan logika frontend           |
| Bootstrap 5  | Framework antarmuka                     |
| Node.js      | Runtime backend                         |
| Express.js   | Framework REST API                      |
| MySQL        | Relational database                     |
| XAMPP        | Menjalankan MySQL lokal                 |
| JWT          | Autentikasi pengguna                    |
| Git & GitHub | Version control dan penyimpanan project |

---

## 📂 Struktur Project

Contoh struktur direktori project:

```text
NYAM/
│
├── database/
│   └── nyam.sql
│
├── public/
│   ├── css/
│   ├── js/
│   ├── img/
│   │
│   ├── login.html
│   ├── register.html
│   └── ...
│
├── routes/
│   ├── auth.js
│   ├── profil.js
│   └── produk.js
│
├── middleware/
│
├── config/
│
├── controllers/
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

*Catatan: Struktur di atas merupakan gambaran direktori. Nama folder dan file dapat menyesuaikan struktur project sebenarnya.*

---

## 💻 Persyaratan Sistem

Sebelum menjalankan NYAM!, pastikan perangkat sudah memiliki:

- Node.js
- npm (Node Package Manager)
- XAMPP
- MySQL
- Git
- Web browser

---

## 🚀 Instalasi dan Cara Menjalankan

### 1. Clone Repository

Buka terminal dan jalankan:

```bash
git clone https://github.com/raihanam-7z/nyam-digital-canteen.git
```

Masuk ke direktori project:

```bash
cd nyam-school-canteen
```

Ganti `USERNAME` dengan username GitHub pemilik repository.

### 2. Install Dependencies

Jalankan perintah:

```bash
npm install
```

Perintah tersebut akan menginstal seluruh dependencies yang dibutuhkan berdasarkan `package.json`.

### 3. Menjalankan MySQL melalui XAMPP

1. Buka XAMPP Control Panel.
2. Jalankan service MySQL.
3. Pastikan MySQL berjalan dengan normal.
4. Buka phpMyAdmin melalui browser:

```text
http://localhost/phpmyadmin
```

### 4. Import Database

Database NYAM! disediakan dalam format SQL.

Lokasi file:

```text
database/nyam.sql
```

Cara import:

1. Buka phpMyAdmin.
2. Buat database baru dengan nama `nyam`.
3. Pilih database `nyam`.
4. Masuk ke tab **Import**.
5. Pilih file `nyam.sql`.
6. Klik **Import** atau **Go**.
7. Tunggu sampai proses import selesai.

Setelah berhasil, tabel-tabel database NYAM! akan tersedia di MySQL.

### 5. Konfigurasi Environment

Buat file `.env` di direktori utama project.

Contoh konfigurasi:

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=nyam

JWT_SECRET=ganti_dengan_secret_anda
```

Keterangan:

| Variabel    | Fungsi              |
| ----------- | ------------------- |
| PORT        | Port server Express |
| DB_HOST     | Host database MySQL |
| DB_USER     | Username MySQL      |
| DB_PASSWORD | Password MySQL      |
| DB_NAME     | Nama database       |
| JWT_SECRET  | Secret untuk JWT    |

Sesuaikan nilai konfigurasi dengan pengaturan MySQL di komputer masing-masing.

**Penting:** Nama variabel harus sesuai dengan konfigurasi database dan autentikasi yang digunakan di source code project. File `.env` tidak boleh diunggah ke GitHub.

### 6. Menjalankan Backend

Jalankan:

```bash
npm run dev
```

Jika berhasil, server backend akan berjalan dan siap menerima request API.

Buka alamat berikut untuk menguji server:

```text
http://localhost:3000
```

Port dapat disesuaikan dengan konfigurasi project.

---

## 🗄️ Database

NYAM! menggunakan MySQL sebagai sistem manajemen basis data.

Database digunakan untuk menyimpan informasi pengguna, produk, pesanan, dan data lain yang diperlukan aplikasi.

**Nama database:**

```text
nyam
```

**File database:**

```text
database/nyam.sql
```

Database disediakan agar developer lain dapat mengimpor struktur tabel dan data contoh untuk menjalankan project secara lokal.

---

## 🔐 Sistem Keamanan

Project NYAM! menerapkan beberapa mekanisme keamanan backend, antara lain:

- Autentikasi pengguna.
- JSON Web Token (JWT).
- Middleware verifikasi token.
- Pembatasan akses berdasarkan role.
- Validasi akses pada fitur pengelolaan produk.
- Penggunaan environment variables untuk konfigurasi sensitif.

Role pengguna yang diterapkan:

| Role    | Hak Akses                              |
| ------- | -------------------------------------- |
| Pembeli | Melihat produk dan melakukan pemesanan |
| Penjual | Mengelola produk dan pesanan           |
| Admin   | Mengelola sistem                       |

---

## 🔌 Backend API

Backend menggunakan REST API dengan Express.js.

Beberapa kelompok API yang dikembangkan:

| Endpoint            | Fungsi                     |
| ------------------- | -------------------------- |
| `/api/auth`         | Autentikasi pengguna       |
| `/api/profil`       | Pengelolaan profil         |
| `/api/produk`       | Pengelolaan produk         |
| `/api/tes-database` | Pengujian koneksi database |

Endpoint merupakan kelompok route. Detail HTTP method dan sub-route mengikuti implementasi pada source code.

---

## 🌐 Konsep Aplikasi

NYAM! mengusung konsep kantin digital dengan tampilan yang sederhana, modern, dan mudah digunakan.

Fokus utama aplikasi adalah memberikan pengalaman pemesanan makanan yang praktis untuk siswa serta menyediakan sistem pengelolaan menu bagi penjual kantin.

---

## 📸 Preview Project

Screenshot tampilan aplikasi akan ditambahkan di bagian ini.

---

## 📋 Status Pengembangan

NYAM! dikembangkan secara bertahap.

Beberapa bagian yang menjadi fokus pengembangan:

- [x] Backend Express.js berjalan.
- [x] Koneksi database MySQL.
- [x] Autentikasi pengguna.
- [x] JWT Authentication.
- [x] Middleware verifikasi token.
- [x] API profil pengguna.
- [x] Pengelolaan produk melalui API.
- [ ] Penyelesaian integrasi seluruh frontend dan backend.
- [ ] Pengujian seluruh alur pemesanan.
- [ ] Penyempurnaan sistem pembayaran.
- [ ] Pengujian aplikasi secara menyeluruh.

---

## ⚠️ Catatan Penting

1. Pastikan MySQL sudah berjalan sebelum menjalankan backend.
2. Import database sebelum menggunakan fitur yang membutuhkan data.
3. Jangan mengunggah file `.env` ke repository.
4. Jangan mengunggah password atau informasi pribadi pengguna.
5. Gunakan data contoh atau data dummy pada database yang dibagikan.
6. Sesuaikan konfigurasi database dengan perangkat masing-masing.

---

## 👨‍💻 Developer

**NYAM! — Digital School Canteen**

Dikembangkan sebagai project pembelajaran bidang Pengembangan Perangkat Lunak dan Gim (PPLG).

**Repository:** `nyam-school-canteen`

---

## 📄 License

Belum menggunakan lisensi open-source khusus. Seluruh source code merupakan bagian dari project pembelajaran NYAM!.

---

\<p align="center">
&#x20; Made with ❤️ for a better school canteen experience.
\</p>
