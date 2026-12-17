# 🍜 NYAM! — Digital School Canteen

> A modern digital canteen platform designed to make school food ordering easier, faster, and more convenient.

**NYAM!** adalah aplikasi kantin digital berbasis website yang dikembangkan untuk mempermudah proses pemesanan makanan dan minuman di lingkungan sekolah.

Melalui NYAM!, siswa dapat melihat menu, memilih produk, dan melakukan pemesanan secara online. Penjual juga dapat mengelola produk dan pesanan melalui sistem digital.

Project ini dikembangkan sebagai project pembelajaran bidang Pengembangan Perangkat Lunak dan Gim (PPLG).

---

## 📌 Project Information

| Informasi | Keterangan |
|---|---|
| Project Name | NYAM! |
| Project Type | Digital School Canteen |
| Platform | Website |
| Target Users | Siswa, Penjual, Administrator |
| Database | MySQL |
| Frontend | HTML, CSS, JavaScript, Bootstrap 5 |
| Backend | Node.js, Express.js |
| Database Management | XAMPP |
| Repository | nyam-digital-canteen |
| Development Status | In Development |

---

## 🎯 Project Background

Proses pemesanan makanan di kantin sekolah umumnya masih dilakukan secara langsung. Hal tersebut dapat membuat proses pemesanan kurang praktis, terutama ketika kantin sedang ramai.

NYAM! dikembangkan sebagai solusi digital untuk membantu proses pemesanan dan pengelolaan kantin sekolah.

### Tujuan Project

1. Mempermudah siswa dalam memesan makanan dan minuman.
2. Membantu penjual mengelola produk dan pesanan.
3. Mendukung digitalisasi kegiatan kantin sekolah.
4. Menyediakan sistem pemesanan yang praktis dan mudah digunakan.
5. Membantu pengelolaan informasi produk secara terpusat.

---

## ✨ Main Features

### 👨‍🎓 Buyer (Pembeli)

- Registrasi dan login akun.
- Melihat daftar produk makanan dan minuman.
- Melihat informasi detail produk.
- Menambahkan produk ke keranjang.
- Mengatur jumlah pesanan.
- Melakukan pemesanan.
- Melihat riwayat pesanan.
- Mengelola profil pengguna.

### 🧑‍🍳 Seller (Penjual)

- Dashboard pengelolaan kantin.
- Melihat dan mengelola produk.
- Menambahkan produk baru.
- Mengedit informasi produk.
- Menghapus produk.
- Mengelola gambar produk.
- Mengatur ketersediaan produk.
- Mengelola pesanan.

### ⚙️ Administrator

- Pengelolaan akun pengguna.
- Pengelolaan sistem.
- Pengawasan aktivitas aplikasi.

*Ketersediaan fitur mengikuti implementasi dan pengembangan aplikasi.*

---

## 🛠️ Technologies

| Technology | Description |
|---|---|
| HTML5 | Website structure |
| CSS3 | Website styling |
| JavaScript | Frontend interaction |
| Bootstrap 5 | Frontend framework |
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MySQL | Relational database |
| XAMPP | Local database server |
| JSON Web Token | User authentication |
| Git | Version control |
| GitHub | Source code repository |

---

## 📂 Project Structure

```text
nyam-digital-canteen/
│
├── config/
│   └── Database configuration
│
├── controllers/
│   └── Application controllers
│
├── database/
│   └── nyam_db.sql
│
├── middleware/
│   └── Authentication middleware
│
├── public/
│   ├── css/
│   ├── js/
│   └── img/
│
├── routes/
│   ├── auth.js
│   ├── profil.js
│   └── produk.js
│
├── .gitignore
├── app.js
├── package.json
├── package-lock.json
└── README.md
```

*Struktur direktori dapat berkembang mengikuti proses pengembangan project.*

---

## 💻 System Requirements

Pastikan perangkat sudah memiliki beberapa aplikasi berikut:

- Node.js
- npm
- XAMPP
- MySQL
- Git
- Web Browser

---

## 🚀 Installation & Setup

Ikuti langkah-langkah berikut untuk menjalankan NYAM! di komputer lokal.

### 1. Clone Repository

Buka terminal dan jalankan:

```bash
git clone https://github.com/raihanam-7z/nyam-digital-canteen.git
```

Masuk ke direktori project:

```bash
cd nyam-digital-canteen
```

### 2. Install Dependencies

Jalankan perintah:

```bash
npm install
```

Perintah tersebut akan menginstal seluruh dependencies yang diperlukan oleh aplikasi.

### 3. Start MySQL with XAMPP

1. Buka XAMPP Control Panel.
2. Jalankan service MySQL.
3. Pastikan MySQL berjalan dengan normal.
4. Buka phpMyAdmin melalui browser.

```text
http://localhost/phpmyadmin
```

### 4. Import Database

NYAM! menggunakan MySQL sebagai sistem penyimpanan data.

File database tersedia di:

```text
database/nyam_db.sql
```

Langkah import database:

1. Buka phpMyAdmin.
2. Buat database baru dengan nama `nyam`.
3. Klik database `nyam`.
4. Pilih tab **Import**.
5. Pilih file `nyam_db.sql`.
6. Klik **Import** atau **Go**.
7. Tunggu hingga proses import selesai.

Pastikan nama database sesuai dengan konfigurasi pada file environment aplikasi.

### 5. Environment Configuration

Buat file `.env` di direktori utama project.

Contoh konfigurasi:

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=nyam

JWT_SECRET=your_secret_key
```

Keterangan:

| Variable | Description |
|---|---|
| PORT | Port untuk menjalankan server |
| DB_HOST | Host database |
| DB_USER | Username MySQL |
| DB_PASSWORD | Password MySQL |
| DB_NAME | Nama database |
| JWT_SECRET | Secret key untuk JWT |

Sesuaikan konfigurasi tersebut dengan pengaturan database dan nama variabel yang digunakan pada source code.

**Security Notice:** Jangan pernah mengunggah file `.env` ke repository GitHub karena dapat berisi informasi sensitif.

### 6. Run the Application

Jalankan backend menggunakan:

```bash
npm run dev
```

Jika server berhasil dijalankan, backend NYAM! siap menerima request API.

Buka browser dan akses:

```text
http://localhost:3000
```

Port dapat disesuaikan dengan konfigurasi aplikasi.

---

## 🗄️ Database Information

NYAM! menggunakan MySQL untuk menyimpan data aplikasi.

| Information | Value |
|---|---|
| Database Management System | MySQL |
| Database Name | nyam |
| Database File | nyam_db.sql |
| Local Server | XAMPP |
| Database Interface | phpMyAdmin |

Database digunakan untuk menyimpan informasi seperti:

- Data pengguna.
- Informasi produk.
- Informasi pesanan.
- Data lain yang diperlukan aplikasi.

Database SQL disertakan dalam repository agar developer dapat melakukan instalasi database secara lokal.

Gunakan data dummy saat membagikan database. Jangan sertakan password atau informasi pribadi pengguna.

---

## 🔐 Security & Authentication

Backend NYAM! menerapkan beberapa mekanisme keamanan:

- User authentication.
- JSON Web Token (JWT).
- Token verification middleware.
- Role-based access control.
- Pembatasan akses endpoint berdasarkan role.
- Penggunaan environment variables.

### User Roles

| Role | Access |
|---|---|
| Pembeli | Melihat produk dan melakukan pemesanan |
| Penjual | Mengelola produk dan pesanan |
| Admin | Mengelola sistem |

---

## 🔌 Backend API

NYAM! menggunakan REST API dengan Express.js untuk menghubungkan frontend dan database.

Beberapa kelompok endpoint yang tersedia:

| Endpoint | Description |
|---|---|
| `/api/auth` | Autentikasi pengguna |
| `/api/profil` | Pengelolaan profil |
| `/api/profil/saya` | Mengakses profil pengguna yang login |
| `/api/produk` | Pengelolaan produk |
| `/api/tes-database` | Pengujian koneksi database |

Endpoint di atas merupakan kelompok route. Detail HTTP method dan sub-route mengikuti implementasi pada source code.

---

## 📸 Application Preview

Screenshot aplikasi NYAM! akan ditampilkan pada bagian ini.

---

## 📋 Development Progress

| Development | Status |
|---|---|
| Express.js Backend | Completed |
| MySQL Database Connection | Completed |
| User Authentication | Implemented |
| JWT Authentication | Implemented |
| Token Verification Middleware | Implemented |
| User Profile API | Implemented |
| Product API | Implemented |
| Frontend Integration | In Progress |
| Complete Order Flow Testing | In Progress |
| Payment System | In Development |
| Application Testing | In Progress |

---

## ⚠️ Important Notes

1. Pastikan Node.js dan npm sudah terpasang.
2. Jalankan MySQL melalui XAMPP sebelum menggunakan aplikasi.
3. Import database sebelum menjalankan fitur yang membutuhkan data.
4. Jalankan `npm install` sebelum memulai backend.
5. Pastikan konfigurasi `.env` sudah sesuai.
6. Jangan mengunggah file `.env` dan folder `node_modules`.
7. Gunakan data dummy untuk database yang dibagikan secara publik.

---

## 👨‍💻 Developer

**NYAM! — Digital School Canteen**

Developed as a learning project in Software Engineering and Game Development (PPLG).

**GitHub Repository:**

https://github.com/raihanam-7z/nyam-digital-canteen

---

## 📄 License

This project is developed for educational purposes. No open-source license has currently been assigned.

---

<p align="center">
  <strong>NYAM!</strong>
  <br>
  Made with ❤️ for a better school canteen experience.
</p>
