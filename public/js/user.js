/**
 * NYAM! — Controller Halaman Pembeli (Terhubung ke nyam_db)
 * Menangani: Menu, Detail, Checkout, Sukses, Pesanan Saya, dan Notifikasi.
 */
window.NYAM_USER = (() => {
  'use strict';

  const PLACEHOLDER_IMG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='220' viewBox='0 0 320 220'%3E%3Crect width='320' height='220' fill='%23eef4ff'/%3E%3Ctext x='50%25' y='52%25' dominant-baseline='middle' text-anchor='middle' font-family='Poppins,sans-serif' font-size='22' font-weight='600' fill='%231a64f0'%3ENYAM!%3C/text%3E%3C/svg%3E";

  const FAV_KEY = 'nyam_favorit_produk';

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

  function formatJam(tgl) {
    if (!tgl) return '-';
    const d = new Date(tgl);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function formatTanggalPendek(tgl) {
    if (!tgl) return '-';
    const d = new Date(tgl);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) + ' · ' + formatJam(tgl);
  }

  function showToast(pesan, tipe = 'info') {
    const lama = document.querySelector('.nyam-toast');
    if (lama) lama.remove();
    const el = document.createElement('div');
    el.className = `nyam-toast ${tipe === 'error' ? 'is-error' : tipe === 'success' ? 'is-success' : ''}`;
    el.textContent = pesan;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  async function apiFetch(url, options = {}) {
    const token = getToken();
    const headers = new Headers(options.headers || {});
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));

    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('pengguna');
      window.location.href = '/user/login.html';
      throw new Error('Silakan login terlebih dahulu.');
    }

    if (!res.ok || data.berhasil === false) {
      throw new Error(data.pesan || 'Terjadi kesalahan pada server.');
    }
    return data;
  }

  function getFavorit() {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function toggleFavorit(idProduk) {
    const id = Number(idProduk);
    const list = getFavorit();
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(id);
    localStorage.setItem(FAV_KEY, JSON.stringify(list));
    return idx < 0;
  }

  // ---------- Sinkronisasi Navbar (Profil, Badge Keranjang, Dot Notifikasi) ----------
  async function initNavbar() {
    const token = getToken();
    const cartBadge = document.getElementById('navCartBadge');
    const notifDot = document.getElementById('navNotifDot');
    const userBtn = document.getElementById('navUserBtn');
    const userDropdown = document.getElementById('userDropdown');
    const dropdownName = document.getElementById('dropdownUserName');
    const dropdownRole = document.getElementById('dropdownUserRole');
    const btnLogout = document.getElementById('btnLogoutUser');

    // Pencarian global di navbar mengarah ke menu.html?q=...
    const navSearchInput = document.getElementById('navSearchInput');
    if (navSearchInput && document.body.dataset.page !== 'menu') {
      navSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && navSearchInput.value.trim()) {
          window.location.href = `/user/menu.html?q=${encodeURIComponent(navSearchInput.value.trim())}`;
        }
      });
    }

    if (!token) {
      if (cartBadge) cartBadge.hidden = true;
      if (notifDot) notifDot.hidden = true;
      return null;
    }

    try {
      const resProfil = await apiFetch('/api/profil/saya');
      const user = resProfil.pengguna;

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

      if (btnLogout) {
        btnLogout.addEventListener('click', () => {
          localStorage.removeItem('token');
          localStorage.removeItem('pengguna');
          window.location.href = '/user/login.html';
        });
      }

      await refreshBadgeKeranjang();

      try {
        const resNotif = await apiFetch('/api/notifikasi');
        if (notifDot) {
          notifDot.hidden = Number(resNotif.jumlah_belum_dibaca || 0) <= 0;
        }
      } catch {
        // Abaikan jika gagal memuat notif
      }

      return user;
    } catch {
      return null;
    }
  }

  async function refreshBadgeKeranjang() {
    const cartBadge = document.getElementById('navCartBadge');
    if (!getToken()) {
      if (cartBadge) cartBadge.hidden = true;
      return { data: [], total_harga: 0 };
    }
    try {
      const res = await apiFetch('/api/keranjang');
      const items = res.data || [];
      const totalQty = items.reduce((acc, it) => acc + Number(it.jumlah || 0), 0);
      if (cartBadge) {
        cartBadge.textContent = totalQty;
        cartBadge.hidden = totalQty <= 0;
      }
      return res;
    } catch {
      return { data: [], total_harga: 0 };
    }
  }

  async function tambahKeKeranjang(idProduk, jumlah = 1) {
    if (!getToken()) {
      showToast('Silakan masuk akun terlebih dahulu untuk memesan.', 'error');
      setTimeout(() => {
        window.location.href = '/user/login.html';
      }, 900);
      return false;
    }

    try {
      await apiFetch('/api/keranjang', {
        method: 'POST',
        body: JSON.stringify({ id_produk: Number(idProduk), jumlah: Number(jumlah) })
      });
      await refreshBadgeKeranjang();
      showToast('Berhasil ditambahkan ke keranjang!', 'success');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  }

  // ==========================================================
  // HALAMAN: MENU (menu.html)
  // ==========================================================
  async function initMenuPage() {
    const gridEl = document.getElementById('menuGridContainer');
    const catListEl = document.getElementById('kategoriSidebarList');
    const titleEl = document.getElementById('activeCategoryTitle');
    const countEl = document.getElementById('activeMenuCount');
    const searchInput = document.getElementById('navSearchInput');

    const miniCartList = document.getElementById('miniCartList');
    const miniCartCount = document.getElementById('miniCartCount');
    const miniCartSubtotal = document.getElementById('miniCartSubtotal');
    const miniCartTotal = document.getElementById('miniCartTotal');
    const btnMiniCheckout = document.getElementById('btnMiniCheckout');

    let semuaProduk = [];
    let semuaKategori = [];
    let katAktif = 'semua';
    const params = new URLSearchParams(window.location.search);
    let kataCari = params.get('q') || '';
    if (searchInput && kataCari) searchInput.value = kataCari;

    const renderMiniCart = async () => {
      const res = await refreshBadgeKeranjang();
      const items = res.data || [];
      const totalQty = items.reduce((s, x) => s + Number(x.jumlah || 0), 0);

      if (miniCartCount) miniCartCount.textContent = totalQty;
      if (miniCartSubtotal) miniCartSubtotal.textContent = formatRupiah(res.total_harga || 0);
      if (miniCartTotal) miniCartTotal.textContent = formatRupiah(res.total_harga || 0);
      if (btnMiniCheckout) {
        btnMiniCheckout.classList.toggle('is-disabled', items.length === 0);
      }

      if (!miniCartList) return;
      if (!getToken()) {
        miniCartList.innerHTML = `<div class="cart-empty">Masuk akun untuk mulai mengisi keranjang pesananmu.</div>`;
        return;
      }
      if (items.length === 0) {
        miniCartList.innerHTML = `<div class="cart-empty">Keranjang masih kosong. Klik tombol <strong>+</strong> pada menu di samping.</div>`;
        return;
      }

      miniCartList.innerHTML = items
        .map(
          (it) => `
          <div class="cart-row">
            <img src="${escapeHtml(it.gambar || PLACEHOLDER_IMG)}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(it.nama_produk)}">
            <div class="cart-row__info">
              <div class="cart-row__name">${escapeHtml(it.nama_produk)}</div>
              <div class="cart-row__price">${formatRupiah(it.harga)}</div>
              <div class="qty-pill">
                <button type="button" onclick="NYAM_USER.ubahQtyMiniCart(${it.id_detail_keranjang}, ${Number(it.jumlah) - 1})">&minus;</button>
                <span>${it.jumlah}</span>
                <button type="button" onclick="NYAM_USER.ubahQtyMiniCart(${it.id_detail_keranjang}, ${Number(it.jumlah) + 1})">+</button>
              </div>
            </div>
            <button type="button" class="cart-row__del" title="Hapus" onclick="NYAM_USER.hapusMiniCart(${it.id_detail_keranjang})">&#128465;</button>
          </div>
        `
        )
        .join('');
    };

    const renderGrid = () => {
      const favs = getFavorit();
      const filtered = semuaProduk.filter((p) => {
        const cocokKat = katAktif === 'semua' || String(p.id_kategori) === String(katAktif);
        const cocokCari = p.nama_produk.toLowerCase().includes(kataCari.toLowerCase());
        return cocokKat && cocokCari;
      });

      if (countEl) countEl.textContent = `${filtered.length} menu tersedia`;

      if (filtered.length === 0) {
        gridEl.innerHTML = `<div class="empty-box" style="grid-column:1/-1;">Belum ada menu yang sesuai pencarian atau kategori ini.</div>`;
        return;
      }

      gridEl.innerHTML = filtered
        .map((p) => {
          const habis = p.status === 'habis' || Number(p.stok) <= 0;
          const isLoved = favs.includes(Number(p.id_produk));
          return `
          <article class="mcard">
            <div class="mcard__img-wrap">
              <a href="/user/detail.html?id=${p.id_produk}">
                <img src="${escapeHtml(p.gambar || PLACEHOLDER_IMG)}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(p.nama_produk)}">
              </a>
              <span class="mcard__kat">${escapeHtml(p.nama_kategori || 'Menu')}</span>
              <button type="button" class="mcard__fav ${isLoved ? 'is-loved' : ''}" onclick="NYAM_USER.klikFavorit(this, ${p.id_produk})" aria-label="Favorit">
                ${isLoved ? '&#9829;' : '&#9825;'}
              </button>
            </div>
            <div class="mcard__body">
              <a href="/user/detail.html?id=${p.id_produk}" class="mcard__title">${escapeHtml(p.nama_produk)}</a>
              <p class="mcard__desc">${escapeHtml(p.deskripsi || 'Hidangan lezat khas kantin NYAM!')}</p>
              <div class="mcard__foot">
                <span class="mcard__price">${formatRupiah(p.harga)}</span>
                <button type="button" class="mcard__add" ${habis ? 'disabled title="Stok Habis"' : ''} onclick="NYAM_USER.tambahDariMenu(${p.id_produk})">+</button>
              </div>
            </div>
          </article>
        `;
        })
        .join('');
    };

    const renderKategori = () => {
      if (!catListEl) return;
      const totalSemua = semuaProduk.length;
      const btns = semuaKategori
        .map((k) => {
          const jml = semuaProduk.filter((p) => String(p.id_kategori) === String(k.id_kategori)).length;
          return `
            <button type="button" class="cat-btn ${String(katAktif) === String(k.id_kategori) ? 'is-active' : ''}" data-kat="${k.id_kategori}" data-nama="${escapeHtml(k.nama_kategori)}">
              <span>${escapeHtml(k.nama_kategori)}</span>
              <span class="cnt">${jml}</span>
            </button>
          `;
        })
        .join('');

      catListEl.innerHTML = `
        <button type="button" class="cat-btn ${katAktif === 'semua' ? 'is-active' : ''}" data-kat="semua" data-nama="Semua Menu">
          <span>Semua Menu</span>
          <span class="cnt">${totalSemua}</span>
        </button>
        ${btns}
      `;

      catListEl.querySelectorAll('.cat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          katAktif = btn.dataset.kat;
          if (titleEl) titleEl.textContent = btn.dataset.nama;
          renderKategori();
          renderGrid();
        });
      });
    };

    this.tambahDariMenu = async (idProduk) => {
      const ok = await tambahKeKeranjang(idProduk, 1);
      if (ok) await renderMiniCart();
    };

    this.ubahQtyMiniCart = async (idDetail, qtyBaru) => {
      try {
        if (qtyBaru <= 0) {
          await apiFetch(`/api/keranjang/${idDetail}`, { method: 'DELETE' });
        } else {
          await apiFetch(`/api/keranjang/${idDetail}`, {
            method: 'PUT',
            body: JSON.stringify({ jumlah: qtyBaru })
          });
        }
        await renderMiniCart();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    this.hapusMiniCart = async (idDetail) => {
      try {
        await apiFetch(`/api/keranjang/${idDetail}`, { method: 'DELETE' });
        await renderMiniCart();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        kataCari = e.target.value;
        renderGrid();
      });
    }

    try {
      const [resKat, resProd] = await Promise.all([
        fetch('/api/kategori').then((r) => r.json()),
        fetch('/api/produk').then((r) => r.json())
      ]);
      semuaKategori = resKat.data || [];
      semuaProduk = resProd.data || [];
      renderKategori();
      renderGrid();
      await renderMiniCart();
    } catch (err) {
      console.error(err);
    }
  }

  // ==========================================================
  // HALAMAN: DETAIL MENU (detail.html)
  // ==========================================================
  async function initDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const idProduk = params.get('id');

    const imgEl = document.getElementById('detailImg');
    const katEl = document.getElementById('detailKategori');
    const titleEl = document.getElementById('detailNama');
    const descEl = document.getElementById('detailDeskripsi');
    const priceEl = document.getElementById('detailHarga');
    const qtyValEl = document.getElementById('detailQtyVal');
    const btnMin = document.getElementById('btnQtyMinus');
    const btnPlus = document.getElementById('btnQtyPlus');
    const btnAddCart = document.getElementById('btnTambahKeranjangDetail');
    const tabDescText = document.getElementById('tabDeskripsiTeks');
    const relatedGrid = document.getElementById('menuLainnyaGrid');

    let qty = 1;
    let produkAktif = null;

    try {
      const resSemua = await fetch('/api/produk').then((r) => r.json());
      const semuaProduk = resSemua.data || [];

      if (idProduk) {
        const resDetail = await fetch(`/api/produk/${idProduk}`).then((r) => r.json());
        produkAktif = resDetail.data || semuaProduk[0];
      } else {
        produkAktif = semuaProduk[0];
      }

      if (!produkAktif) {
        titleEl.textContent = 'Menu tidak ditemukan';
        return;
      }

      document.title = `NYAM! | ${produkAktif.nama_produk}`;
      imgEl.src = produkAktif.gambar || PLACEHOLDER_IMG;
      imgEl.onerror = () => { imgEl.src = PLACEHOLDER_IMG; };
      katEl.textContent = `Menu ${produkAktif.nama_kategori || 'Kantin'}`;
      titleEl.textContent = produkAktif.nama_produk;
      descEl.textContent = produkAktif.deskripsi || 'Disajikan hangat dan segar dari kantin sekolah NYAM!.';
      priceEl.textContent = formatRupiah(produkAktif.harga);
      if (tabDescText) {
        tabDescText.textContent =
          produkAktif.deskripsi ||
          `${produkAktif.nama_produk} dibuat dengan bahan pilihan segar oleh pengelola kantin NYAM! untuk menemani jam istirahatmu.`;
      }

      const habis = produkAktif.status === 'habis' || Number(produkAktif.stok) <= 0;
      if (habis && btnAddCart) {
        btnAddCart.disabled = true;
        btnAddCart.textContent = 'Stok Habis';
      }

      btnMin.addEventListener('click', () => {
        if (qty > 1) {
          qty -= 1;
          qtyValEl.textContent = qty;
        }
      });

      btnPlus.addEventListener('click', () => {
        if (qty < Number(produkAktif.stok || 99)) {
          qty += 1;
          qtyValEl.textContent = qty;
        } else {
          showToast('Jumlah sudah mencapai batas stok tersedia.', 'error');
        }
      });

      btnAddCart.addEventListener('click', async () => {
        await tambahKeKeranjang(produkAktif.id_produk, qty);
      });

      // Tab Deskripsi / Ulasan
      document.querySelectorAll('[data-detail-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          document.querySelectorAll('[data-detail-tab]').forEach((b) => b.classList.remove('is-active'));
          tabBtn.classList.add('is-active');
          const target = tabBtn.dataset.detailTab;
          document.getElementById('panelDeskripsi').hidden = target !== 'deskripsi';
          document.getElementById('panelUlasan').hidden = target !== 'ulasan';
        });
      });

      // Render Menu Lainnya (4 produk lain)
      if (relatedGrid) {
        const lainnya = semuaProduk
          .filter((x) => Number(x.id_produk) !== Number(produkAktif.id_produk))
          .slice(0, 4);

        relatedGrid.innerHTML = lainnya
          .map(
            (p) => `
            <article class="mcard">
              <div class="mcard__img-wrap">
                <a href="/user/detail.html?id=${p.id_produk}">
                  <img src="${escapeHtml(p.gambar || PLACEHOLDER_IMG)}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(p.nama_produk)}">
                </a>
                <span class="mcard__kat">${escapeHtml(p.nama_kategori || 'Menu')}</span>
              </div>
              <div class="mcard__body">
                <a href="/user/detail.html?id=${p.id_produk}" class="mcard__title">${escapeHtml(p.nama_produk)}</a>
                <p class="mcard__desc">${escapeHtml(p.deskripsi || 'Pilihan favorit kantin NYAM!')}</p>
                <div class="mcard__foot">
                  <span class="mcard__price">${formatRupiah(p.harga)}</span>
                  <button type="button" class="mcard__add" onclick="NYAM_USER.tambahLangsung(${p.id_produk})">+</button>
                </div>
              </div>
            </article>
          `
          )
          .join('');
      }
    } catch (err) {
      console.error(err);
    }
  }

  // ==========================================================
  // HALAMAN: CHECKOUT (checkout.html)
  // ==========================================================
  async function initCheckoutPage() {
    if (!getToken()) {
      window.location.href = '/user/login.html';
      return;
    }

    const listEl = document.getElementById('checkoutItemList');
    const summaryListEl = document.getElementById('ringkasanItemList');
    const porsiBadgeEl = document.getElementById('ringkasanTotalPorsi');
    const totalEl = document.getElementById('ringkasanTotalHarga');
    const ambilTextEl = document.getElementById('ringkasanWaktuAmbil');
    const catatanInput = document.getElementById('inputCatatanKantin');
    const btnPesan = document.getElementById('btnPesanSekarang');

    let waktuAmbilTerpilih = 'Istirahat 1 · 09.30';
    let itemsKeranjang = [];

    document.querySelectorAll('.slot-card').forEach((card) => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.slot-card').forEach((c) => c.classList.remove('is-active'));
        card.classList.add('is-active');
        waktuAmbilTerpilih = card.dataset.slot;
        if (ambilTextEl) ambilTextEl.textContent = waktuAmbilTerpilih;
      });
    });

    const muatKeranjang = async () => {
      const res = await refreshBadgeKeranjang();
      itemsKeranjang = res.data || [];
      const totalPorsi = itemsKeranjang.reduce((acc, it) => acc + Number(it.jumlah || 0), 0);

      if (porsiBadgeEl) porsiBadgeEl.textContent = `${totalPorsi} porsi`;
      if (totalEl) totalEl.textContent = formatRupiah(res.total_harga || 0);
      if (btnPesan) btnPesan.disabled = itemsKeranjang.length === 0;

      if (itemsKeranjang.length === 0) {
        listEl.innerHTML = `
          <div class="empty-box">
            Keranjang pesananmu masih kosong. <a href="/user/menu.html" style="color:var(--blue);font-weight:600;">Pilih menu dulu &rarr;</a>
          </div>`;
        summaryListEl.innerHTML = `<div class="sum-row"><span>Belum ada item</span><span>Rp0</span></div>`;
        return;
      }

      listEl.innerHTML = itemsKeranjang
        .map(
          (it) => `
          <div class="co-item">
            <img src="${escapeHtml(it.gambar || PLACEHOLDER_IMG)}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(it.nama_produk)}">
            <div class="co-item__info">
              <h3>${escapeHtml(it.nama_produk)}</h3>
              <p>Siap disajikan hangat di kantin.</p>
              <span class="unit-price">${formatRupiah(it.harga)} / porsi</span>
            </div>
            <div class="qty-pill">
              <button type="button" onclick="NYAM_USER.ubahQtyCheckout(${it.id_detail_keranjang}, ${Number(it.jumlah) - 1})">&minus;</button>
              <span>${it.jumlah}</span>
              <button type="button" onclick="NYAM_USER.ubahQtyCheckout(${it.id_detail_keranjang}, ${Number(it.jumlah) + 1})">+</button>
            </div>
            <div class="co-item__sub">${formatRupiah(it.subtotal)}</div>
            <button type="button" class="co-item__del" title="Hapus" onclick="NYAM_USER.hapusItemCheckout(${it.id_detail_keranjang})">&#128465;</button>
          </div>
        `
        )
        .join('');

      summaryListEl.innerHTML = itemsKeranjang
        .map(
          (it) => `
          <div class="sum-row">
            <span>${it.jumlah}&times; ${escapeHtml(it.nama_produk)}</span>
            <strong>${formatRupiah(it.subtotal)}</strong>
          </div>
        `
        )
        .join('');
    };

    this.ubahQtyCheckout = async (idDetail, qtyBaru) => {
      try {
        if (qtyBaru <= 0) {
          await apiFetch(`/api/keranjang/${idDetail}`, { method: 'DELETE' });
        } else {
          await apiFetch(`/api/keranjang/${idDetail}`, {
            method: 'PUT',
            body: JSON.stringify({ jumlah: qtyBaru })
          });
        }
        await muatKeranjang();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    this.hapusItemCheckout = async (idDetail) => {
      try {
        await apiFetch(`/api/keranjang/${idDetail}`, { method: 'DELETE' });
        await muatKeranjang();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    if (btnPesan) {
      btnPesan.addEventListener('click', async () => {
        if (itemsKeranjang.length === 0) return;
        btnPesan.disabled = true;
        btnPesan.textContent = 'Mengirim ke kantin...';

        const catatanUser = catatanInput ? catatanInput.value.trim() : '';
        const catatanGabung = catatanUser
          ? `Ambil ${waktuAmbilTerpilih} · ${catatanUser}`
          : `Ambil ${waktuAmbilTerpilih}`;

        try {
          const resCheckout = await apiFetch('/api/pesanan/checkout', {
            method: 'POST',
            body: JSON.stringify({ catatan: catatanGabung })
          });

          const idPesanan = resCheckout.data.id_pesanan;

          // Buat record pembayaran tunai di kantin agar langsung masuk antrean pengelola kantin
          await apiFetch(`/api/pembayaran/${idPesanan}`, {
            method: 'POST',
            body: JSON.stringify({ metode: 'tunai' })
          });

          window.location.href = `/user/sukses.html?id=${idPesanan}`;
        } catch (err) {
          showToast(err.message, 'error');
          btnPesan.disabled = false;
          btnPesan.innerHTML = 'Pesan Sekarang &rarr;';
        }
      });
    }

    await muatKeranjang();
  }

  // ==========================================================
  // HALAMAN: PESANAN BERHASIL (sukses.html)
  // ==========================================================
  async function initSuksesPage() {
    if (!getToken()) {
      window.location.href = '/user/login.html';
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const idPesanan = params.get('id');
    const kodeEl = document.getElementById('tiketKodePesanan');
    const subInfoEl = document.getElementById('tiketSubInfo');
    const itemsEl = document.getElementById('tiketItemList');
    const totalEl = document.getElementById('tiketTotalHarga');

    try {
      let targetId = idPesanan;
      if (!targetId) {
        const resList = await apiFetch('/api/pesanan/saya');
        if (resList.data && resList.data.length > 0) {
          targetId = resList.data[0].id_pesanan;
        }
      }
      if (!targetId) return;

      const res = await apiFetch(`/api/pesanan/saya/${targetId}`);
      const p = res.pesanan;
      const detail = res.detail || [];

      if (kodeEl) kodeEl.textContent = p.kode_pesanan;
      if (subInfoEl) {
        subInfoEl.textContent = `Nomor antreanmu · ${p.catatan || 'Ambil di Kantin'}`;
      }
      if (totalEl) totalEl.textContent = formatRupiah(p.total_harga);
      if (itemsEl) {
        itemsEl.innerHTML = detail
          .map(
            (d) => `
            <div class="ticket-row">
              <span>${d.jumlah}&times; ${escapeHtml(d.nama_produk)}</span>
              <strong>${formatRupiah(d.subtotal)}</strong>
            </div>
          `
          )
          .join('');
      }
    } catch (err) {
      console.error(err);
    }
  }

  // ==========================================================
  // HALAMAN: PESANAN SAYA (pesanan.html)
  // ==========================================================
  async function initPesananPage() {
    if (!getToken()) {
      window.location.href = '/user/login.html';
      return;
    }

    const aktifCardEl = document.getElementById('pesananAktifContainer');
    const riwayatListEl = document.getElementById('riwayatPesananList');
    const pillAktifEl = document.getElementById('pillTabAktif');
    const pillRiwayatEl = document.getElementById('pillTabRiwayat');

    const muatSemua = async () => {
      try {
        const res = await apiFetch('/api/pesanan/saya');
        const semua = res.data || [];

        const aktifList = semua.filter((x) =>
          ['menunggu_pembayaran', 'menunggu_konfirmasi', 'diproses', 'siap_diambil'].includes(x.status)
        );
        const selesaiList = semua.filter((x) => ['selesai', 'dibatalkan'].includes(x.status));

        if (pillAktifEl) pillAktifEl.textContent = `Aktif · ${aktifList.length}`;

        // Render Riwayat di sisi kanan
        if (riwayatListEl) {
          if (selesaiList.length === 0) {
            riwayatListEl.innerHTML = `<div class="text-muted-sm">Belum ada riwayat pesanan selesai.</div>`;
          } else {
            const detailRiwayat = await Promise.all(
              selesaiList.slice(0, 6).map((r) => apiFetch(`/api/pesanan/saya/${r.id_pesanan}`).catch(() => null))
            );
            riwayatListEl.innerHTML = selesaiList
              .slice(0, 6)
              .map((r, idx) => {
                const det = detailRiwayat[idx]?.detail || [];
                const ringkas = det.map((d) => d.nama_produk).join(', ') || 'Pesanan Kantin';
                const isBatal = r.status === 'dibatalkan';
                return `
                  <div class="hist-row">
                    <img src="${PLACEHOLDER_IMG}" alt="">
                    <div class="hist-row__info">
                      <div class="hist-row__code">#${escapeHtml(r.kode_pesanan)}</div>
                      <div class="hist-row__items">${escapeHtml(ringkas)}</div>
                      <div class="hist-row__time">${formatTanggalPendek(r.tanggal_pesanan)}</div>
                    </div>
                    <div class="hist-row__right">
                      <div class="hist-row__price">${formatRupiah(r.total_harga)}</div>
                      <span class="hist-badge ${isBatal ? 'is-cancel' : ''}">${isBatal ? 'DIBATALKAN' : 'SELESAI'}</span>
                    </div>
                  </div>
                `;
              })
              .join('');
          }
        }

        // Render Pesanan Aktif Utama di kiri
        if (aktifList.length === 0) {
          aktifCardEl.innerHTML = `
            <div class="empty-box">
              Tidak ada pesanan aktif saat ini. <a href="/user/menu.html" style="color:var(--blue);font-weight:600;">Pesan makanan sekarang &rarr;</a>
            </div>
          `;
          return;
        }

        const utama = aktifList[0];
        const resDetail = await apiFetch(`/api/pesanan/saya/${utama.id_pesanan}`);
        const items = resDetail.detail || [];

        const stepMap = {
          menunggu_pembayaran: 1,
          menunggu_konfirmasi: 1,
          diproses: 2,
          siap_diambil: 3,
          selesai: 4
        };
        const labelMap = {
          menunggu_pembayaran: 'MENUNGGU PEMBAYARAN',
          menunggu_konfirmasi: 'DITERIMA KANTIN',
          diproses: 'SEDANG DIPROSES',
          siap_diambil: 'SIAP DIAMBIL',
          selesai: 'SELESAI'
        };
        const currentStep = stepMap[utama.status] || 1;

        aktifCardEl.innerHTML = `
          <div class="active-order-card">
            <div class="active-order-head">
              <div>
                <div class="small-label">PESANAN AKTIF</div>
                <div class="big-code">#${escapeHtml(utama.kode_pesanan)}</div>
                <div class="sub-time">Dipesan ${formatJam(utama.tanggal_pesanan)} · ${escapeHtml(utama.catatan || 'Ambil di kantin')}</div>
              </div>
              <span class="status-sticker">${labelMap[utama.status] || 'DIPROSES'}</span>
            </div>

            <div class="stepper-track">
              <div class="step-node ${currentStep >= 1 ? 'is-done' : ''}">
                <div class="step-dot">${currentStep > 1 ? '&#10003;' : ''}</div>
                <span>Diterima</span>
              </div>
              <div class="step-line ${currentStep >= 2 ? 'is-done' : ''}"></div>
              <div class="step-node ${currentStep === 2 ? 'is-current' : currentStep > 2 ? 'is-done' : ''}">
                <div class="step-dot">${currentStep > 2 ? '&#10003;' : ''}</div>
                <span>Diproses</span>
              </div>
              <div class="step-line ${currentStep >= 3 ? 'is-done' : ''}"></div>
              <div class="step-node ${currentStep === 3 ? 'is-current' : currentStep > 3 ? 'is-done' : ''}">
                <div class="step-dot">${currentStep > 3 ? '&#10003;' : ''}</div>
                <span>Siap Diambil</span>
              </div>
              <div class="step-line ${currentStep >= 4 ? 'is-done' : ''}"></div>
              <div class="step-node ${currentStep >= 4 ? 'is-done' : ''}">
                <div class="step-dot"></div>
                <span>Selesai</span>
              </div>
            </div>

            <div class="active-items">
              ${items
                .map(
                  (it) => `
                  <div class="active-item-row">
                    <div>
                      <strong>${escapeHtml(it.nama_produk)}</strong>
                      <span>${it.jumlah} porsi</span>
                    </div>
                    <strong>${formatRupiah(it.subtotal)}</strong>
                  </div>
                `
                )
                .join('')}
            </div>

            <div class="pay-banner">
              <div>
                <strong>Bayar di kantin</strong>
                <p>Tunjukkan nomor #${escapeHtml(utama.kode_pesanan)} saat mengambil.</p>
              </div>
              <div class="pay-banner__total">
                <span>TOTAL</span>
                <strong>${formatRupiah(utama.total_harga)}</strong>
              </div>
            </div>
          </div>
        `;
      } catch (err) {
        console.error(err);
      }
    };

    if (pillRiwayatEl) {
      pillRiwayatEl.addEventListener('click', () => {
        riwayatListEl?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    await muatSemua();
    // Auto-refresh setiap 10 detik agar status dari Pengelola Kantin langsung terupdate
    setInterval(muatSemua, 10000);
  }

  // ==========================================================
  // HALAMAN: NOTIFIKASI (notifikasi.html)
  // ==========================================================
  async function initNotifikasiPage() {
    if (!getToken()) {
      window.location.href = '/user/login.html';
      return;
    }

    const listEl = document.getElementById('notifikasiListContainer');
    const btnReadAll = document.getElementById('btnTandaiSemuaDibaca');

    const muatNotif = async () => {
      try {
        const res = await apiFetch('/api/notifikasi');
        const daftar = res.data || [];

        if (daftar.length === 0) {
          listEl.innerHTML = `<div class="empty-box">Belum ada notifikasi terbaru untuk akunmu.</div>`;
          return;
        }

        listEl.innerHTML = daftar
          .map((n) => {
            const unread = Number(n.sudah_dibaca) === 0;
            return `
              <div class="notif-row ${unread ? 'is-unread' : ''}" onclick="NYAM_USER.bacaNotif(${n.id_notifikasi})">
                <div class="notif-icon">&#10003;</div>
                <div class="notif-body">
                  <h4>${escapeHtml(n.judul)}</h4>
                  <p>${escapeHtml(n.pesan)}</p>
                  <span>${formatTanggalPendek(n.dibuat_pada)}</span>
                </div>
                ${unread ? '<span class="notif-unread-dot"></span>' : ''}
              </div>
            `;
          })
          .join('');
      } catch (err) {
        console.error(err);
      }
    };

    this.bacaNotif = async (idNotif) => {
      try {
        await apiFetch(`/api/notifikasi/${idNotif}/baca`, { method: 'PUT' });
        await muatNotif();
      } catch (err) {
        console.error(err);
      }
    };

    if (btnReadAll) {
      btnReadAll.addEventListener('click', async () => {
        try {
          await apiFetch('/api/notifikasi/baca-semua', { method: 'PUT' });
          showToast('Semua notifikasi ditandai sudah dibaca.', 'success');
          await muatNotif();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    }

    await muatNotif();
  }

  return {
    initNavbar,
    initMenuPage,
    initDetailPage,
    initCheckoutPage,
    initSuksesPage,
    initPesananPage,
    initNotifikasiPage,
    tambahLangsung: (id) => tambahKeKeranjang(id, 1),
    klikFavorit(btn, id) {
      const loved = toggleFavorit(id);
      btn.classList.toggle('is-loved', loved);
      btn.innerHTML = loved ? '&#9829;' : '&#9825;';
    }
  };
})();

document.addEventListener('DOMContentLoaded', async () => {
  await NYAM_USER.initNavbar();
  const page = document.body.dataset.page;
  if (page === 'menu') NYAM_USER.initMenuPage();
  if (page === 'detail') NYAM_USER.initDetailPage();
  if (page === 'checkout') NYAM_USER.initCheckoutPage();
  if (page === 'sukses') NYAM_USER.initSuksesPage();
  if (page === 'pesanan') NYAM_USER.initPesananPage();
  if (page === 'notifikasi') NYAM_USER.initNotifikasiPage();
});