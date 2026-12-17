/**
 * NYAM! — Controller Halaman Beranda (public/user/index.html)
 * Menjaga 100% desain asli card (.xcard & .pcard) sambil menarik data dari database.
 */
(() => {
  'use strict';

  const PLACEHOLDER_IMG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='220' viewBox='0 0 320 220'%3E%3Crect width='320' height='220' fill='%23eef4ff'/%3E%3Ctext x='50%25' y='52%25' dominant-baseline='middle' text-anchor='middle' font-family='Poppins,sans-serif' font-size='22' font-weight='600' fill='%231a64f0'%3ENYAM!%3C/text%3E%3C/svg%3E";

  function getToken() {
    try {
      return localStorage.getItem('token');
    } catch {
      return null;
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(angka) {
    return 'Rp' + Number(angka || 0).toLocaleString('id-ID');
  }

  // ---------- Slider Otomatis (Hero & Banner Lingkungan) ----------
  function initSliders() {
    document.querySelectorAll('[data-slider]').forEach((slider) => {
      const slides = slider.querySelectorAll('.slider__item');
      if (slides.length <= 1) return;
      const interval = Number(slider.dataset.interval) || 5000;
      let index = 0;

      setInterval(() => {
        slides[index].classList.remove('is-active');
        index = (index + 1) % slides.length;
        slides[index].classList.add('is-active');
      }, interval);
    });
  }

  // ---------- Mobile Menu Burger ----------
  function initBurgerMenu() {
    const burger = document.querySelector('.nav__burger');
    const navLinks = document.getElementById('nav-links');
    if (!burger || !navLinks) return;

    burger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // ---------- Sinkronisasi Navbar (Profil, Keranjang, Notifikasi) ----------
  async function initHomeNavbar() {
    const token = getToken();
    const cartBadge = document.getElementById('navCartBadge');
    const notifDot = document.getElementById('navNotifDot');
    const userBtn = document.getElementById('navUserBtn');
    const userDropdown = document.getElementById('userDropdown');
    const dropdownName = document.getElementById('dropdownUserName');
    const dropdownRole = document.getElementById('dropdownUserRole');
    const btnLogout = document.getElementById('btnLogoutUser');

    if (!token) {
      if (cartBadge) cartBadge.hidden = true;
      if (notifDot) notifDot.hidden = true;
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      const resProfil = await fetch('/api/profil/saya', { headers });
      if (resProfil.ok) {
        const dataProfil = await resProfil.json();
        const user = dataProfil.pengguna;
        if (user) {
          if (dropdownName) dropdownName.textContent = user.nama;
          if (dropdownRole) dropdownRole.textContent = `${user.role.toUpperCase()} · ${user.email}`;

          if (userBtn && userDropdown) {
            userBtn.href = '#';
            userBtn.title = user.nama;
            userBtn.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              userDropdown.hidden = !userDropdown.hidden;
            });
            document.addEventListener('click', (e) => {
              if (!e.target.closest('#userMenuWrap')) userDropdown.hidden = true;
            });
          }
        }
      }
    } catch {
      // Abaikan error profil
    }

    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('pengguna');
        window.location.href = '/user/login.html';
      });
    }

    try {
      const res = await fetch('/api/keranjang', { headers });
      if (res.ok && cartBadge) {
        const data = await res.json();
        const totalQty = (data.data || []).reduce((acc, it) => acc + Number(it.jumlah || 0), 0);
        cartBadge.textContent = totalQty;
        cartBadge.hidden = totalQty <= 0;
      }
    } catch {
      // Abaikan
    }

    try {
      const resNotif = await fetch('/api/notifikasi', { headers });
      if (resNotif.ok && notifDot) {
        const dataNotif = await resNotif.json();
        notifDot.hidden = Number(dataNotif.jumlah_belum_dibaca || 0) <= 0;
      }
    } catch {
      // Abaikan
    }
  }

  // ---------- Helper Ikon Kategori & Estimasi Kalori/Waktu ----------
  function getCategoryIcon(namaKategori) {
    const kat = String(namaKategori || '').toLowerCase();
    if (kat.includes('minum')) return '#i-goblet';
    if (kat.includes('camil') || kat.includes('snack') || kat.includes('kue')) return '#i-cookie';
    return '#i-bowl';
  }

  function getNutritionMeta(produk) {
    const kat = String(produk.nama_kategori || '').toLowerCase();
    if (kat.includes('minum')) {
      return { kkal: '±150 kkal', waktu: '6-8 Menit' };
    }
    if (kat.includes('camil') || kat.includes('snack')) {
      return { kkal: '±280 kkal', waktu: '8-10 Menit' };
    }
    return { kkal: '±550 kkal', waktu: '10-15 Menit' };
  }

  // ---------- Render Explore Menu & Menu Populer Sesuai Desain Asli ----------
  async function loadHomeProduk() {
    const exploreEl = document.getElementById('exploreCardsContainer');
    const popularEl = document.getElementById('popularGridContainer');
    const hotspotRawon = document.getElementById('hotspotRawon');

    try {
      const res = await fetch('/api/produk');
      const json = await res.json();
      const daftarProduk = json.data || [];

      if (daftarProduk.length === 0) return;

      // Hubungkan hotspot Rawon di hero ke detail Rawon
      const produkRawon = daftarProduk.find((p) =>
        String(p.nama_produk || '').toLowerCase().includes('rawon')
      );
      if (hotspotRawon && produkRawon) {
        hotspotRawon.href = `/user/detail.html?id=${produkRawon.id_produk}`;
      }

      // 1. Render Explore Menu (5 kartu menyamping dengan ikon bulat di pojok kiri bawah foto)
      if (exploreEl) {
        const exploreItems = daftarProduk.slice(0, 5);
        exploreEl.innerHTML = exploreItems
          .map((p) => {
            const iconHref = getCategoryIcon(p.nama_kategori);
            return `
              <a class="xcard" href="/user/detail.html?id=${p.id_produk}">
                <div class="xcard__media">
                  <img src="${escapeHtml(p.gambar || PLACEHOLDER_IMG)}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(p.nama_produk)}">
                  <span class="xcard__badge" aria-hidden="true">
                    <svg class="icon"><use href="${iconHref}"/></svg>
                  </span>
                </div>
                <div class="xcard__body">
                  <h3>${escapeHtml(p.nama_produk)}</h3>
                  <p>${escapeHtml(p.deskripsi || 'Cita rasa khas kantin NYAM!')}</p>
                </div>
              </a>
            `;
          })
          .join('');
      }

      // 2. Render Menu Populer (4 kartu grid dengan meta api + jam di kiri, harga di kanan)
      if (popularEl) {
        // Ambil 4 menu berbeda (atau mulai dari urutan setelah explore jika tersedia)
        const popularItems =
          daftarProduk.length >= 9 ? daftarProduk.slice(5, 9) : daftarProduk.slice(0, 4);

        popularEl.innerHTML = popularItems
          .map((p) => {
            const meta = getNutritionMeta(p);
            return `
              <a class="pcard" href="/user/detail.html?id=${p.id_produk}">
                <div class="pcard__media">
                  <img src="${escapeHtml(p.gambar || PLACEHOLDER_IMG)}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(p.nama_produk)}">
                </div>
                <div class="pcard__body">
                  <h3>${escapeHtml(p.nama_produk)}</h3>
                  <p class="pcard__desc">${escapeHtml(p.deskripsi || 'Hidangan lezat pilihan terbaik dari kantin NYAM!')}</p>
                  <div class="pcard__foot">
                    <div class="pcard__meta">
                      <span><svg class="icon" aria-hidden="true"><use href="#i-flame"/></svg> ${meta.kkal}</span>
                      <span class="sep">|</span>
                      <span><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg> ${meta.waktu}</span>
                    </div>
                    <span class="pcard__price">${formatRupiah(p.harga)}</span>
                  </div>
                </div>
              </a>
            `;
          })
          .join('');
      }
    } catch (err) {
      console.error('Gagal memuat menu beranda:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    initSliders();
    initBurgerMenu();
    await initHomeNavbar();
    await loadHomeProduk();
  });
})();