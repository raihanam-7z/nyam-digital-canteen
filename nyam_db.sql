-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Dec 17, 2026 at 11:19 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `nyam_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `detail_keranjang`
--

CREATE TABLE `detail_keranjang` (
  `id_detail_keranjang` int(11) NOT NULL,
  `id_keranjang` int(11) NOT NULL,
  `id_produk` int(11) NOT NULL,
  `jumlah` int(11) NOT NULL DEFAULT 1
) ;

-- --------------------------------------------------------

--
-- Table structure for table `detail_pesanan`
--

CREATE TABLE `detail_pesanan` (
  `id_detail` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `id_produk` int(11) DEFAULT NULL,
  `nama_produk` varchar(150) NOT NULL,
  `harga` decimal(12,2) NOT NULL,
  `jumlah` int(11) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ;

--
-- Dumping data for table `detail_pesanan`
--

INSERT INTO `detail_pesanan` (`id_detail`, `id_pesanan`, `id_produk`, `nama_produk`, `harga`, `jumlah`, `subtotal`) VALUES
(1, 1, NULL, 'Nasi Goreng Spesial', 18000.00, 2, 36000.00),
(2, 2, NULL, 'Nasi Goreng Spesial', 18000.00, 2, 36000.00),
(3, 3, 2, 'Nasi Goreng Spesial', 15000.00, 1, 15000.00),
(4, 4, 2, 'Nasi Goreng Spesial', 15000.00, 1, 15000.00);

-- --------------------------------------------------------

--
-- Table structure for table `kategori`
--

CREATE TABLE `kategori` (
  `id_kategori` int(11) NOT NULL,
  `nama_kategori` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kategori`
--

INSERT INTO `kategori` (`id_kategori`, `nama_kategori`, `deskripsi`, `dibuat_pada`) VALUES
(1, 'Makanan', 'Berbagai makanan berat dan ringan di kantin NYAM', '2026-12-06 15:48:22'),
(2, 'Minuman', 'Berbagai minuman yang tersedia di kantin NYAM', '2026-12-06 15:49:06'),
(3, 'Snack', 'Aneka camilan dan makanan ringan', '2026-12-06 15:49:10');

-- --------------------------------------------------------

--
-- Table structure for table `keranjang`
--

CREATE TABLE `keranjang` (
  `id_keranjang` int(11) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `keranjang`
--

INSERT INTO `keranjang` (`id_keranjang`, `id_pengguna`, `dibuat_pada`) VALUES
(1, 1, '2026-12-06 15:52:28'),
(3, 2, '2026-12-07 16:57:43'),
(6, 5, '2026-12-07 17:33:13');

-- --------------------------------------------------------

--
-- Table structure for table `notifikasi`
--

CREATE TABLE `notifikasi` (
  `id_notifikasi` int(11) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `judul` varchar(150) NOT NULL,
  `pesan` text NOT NULL,
  `sudah_dibaca` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifikasi`
--

INSERT INTO `notifikasi` (`id_notifikasi`, `id_pengguna`, `judul`, `pesan`, `sudah_dibaca`, `dibuat_pada`) VALUES
(1, 2, 'Update Pesanan NYAM-1796663949286', 'Pesanan NYAM-1796663949286 sudah siap diambil di kantin!', 0, '2026-12-07 17:20:50'),
(2, 1, 'Update Pesanan NYAM-1796573746557', 'Pesanan NYAM-1796573746557 sedang disiapkan oleh kantin.', 0, '2026-12-07 17:33:51'),
(3, 1, 'Update Pesanan NYAM-1796573326197', 'Pesanan NYAM-1796573326197 sedang disiapkan oleh kantin.', 0, '2026-12-07 17:33:52'),
(4, 5, 'Update Pesanan NYAM-1796664823358', 'Pesanan NYAM-1796664823358 sudah siap diambil di kantin!', 0, '2026-12-07 17:33:58'),
(5, 5, 'Update Pesanan NYAM-1796664823358', 'Pesanan NYAM-1796664823358 telah selesai. Terima kasih!', 0, '2026-12-07 17:34:10'),
(6, 2, 'Update Pesanan NYAM-1796663949286', 'Pesanan NYAM-1796663949286 dilaporkan belum dibayar: Lainnya (sok keras)', 0, '2026-12-07 17:41:03'),
(7, 3, 'Laporan Belum Bayar (NYAM-1796663949286)', 'Pelanggan Raihan dilaporkan belum membayar pesanan NYAM-1796663949286. Detail: Lainnya (sok keras)', 0, '2026-12-07 17:41:03'),
(8, 2, 'Peringatan Pesanan Tidak Dibayar', 'Harap segera selesaikan atau ambil pesananmu di kantin. Setelah 3 kejadian, akun dapat dinonaktifkan.', 0, '2026-12-07 17:41:07');

-- --------------------------------------------------------

--
-- Table structure for table `pembayaran`
--

CREATE TABLE `pembayaran` (
  `id_pembayaran` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `metode` varchar(50) NOT NULL,
  `jumlah_bayar` decimal(12,2) NOT NULL,
  `status` enum('pending','berhasil','gagal') NOT NULL DEFAULT 'pending',
  `waktu_bayar` datetime DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `pembayaran`
--

INSERT INTO `pembayaran` (`id_pembayaran`, `id_pesanan`, `metode`, `jumlah_bayar`, `status`, `waktu_bayar`, `dibuat_pada`) VALUES
(1, 3, 'tunai', 15000.00, 'berhasil', '2026-12-08 00:20:48', '2026-12-07 17:19:09'),
(2, 4, 'tunai', 15000.00, 'berhasil', '2026-12-08 00:33:53', '2026-12-07 17:33:43');

-- --------------------------------------------------------

--
-- Table structure for table `pengguna`
--

CREATE TABLE `pengguna` (
  `id_pengguna` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `role` enum('pembeli','penjual','admin') NOT NULL DEFAULT 'pembeli',
  `no_hp` varchar(20) DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pengguna`
--

INSERT INTO `pengguna` (`id_pengguna`, `nama`, `email`, `kata_sandi`, `role`, `no_hp`, `dibuat_pada`, `diperbarui_pada`) VALUES
(1, 'Raihan', 'raihan@test.com', '$2b$10$TIXp0AkcaUT3tRBUkh5t0uvYU3T5yr8z1geBiCtFwVfamNSUWbSvm', 'pembeli', '081234567890', '2026-12-06 15:09:16', '2026-12-06 15:52:05'),
(2, 'Raihan', 'rn.amm26@gmail.com', '$2b$10$L81iN5pbKT/EVHGkHaFyPenZ7dag.OJZfhnHD.1uH5oWV8evPBqUO', 'pembeli', '08994477889', '2026-12-07 13:17:29', '2026-12-07 13:17:29'),
(3, 'adminnibos', 'admin@nyam.test', '$2b$10$LflL79cVZ2jF0ErUuOzZeuBQR0aUQbo4.1.BakXn9limtz/Mm4mym', 'admin', '0867563412342', '2026-12-07 13:23:37', '2026-12-07 13:24:37'),
(4, 'bu eka kantin masak', 'kantin@nyam.test', '$2b$10$qtNxOtAZizAm./rFA2Fhju1L0Dira6G8IFnL23gx7DvJiXVZWXMm6', 'penjual', '0843572723735', '2026-12-07 13:24:25', '2026-12-07 16:13:29'),
(5, 'enggar', 'enggarz@gmail.com', '$2b$10$TLoa6TIgl6AJFwAfDPit9ulTA6DmcivV4W7J5c77.BA.q8NcXF0B.', 'pembeli', '98493894893849', '2026-12-07 17:32:40', '2026-12-07 17:32:40');

-- --------------------------------------------------------

--
-- Table structure for table `pesanan`
--

CREATE TABLE `pesanan` (
  `id_pesanan` int(11) NOT NULL,
  `kode_pesanan` varchar(40) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `tanggal_pesanan` timestamp NOT NULL DEFAULT current_timestamp(),
  `total_harga` decimal(12,2) NOT NULL,
  `status` enum('menunggu_pembayaran','menunggu_konfirmasi','diproses','siap_diambil','selesai','dibatalkan') NOT NULL DEFAULT 'menunggu_pembayaran',
  `catatan` text DEFAULT NULL
) ;

--
-- Dumping data for table `pesanan`
--

INSERT INTO `pesanan` (`id_pesanan`, `kode_pesanan`, `id_pengguna`, `tanggal_pesanan`, `total_harga`, `status`, `catatan`) VALUES
(1, 'NYAM-1796573326197', 1, '2026-12-06 16:08:46', 36000.00, 'diproses', 'Pesanan untuk istirahat pertama'),
(2, 'NYAM-1796573746557', 1, '2026-12-06 16:15:46', 36000.00, 'diproses', NULL),
(3, 'NYAM-1796663949286', 2, '2026-12-07 17:19:09', 15000.00, 'dibatalkan', 'Lainnya (sok keras)'),
(4, 'NYAM-1796664823358', 5, '2026-12-07 17:33:43', 15000.00, 'selesai', 'Ambil Istirahat 2 · 12.00 · emoh pedas kang');

-- --------------------------------------------------------

--
-- Table structure for table `produk`
--

CREATE TABLE `produk` (
  `id_produk` int(11) NOT NULL,
  `id_kategori` int(11) DEFAULT NULL,
  `nama_produk` varchar(150) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `kalori` int(11) DEFAULT 450,
  `waktu_saji` varchar(30) DEFAULT '10-15 Menit',
  `harga` decimal(12,2) NOT NULL,
  `stok` int(11) NOT NULL DEFAULT 0,
  `gambar` varchar(255) DEFAULT NULL,
  `status` enum('tersedia','habis','nonaktif') NOT NULL DEFAULT 'tersedia',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `produk`
--

INSERT INTO `produk` (`id_produk`, `id_kategori`, `nama_produk`, `deskripsi`, `kalori`, `waktu_saji`, `harga`, `stok`, `gambar`, `status`, `dibuat_pada`, `diperbarui_pada`) VALUES
(2, 1, 'Nasi Goreng Spesial', 'Nasi goreng berbumbu khas dengan telur dan ayam suwir.', 450, '10-15 Menit', 15000.00, 4, '/uploads/produk/8a000335-312e-4a52-8fb6-ac1e7749ca2a.jpg', 'tersedia', '2026-12-07 16:23:56', '2026-12-07 16:54:48');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `detail_keranjang`
--
ALTER TABLE `detail_keranjang`
  ADD PRIMARY KEY (`id_detail_keranjang`),
  ADD UNIQUE KEY `unik_produk_keranjang` (`id_keranjang`,`id_produk`),
  ADD KEY `fk_detail_produk` (`id_produk`);

--
-- Indexes for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD PRIMARY KEY (`id_detail`),
  ADD KEY `fk_detail_pesanan` (`id_pesanan`),
  ADD KEY `fk_detail_produk_pesanan` (`id_produk`);

--
-- Indexes for table `kategori`
--
ALTER TABLE `kategori`
  ADD PRIMARY KEY (`id_kategori`),
  ADD UNIQUE KEY `nama_kategori` (`nama_kategori`);

--
-- Indexes for table `keranjang`
--
ALTER TABLE `keranjang`
  ADD PRIMARY KEY (`id_keranjang`),
  ADD UNIQUE KEY `id_pengguna` (`id_pengguna`);

--
-- Indexes for table `notifikasi`
--
ALTER TABLE `notifikasi`
  ADD PRIMARY KEY (`id_notifikasi`),
  ADD KEY `fk_notifikasi_pengguna` (`id_pengguna`);

--
-- Indexes for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`id_pembayaran`),
  ADD UNIQUE KEY `id_pesanan` (`id_pesanan`);

--
-- Indexes for table `pengguna`
--
ALTER TABLE `pengguna`
  ADD PRIMARY KEY (`id_pengguna`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id_pesanan`),
  ADD UNIQUE KEY `kode_pesanan` (`kode_pesanan`),
  ADD KEY `fk_pesanan_pengguna` (`id_pengguna`);

--
-- Indexes for table `produk`
--
ALTER TABLE `produk`
  ADD PRIMARY KEY (`id_produk`),
  ADD KEY `fk_produk_kategori` (`id_kategori`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `detail_keranjang`
--
ALTER TABLE `detail_keranjang`
  MODIFY `id_detail_keranjang` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  MODIFY `id_detail` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `kategori`
--
ALTER TABLE `kategori`
  MODIFY `id_kategori` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `keranjang`
--
ALTER TABLE `keranjang`
  MODIFY `id_keranjang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `notifikasi`
--
ALTER TABLE `notifikasi`
  MODIFY `id_notifikasi` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `pembayaran`
--
ALTER TABLE `pembayaran`
  MODIFY `id_pembayaran` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pengguna`
--
ALTER TABLE `pengguna`
  MODIFY `id_pengguna` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id_pesanan` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `produk`
--
ALTER TABLE `produk`
  MODIFY `id_produk` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `detail_keranjang`
--
ALTER TABLE `detail_keranjang`
  ADD CONSTRAINT `fk_detail_keranjang` FOREIGN KEY (`id_keranjang`) REFERENCES `keranjang` (`id_keranjang`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_detail_produk` FOREIGN KEY (`id_produk`) REFERENCES `produk` (`id_produk`);

--
-- Constraints for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD CONSTRAINT `fk_detail_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_detail_produk_pesanan` FOREIGN KEY (`id_produk`) REFERENCES `produk` (`id_produk`) ON DELETE SET NULL;

--
-- Constraints for table `keranjang`
--
ALTER TABLE `keranjang`
  ADD CONSTRAINT `fk_keranjang_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE;

--
-- Constraints for table `notifikasi`
--
ALTER TABLE `notifikasi`
  ADD CONSTRAINT `fk_notifikasi_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE;

--
-- Constraints for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `fk_pembayaran_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Constraints for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `fk_pesanan_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`);

--
-- Constraints for table `produk`
--
ALTER TABLE `produk`
  ADD CONSTRAINT `fk_produk_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
