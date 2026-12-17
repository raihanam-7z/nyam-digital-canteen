/**
 * NYAM! Pengelola Kantin — Controller Frontend Terpusat
 */

const NYAM_PENJUAL = {
  PLACEHOLDER_IMG:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='16' fill='%23eff6ff'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' font-weight='bold' fill='%230066ff'%3ENYAM!%3C/text%3E%3C/svg%3E",

  getToken() {
    return localStorage.getItem('token');
  },

  formatRupiah(angka) {
    return 'Rp' + Number(angka || 0).toLocaleString('id-ID');
  },

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  showToast(pesan, tipe = 'success') {
    let container = document.getElementById('nyamToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'nyamToastContainer';
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      container.style.zIndex = '1100';
      document.body.appendChild(container);
    }

    const bgClass =
      tipe === 'danger'
        ? 'text-bg-danger'
        : tipe === 'warning'
        ? 'text-bg-warning'
        : 'text-bg-primary';

    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center ${bgClass} border-0 rounded-4 shadow`;
    toastEl.setAttribute('role', 'alert');
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body fw-semibold">${this.escapeHtml(pesan)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    `;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  },

  async apiFetch(url, options = {}) {
    const token = this.getToken();
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(url, { ...options, headers });
    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('token');
      window.location.href = '/user/login.html';
      throw new Error('Sesi berakhir. Silakan login kembali.');
    }

    const data = await response.json();
    if (!response.ok || data.berhasil === false) {
      throw new Error(data.pesan || 'Terjadi kesalahan pada server.');
    }
    return data;
  },

  // ========================================
  // INISIALISASI HEADER PROFIL & LOGOUT
  // ========================================
  async initLayout() {
    if (!this.getToken()) {
      window.location.href = '/user/login.html';
      return null;
    }

    const btnKeluar = document.getElementById('btnKeluar');
    if (btnKeluar) {
      btnKeluar.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('token');
        window.location.href = '/user/login.html';
      });
    }

    try {
      const res = await this.apiFetch('/api/profil/saya');
      const user = res.pengguna;

      if (!['penjual', 'admin'].includes(user.role)) {
        window.location.href = '/user/index.html';
        return null;
      }

      const namaEl = document.getElementById('headerNamaPengguna');
      const roleEl = document.getElementById('headerRolePengguna');
      if (namaEl) namaEl.textContent = user.nama;
      if (roleEl) {
        roleEl.textContent =
          user.role === 'admin' ? 'Admin Kantin' : 'Pengelola Kantin';
      }

      this.muatNotifikasi();
      return user;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  async muatNotifikasi() {
    const badgeEl = document.getElementById('notifBadgeCount');
    const listEl = document.getElementById('notifListContainer');
    if (!badgeEl && !listEl) return;

    try {
      const res = await this.apiFetch('/api/notifikasi');
      const belumDibaca = Number(res.jumlah_belum_dibaca || 0);
      if (badgeEl) {
        badgeEl.textContent = belumDibaca;
        badgeEl.classList.toggle('d-none', belumDibaca === 0);
      }

      if (listEl) {
        if (!res.data || res.data.length === 0) {
          listEl.innerHTML =
            '<div class="text-center text-muted py-4 small">Belum ada notifikasi.</div>';
          return;
        }

        listEl.innerHTML = res.data
          .map(
            (n) => `
          <div class="p-3 rounded-4 mb-2 border ${
            n.sudah_dibaca ? 'bg-white' : 'bg-light border-primary'
          }">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div class="fw-bold small">${this.escapeHtml(n.judul)}</div>
                <div class="text-muted" style="font-size: 12.5px;">${this.escapeHtml(
                  n.pesan
                )}</div>
              </div>
              <div class="d-flex gap-1">
                ${
                  !n.sudah_dibaca
                    ? `<button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-2 py-0" onclick="NYAM_PENJUAL.tandaiNotifDibaca(${n.id_notifikasi})">Baca</button>`
                    : ''
                }
                <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-2 py-0" onclick="NYAM_PENJUAL.hapusNotif(${
                  n.id_notifikasi
                })">&times;</button>
              </div>
            </div>
          </div>
        `
          )
          .join('');
      }
    } catch (err) {
      console.error('Notifikasi:', err);
    }
  },

  async tandaiNotifDibaca(id) {
    try {
      await this.apiFetch(`/api/notifikasi/${id}/baca`, { method: 'PUT' });
      this.muatNotifikasi();
    } catch (err) {
      this.showToast(err.message, 'danger');
    }
  },

  async tandaiSemuaNotifDibaca() {
    try {
      await this.apiFetch('/api/notifikasi/baca-semua', { method: 'PUT' });
      this.muatNotifikasi();
      this.showToast('Semua notifikasi ditandai dibaca.');
    } catch (err) {
      this.showToast(err.message, 'danger');
    }
  },

  async hapusNotif(id) {
    try {
      await this.apiFetch(`/api/notifikasi/${id}`, { method: 'DELETE' });
      this.muatNotifikasi();
    } catch (err) {
      this.showToast(err.message, 'danger');
    }
  },

  // ========================================
  // HALAMAN 1: KELOLA MENU
  // ========================================
  async initKelolaMenu() {
    const tbody = document.getElementById('tbodyMenu');
    if (!tbody) return;

    let semuaProduk = [];
    let kategoriAktif = 'semua';
    let kataKunci = '';

    const subtextEl = document.getElementById('menuSubtext');
    const filterContainer = document.getElementById('filterKategoriContainer');
    const inputCari = document.getElementById('inputCariMenu');

    const renderTabel = () => {
      const hasil = semuaProduk.filter((p) => {
        const cocokKat =
          kategoriAktif === 'semua' ||
          String(p.id_kategori) === String(kategoriAktif);
        const cocokNama = p.nama_produk
          .toLowerCase()
          .includes(kataKunci.toLowerCase());
        return cocokKat && cocokNama;
      });

      const jumlahTampil = semuaProduk.filter(
        (p) => p.status !== 'nonaktif'
      ).length;
      if (subtextEl) {
        subtextEl.textContent = `${jumlahTampil} menu tampil di halaman pelanggan`;
      }

      if (hasil.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" class="text-center text-muted py-5">
              Belum ada data menu yang sesuai. Klik <strong>+ Tambah Menu</strong> untuk menambahkan.
            </td>
          </tr>`;
        return;
      }

      tbody.innerHTML = hasil
        .map((p) => {
          const aktif = p.status !== 'nonaktif';
          const imgSrc = p.gambar || this.PLACEHOLDER_IMG;
          return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-3">
                <img src="${this.escapeHtml(imgSrc)}" onerror="this.src='${
            this.PLACEHOLDER_IMG
          }'" alt="${this.escapeHtml(p.nama_produk)}" class="menu-thumb">
                <div>
                  <div class="fw-bold">${this.escapeHtml(p.nama_produk)}</div>
                  <small class="text-muted">Stok: ${Number(p.stok)}</small>
                </div>
              </div>
            </td>
            <td><span class="badge-kat">${this.escapeHtml(
              p.nama_kategori || 'Tanpa Kategori'
            )}</span></td>
            <td class="fw-bold">${this.formatRupiah(p.harga)}</td>
            <td>
              <div class="form-check form-switch d-flex align-items-center gap-2 m-0">
                <input class="form-check-input" type="checkbox" ${
                  aktif ? 'checked' : ''
                } onchange="NYAM_PENJUAL.toggleStatusMenu(${
            p.id_produk
          }, this.checked)">
                <span class="tampil-label ${aktif ? '' : 'off'}">${
            aktif ? 'Tampil' : 'Disembunyikan'
          }</span>
              </div>
            </td>
            <td>
              <div class="d-flex gap-2">
                <a href="ubah-menu.html?id=${
                  p.id_produk
                }" class="btn-icon-box box-edit" title="Edit"><i class="bi bi-pencil"></i></a>
                <button type="button" class="btn-icon-box box-del" title="Hapus" onclick="NYAM_PENJUAL.hapusMenu(${
                  p.id_produk
                }, '${this.escapeHtml(
            p.nama_produk
          )}')"><i class="bi bi-trash"></i></button>
              </div>
            </td>
          </tr>
        `;
        })
        .join('');
    };

    const muatData = async () => {
      try {
        const [resKat, resProd] = await Promise.all([
          this.apiFetch('/api/kategori'),
          this.apiFetch('/api/produk?semua=1')
        ]);

        semuaProduk = resProd.data || [];

        if (filterContainer) {
          const tombolKat = (resKat.data || [])
            .map(
              (k) =>
                `<button type="button" class="cat-pill-btn" data-kat="${
                  k.id_kategori
                }">${this.escapeHtml(k.nama_kategori)}</button>`
            )
            .join('');

          filterContainer.innerHTML = `
            <button type="button" class="cat-pill-btn active" data-kat="semua">Semua</button>
            ${tombolKat}
          `;

          filterContainer.querySelectorAll('.cat-pill-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              filterContainer
                .querySelectorAll('.cat-pill-btn')
                .forEach((b) => b.classList.remove('active'));
              btn.classList.add('active');
              kategoriAktif = btn.dataset.kat;
              renderTabel();
            });
          });
        }

        renderTabel();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    if (inputCari) {
      inputCari.addEventListener('input', (e) => {
        kataKunci = e.target.value;
        renderTabel();
      });
    }

    this.toggleStatusMenu = async (idProduk, isChecked) => {
      const target = semuaProduk.find((x) => x.id_produk === idProduk);
      if (!target) return;

      const statusBaru = isChecked
        ? Number(target.stok) === 0
          ? 'habis'
          : 'tersedia'
        : 'nonaktif';

      try {
        await this.apiFetch(`/api/produk/${idProduk}`, {
          method: 'PUT',
          body: JSON.stringify({
            id_kategori: target.id_kategori,
            nama_produk: target.nama_produk,
            deskripsi: target.deskripsi,
            harga: target.harga,
            stok: target.stok,
            status: statusBaru
          })
        });
        target.status = statusBaru;
        renderTabel();
        this.showToast(
          isChecked
            ? 'Menu ditampilkan ke pelanggan.'
            : 'Menu disembunyikan dari pelanggan.'
        );
      } catch (err) {
        this.showToast(err.message, 'danger');
        muatData();
      }
    };

    this.hapusMenu = async (idProduk, namaProduk) => {
      if (!confirm(`Hapus / nonaktifkan menu "${namaProduk}"?`)) return;
      try {
        await this.apiFetch(`/api/produk/${idProduk}`, { method: 'DELETE' });
        this.showToast('Menu berhasil dihapus.');
        muatData();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    await muatData();
  },

  // ========================================
  // HALAMAN 2: KATEGORI
  // ========================================
  async initKategori() {
    const gridEl = document.getElementById('catGrid');
    if (!gridEl) return;

    const subtextEl = document.getElementById('kategoriSubtext');
    const modalEl = document.getElementById('modalKategori');
    const modalObj = modalEl ? new bootstrap.Modal(modalEl) : null;
    const formKat = document.getElementById('formKategori');
    const inputIdKat = document.getElementById('inputIdKategori');
    const inputNamaKat = document.getElementById('inputNamaKategori');
    const inputDescKat = document.getElementById('inputDeskripsiKategori');
    const modalTitleEl = document.getElementById('modalKategoriTitle');

    const ikonMap = [
      'bi-cup-hot',
      'bi-egg-fried',
      'bi-cup-straw',
      'bi-cookie',
      'bi-basket2'
    ];

    const muatKategori = async () => {
      try {
        const res = await this.apiFetch('/api/kategori');
        const daftar = res.data || [];
        if (subtextEl) {
          subtextEl.textContent = `${daftar.length} kategori · bagian dari Kelola Menu`;
        }

        const cardsHtml = daftar
          .map((k, idx) => {
            const ikon = ikonMap[idx % ikonMap.length];
            const jml = Number(k.jumlah_produk || 0);
            return `
            <div class="cat-card">
              <div>
                <div class="cat-icon-box"><i class="bi ${ikon}"></i></div>
                <div class="cat-title">${this.escapeHtml(k.nama_kategori)}</div>
                <div class="cat-count">${jml} produk</div>
              </div>
              <div class="d-flex gap-2">
                <button type="button" class="btn-icon-box box-edit" onclick="NYAM_PENJUAL.bukaModalEditKategori(${
                  k.id_kategori
                }, '${this.escapeHtml(k.nama_kategori)}', '${this.escapeHtml(
              k.deskripsi || ''
            )}')"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn-icon-box box-del" onclick="NYAM_PENJUAL.hapusKategori(${
                  k.id_kategori
                }, '${this.escapeHtml(
              k.nama_kategori
            )}', ${jml})"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          `;
          })
          .join('');

        gridEl.innerHTML = `
          ${cardsHtml}
          <button type="button" class="cat-card-add" id="btnTambahKategoriCard">
            <div class="plus-circle-blue"><i class="bi bi-plus-lg"></i></div>
            <span class="add-cat-label">Kategori baru</span>
          </button>
        `;

        document
          .getElementById('btnTambahKategoriCard')
          .addEventListener('click', () => {
            if (modalTitleEl) modalTitleEl.textContent = 'Tambah Kategori Baru';
            inputIdKat.value = '';
            inputNamaKat.value = '';
            if (inputDescKat) inputDescKat.value = '';
            modalObj.show();
          });
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    this.bukaModalEditKategori = (id, nama, deskripsi) => {
      if (modalTitleEl) modalTitleEl.textContent = 'Ubah Kategori';
      inputIdKat.value = id;
      inputNamaKat.value = nama;
      if (inputDescKat) inputDescKat.value = deskripsi;
      modalObj.show();
    };

    this.hapusKategori = async (id, nama, jumlahProduk) => {
      if (jumlahProduk > 0) {
        this.showToast(
          'Kategori yang masih punya produk tidak bisa dihapus. Pindahkan produknya dulu.',
          'warning'
        );
        return;
      }
      if (!confirm(`Hapus kategori "${nama}"?`)) return;

      try {
        await this.apiFetch(`/api/kategori/${id}`, { method: 'DELETE' });
        this.showToast('Kategori berhasil dihapus.');
        muatKategori();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    if (formKat) {
      formKat.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = inputIdKat.value;
        const payload = {
          nama_kategori: inputNamaKat.value.trim(),
          deskripsi: inputDescKat ? inputDescKat.value.trim() : null
        };

        try {
          if (id) {
            await this.apiFetch(`/api/kategori/${id}`, {
              method: 'PUT',
              body: JSON.stringify(payload)
            });
            this.showToast('Kategori berhasil diperbarui.');
          } else {
            await this.apiFetch('/api/kategori', {
              method: 'POST',
              body: JSON.stringify(payload)
            });
            this.showToast('Kategori baru ditambahkan.');
          }
          modalObj.hide();
          muatKategori();
        } catch (err) {
          this.showToast(err.message, 'danger');
        }
      });
    }

    await muatKategori();
  },

  // ========================================
  // HALAMAN 3: TAMBAH / UBAH MENU
  // ========================================
  async initUbahMenu() {
    const formMenu = document.getElementById('formUbahMenu');
    if (!formMenu) return;

    const params = new URLSearchParams(window.location.search);
    const idProduk = params.get('id');
    const isEdit = Boolean(idProduk);

    const headingEl = document.getElementById('ubahMenuHeading');
    const subtextEl = document.getElementById('ubahMenuSubtext');
    const inputNama = document.getElementById('inputNama');
    const selectKat = document.getElementById('selectKategori');
    const inputHarga = document.getElementById('inputHarga');
    const inputStok = document.getElementById('inputStok');
    const checkTampil = document.getElementById('checkTampilMenu');
    const inputDesc = document.getElementById('inputDesc');
    const inputFoto = document.getElementById('inputFotoMenu');
    const uploadThumb = document.getElementById('uploadPreviewThumb');
    const uploadFileName = document.getElementById('uploadFileName');
    const btnSubmit = document.getElementById('btnSimpanMenu');
    const btnHapus = document.getElementById('btnHapusMenuForm');

    const prevImg = document.getElementById('prevCardImg');
    const prevTitle = document.getElementById('prevTitle');
    const prevDesc = document.getElementById('prevDesc');
    const prevPrice = document.getElementById('prevPrice');

    try {
      const resKat = await this.apiFetch('/api/kategori');
      const daftarKat = resKat.data || [];
      selectKat.innerHTML =
        `<option value="">Pilih kategori...</option>` +
        daftarKat
          .map(
            (k) =>
              `<option value="${k.id_kategori}">${this.escapeHtml(
                k.nama_kategori
              )}</option>`
          )
          .join('');
    } catch (err) {
      this.showToast(err.message, 'danger');
    }

    if (isEdit) {
      headingEl.textContent = 'Ubah Menu';
      btnSubmit.textContent = 'Simpan Perubahan';
      if (btnHapus) btnHapus.classList.remove('d-none');

      try {
        const resProd = await this.apiFetch(`/api/produk/${idProduk}?semua=1`);
        const p = resProd.data;
        subtextEl.innerHTML = `Kelola Menu &rsaquo; ${this.escapeHtml(
          p.nama_produk
        )}`;
        inputNama.value = p.nama_produk;
        selectKat.value = p.id_kategori || '';
        inputHarga.value = Number(p.harga);
        inputStok.value = Number(p.stok);
        checkTampil.checked = p.status !== 'nonaktif';
        inputDesc.value = p.deskripsi || '';

        const imgUrl = p.gambar || this.PLACEHOLDER_IMG;
        uploadThumb.src = imgUrl;
        prevImg.src = imgUrl;
        uploadFileName.textContent = p.gambar
          ? p.gambar.split('/').pop()
          : 'Belum ada foto';

        prevTitle.textContent = p.nama_produk;
        prevDesc.textContent = p.deskripsi || '-';
        prevPrice.textContent = this.formatRupiah(p.harga);
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    } else {
      headingEl.textContent = 'Tambah Menu';
      subtextEl.innerHTML = 'Kelola Menu &rsaquo; Menu Baru';
      btnSubmit.textContent = 'Simpan Menu';
      if (btnHapus) btnHapus.classList.add('d-none');
      uploadThumb.src = this.PLACEHOLDER_IMG;
      prevImg.src = this.PLACEHOLDER_IMG;
    }

    inputNama.addEventListener('input', (e) => {
      prevTitle.textContent = e.target.value || 'Nama Menu';
    });
    inputDesc.addEventListener('input', (e) => {
      prevDesc.textContent = e.target.value || '-';
    });
    inputHarga.addEventListener('input', (e) => {
      const angka = Number(String(e.target.value).replace(/\D/g, '')) || 0;
      prevPrice.textContent = this.formatRupiah(angka);
    });

    inputFoto.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      uploadFileName.textContent = file.name;
      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadThumb.src = ev.target.result;
        prevImg.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    formMenu.addEventListener('submit', async (e) => {
      e.preventDefault();

      const stokAngka = parseInt(inputStok.value, 10) || 0;
      const hargaAngka =
        Number(String(inputHarga.value).replace(/\D/g, '')) || 0;
      const statusFinal = !checkTampil.checked
        ? 'nonaktif'
        : stokAngka === 0
        ? 'habis'
        : 'tersedia';

      const formData = new FormData();
      formData.append('nama_produk', inputNama.value.trim());
      if (selectKat.value) formData.append('id_kategori', selectKat.value);
      formData.append('harga', hargaAngka);
      formData.append('stok', stokAngka);
      formData.append('deskripsi', inputDesc.value.trim());
      formData.append('status', statusFinal);
      if (inputFoto.files[0]) {
        formData.append('gambar', inputFoto.files[0]);
      }

      try {
        if (isEdit) {
          await this.apiFetch(`/api/produk/${idProduk}`, {
            method: 'PUT',
            body: formData
          });
          this.showToast('Perubahan menu berhasil disimpan!');
        } else {
          await this.apiFetch('/api/produk', {
            method: 'POST',
            body: formData
          });
          this.showToast('Menu baru berhasil ditambahkan!');
        }
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 700);
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    });

    if (btnHapus) {
      btnHapus.addEventListener('click', async () => {
        if (!isEdit) return;
        if (!confirm('Yakin ingin menghapus menu ini?')) return;
        try {
          await this.apiFetch(`/api/produk/${idProduk}`, { method: 'DELETE' });
          this.showToast('Menu berhasil dihapus.');
          setTimeout(() => {
            window.location.href = 'index.html';
          }, 600);
        } catch (err) {
          this.showToast(err.message, 'danger');
        }
      });
    }
  },

  // ========================================
  // HALAMAN 4: KELOLA STOK
  // ========================================
  async initKelolaStok() {
    const tbody = document.getElementById('tbodyStok');
    if (!tbody) return;

    const subtextEl = document.getElementById('stokSubtext');
    const alertContainer = document.getElementById('stokAlertContainer');
    let daftarProduk = [];

    const renderStok = () => {
      const habisList = daftarProduk.filter((p) => Number(p.stok) === 0);
      const menipisList = daftarProduk.filter(
        (p) => Number(p.stok) > 0 && Number(p.stok) <= 5
      );

      if (subtextEl) {
        subtextEl.textContent = `Atur jumlah stok · ${habisList.length} menu habis · ${menipisList.length} menipis`;
      }

      if (alertContainer) {
        let alertsHtml = '';
        if (habisList.length > 0) {
          const namaHabis = habisList.map((x) => x.nama_produk).join(', ');
          alertsHtml += `
            <div class="col-12 col-lg-6">
              <div class="alert-stok-habis">
                <div class="d-flex align-items-center gap-3">
                  <div class="circle-alert-icon" style="background-color: #dc2626;"><i class="bi bi-exclamation-lg"></i></div>
                  <div>
                    <div class="fw-bold" style="color: #dc2626; font-size: 14px;">Stok habis</div>
                    <div style="font-size: 12.5px; color: #475569;">${this.escapeHtml(
                      namaHabis
                    )} tidak bisa dipesan pelanggan</div>
                  </div>
                </div>
                <button type="button" class="btn-white-pill" style="color: #dc2626;" onclick="document.getElementById('row-stok-${
                  habisList[0].id_produk
                }')?.scrollIntoView({behavior:'smooth'})">Isi stok</button>
              </div>
            </div>
          `;
        }

        if (menipisList.length > 0) {
          const infoMenipis = menipisList
            .map((x) => `${x.nama_produk} tersisa ${x.stok} porsi`)
            .join(', ');
          alertsHtml += `
            <div class="col-12 col-lg-6">
              <div class="alert-stok-menipis">
                <div class="d-flex align-items-center gap-3">
                  <div class="circle-alert-icon" style="background-color: #b45309;"><i class="bi bi-exclamation-lg"></i></div>
                  <div>
                    <div class="fw-bold" style="color: #b45309; font-size: 14px;">Stok menipis</div>
                    <div style="font-size: 12.5px; color: #475569;">${this.escapeHtml(
                      infoMenipis
                    )}</div>
                  </div>
                </div>
                <button type="button" class="btn-white-pill" style="color: #b45309;" onclick="document.getElementById('row-stok-${
                  menipisList[0].id_produk
                }')?.scrollIntoView({behavior:'smooth'})">Tambah stok</button>
              </div>
            </div>
          `;
        }
        alertContainer.innerHTML = alertsHtml;
      }

      if (daftarProduk.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="5" class="text-center text-muted py-5">Belum ada produk di database.</td></tr>';
        return;
      }

      tbody.innerHTML = daftarProduk
        .map((p) => {
          const stok = Number(p.stok);
          const persen = Math.min(100, Math.round((stok / 45) * 100));
          let barColor = 'bg-success';
          let badgeClass = 'st-aman';
          let badgeText = 'AMAN';
          let numClass = '';

          if (stok === 0) {
            barColor = 'bg-danger';
            badgeClass = 'st-habis';
            badgeText = 'HABIS';
            numClass = 'text-danger';
          } else if (stok <= 5) {
            barColor = 'bg-warning';
            badgeClass = 'st-menipis';
            badgeText = 'MENIPIS';
          }

          const imgSrc = p.gambar || this.PLACEHOLDER_IMG;

          return `
          <tr id="row-stok-${p.id_produk}">
            <td>
              <div class="d-flex align-items-center gap-3">
                <img src="${this.escapeHtml(imgSrc)}" onerror="this.src='${
            this.PLACEHOLDER_IMG
          }'" alt="${this.escapeHtml(p.nama_produk)}" class="menu-thumb">
                <div>
                  <div class="fw-bold">${this.escapeHtml(p.nama_produk)}</div>
                  <small class="text-muted">${this.escapeHtml(
                    p.nama_kategori || 'Umum'
                  )}</small>
                </div>
              </div>
            </td>
            <td>
              <div class="stok-num ${numClass}">${stok}</div>
              <div class="stok-bar-bg"><div class="stok-bar-fill ${barColor}" style="width: ${persen}%;"></div></div>
            </td>
            <td>
              <div class="stepper-pill">
                <button type="button" class="btn-step" onclick="NYAM_PENJUAL.ubahStepperStok(${
                  p.id_produk
                }, -1)">&minus;</button>
                <span class="step-val" id="step-val-${
                  p.id_produk
                }">${stok}</span>
                <button type="button" class="btn-step" onclick="NYAM_PENJUAL.ubahStepperStok(${
                  p.id_produk
                }, 1)">+</button>
              </div>
            </td>
            <td><span class="status-stok ${badgeClass}">${badgeText}</span></td>
            <td><button type="button" class="btn-simpan-row" onclick="NYAM_PENJUAL.simpanStokProduk(${
              p.id_produk
            })">Simpan</button></td>
          </tr>
        `;
        })
        .join('');
    };

    const muatStok = async () => {
      try {
        const res = await this.apiFetch('/api/produk?semua=1');
        daftarProduk = res.data || [];
        renderStok();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    this.ubahStepperStok = (idProduk, delta) => {
      const span = document.getElementById(`step-val-${idProduk}`);
      if (!span) return;
      let val = parseInt(span.textContent, 10) + delta;
      if (val < 0) val = 0;
      span.textContent = val;
    };

    this.simpanStokProduk = async (idProduk) => {
      const target = daftarProduk.find((x) => x.id_produk === idProduk);
      const span = document.getElementById(`step-val-${idProduk}`);
      if (!target || !span) return;

      const stokBaru = parseInt(span.textContent, 10) || 0;
      const statusBaru =
        target.status === 'nonaktif'
          ? 'nonaktif'
          : stokBaru === 0
          ? 'habis'
          : 'tersedia';

      try {
        await this.apiFetch(`/api/produk/${idProduk}`, {
          method: 'PUT',
          body: JSON.stringify({
            id_kategori: target.id_kategori,
            nama_produk: target.nama_produk,
            deskripsi: target.deskripsi,
            harga: target.harga,
            stok: stokBaru,
            status: statusBaru
          })
        });
        target.stok = stokBaru;
        target.status = statusBaru;
        renderStok();
        this.showToast(
          `Stok ${target.nama_produk} diperbarui menjadi ${stokBaru}.`
        );
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    await muatStok();
  },

  // ========================================
  // HALAMAN 5: KELOLA PESANAN & PEMBAYARAN
  // ========================================
  async initKelolaPesanan() {
    const colBaruEl = document.getElementById('kanbanColBaru');
    if (!colBaruEl) return;

    const colDiprosesEl = document.getElementById('kanbanColDiproses');
    const colSiapEl = document.getElementById('kanbanColSiap');
    const statTotalEl = document.getElementById('statTotalPesanan');
    const statBaruEl = document.getElementById('statPesananBaru');
    const statProsesEl = document.getElementById('statPesananProses');
    const statSiapEl = document.getElementById('statPesananSiap');
    const statOmzetEl = document.getElementById('statTotalPendapatan');

    const pillBaruEl = document.getElementById('pillCountBaru');
    const pillProsesEl = document.getElementById('pillCountDiproses');
    const pillSiapEl = document.getElementById('pillCountSiap');

    const listLaporanEl = document.getElementById('listLaporanBelumBayar');
    const badgeLaporanEl = document.getElementById('badgeJumlahLaporan');

    const modalLaporEl = document.getElementById('modalLaporkan');
    const modalLaporObj = modalLaporEl
      ? new bootstrap.Modal(modalLaporEl)
      : null;

    let semuaPesanan = [];
    let pesananDilaporkanTarget = null;

    const formatJam = (tanggalStr) => {
      if (!tanggalStr) return '-';
      const d = new Date(tanggalStr);
      if (Number.isNaN(d.getTime())) return '-';
      return d.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    const inisialNama = (nama) => {
      return String(nama || 'U')
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
    };

    const renderKartuPesanan = (p, tipeKolom) => {
      const itemsHtml = (p.items || [])
        .map(
          (item) => `
          <div class="order-item-row">
            <span class="order-qty">${item.jumlah}&times;</span> ${this.escapeHtml(
            item.nama_produk
          )}
          </div>`
        )
        .join('');

      const infoMetode = p.metode_pembayaran
        ? `<span class="pay-badge-pill ${
            p.status_pembayaran === 'berhasil' ? 'pay-berhasil' : 'pay-pending'
          }">${this.escapeHtml(p.metode_pembayaran)} · ${
            p.status_pembayaran === 'berhasil' ? 'Lunas' : 'Menunggu'
          }</span>`
        : `<span class="pay-badge-pill pay-pending">Belum Bayar</span>`;

      let aksiHtml = '';
      if (tipeKolom === 'baru') {
        if (p.id_pembayaran && p.status_pembayaran === 'pending') {
          aksiHtml = `<button type="button" class="btn-order-blue" onclick="NYAM_PENJUAL.konfirmasiBayarDanProses(${p.id_pembayaran})">Konfirmasi Bayar &amp; Proses</button>`;
        } else {
          aksiHtml = `<button type="button" class="btn-order-blue" onclick="NYAM_PENJUAL.ubahStatusPesanan(${p.id_pesanan}, 'diproses')">Terima &amp; Proses</button>`;
        }
      } else if (tipeKolom === 'diproses') {
        aksiHtml = `<button type="button" class="btn-order-yellow" onclick="NYAM_PENJUAL.ubahStatusPesanan(${p.id_pesanan}, 'siap_diambil')">Tandai Siap</button>`;
      } else if (tipeKolom === 'siap') {
        aksiHtml = `
          <button type="button" class="btn-order-outline-dark" onclick="NYAM_PENJUAL.ubahStatusPesanan(${p.id_pesanan}, 'selesai')">Selesai &middot; Tunai Diterima</button>
          <button type="button" class="btn-order-outline-red" onclick="NYAM_PENJUAL.bukaModalLaporan(${p.id_pesanan})">
            <i class="bi bi-flag"></i> Laporkan Belum Bayar
          </button>
        `;
      }

      return `
        <div class="order-card">
          <div class="d-flex justify-content-between align-items-center mb-1 gap-2">
            <span class="order-id">#${this.escapeHtml(p.kode_pesanan)}</span>
            <span class="time-pill"><i class="bi bi-clock"></i> ${formatJam(
              p.tanggal_pesanan
            )}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center">
            <span class="text-muted small">${this.escapeHtml(
              p.nama_pembeli
            )} &middot; ${this.escapeHtml(p.role_pembeli || 'Siswa')}</span>
            ${infoMetode}
          </div>
          ${
            p.catatan
              ? `<div class="mt-1 small text-primary fst-italic">"${this.escapeHtml(
                  p.catatan
                )}"</div>`
              : ''
          }
          <div class="order-divider"></div>
          <div class="mb-3">${
            itemsHtml || '<div class="text-muted small">Tidak ada item</div>'
          }</div>
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="text-muted small">Total</span>
            <span class="fw-bold">${this.formatRupiah(p.total_harga)}</span>
          </div>
          ${aksiHtml}
        </div>
      `;
    };

    const renderBoard = () => {
      const baruList = semuaPesanan.filter((p) =>
        ['menunggu_pembayaran', 'menunggu_konfirmasi'].includes(p.status)
      );
      const prosesList = semuaPesanan.filter((p) => p.status === 'diproses');
      const siapList = semuaPesanan.filter((p) => p.status === 'siap_diambil');
      const selesaiList = semuaPesanan.filter((p) => p.status === 'selesai');
      const batalList = semuaPesanan.filter((p) => p.status === 'dibatalkan');

      const totalPendapatan = selesaiList.reduce(
        (acc, item) => acc + Number(item.total_harga || 0),
        0
      );

      if (statTotalEl) statTotalEl.textContent = semuaPesanan.length;
      if (statBaruEl) statBaruEl.textContent = baruList.length;
      if (statProsesEl) statProsesEl.textContent = prosesList.length;
      if (statSiapEl) statSiapEl.textContent = siapList.length;
      if (statOmzetEl)
        statOmzetEl.textContent = this.formatRupiah(totalPendapatan);

      if (pillBaruEl) pillBaruEl.textContent = baruList.length;
      if (pillProsesEl) pillProsesEl.textContent = prosesList.length;
      if (pillSiapEl) pillSiapEl.textContent = siapList.length;

      colBaruEl.innerHTML =
        baruList.length > 0
          ? baruList.map((p) => renderKartuPesanan(p, 'baru')).join('')
          : '<div class="text-center text-muted small py-4">Tidak ada pesanan baru.</div>';

      colDiprosesEl.innerHTML =
        prosesList.length > 0
          ? prosesList.map((p) => renderKartuPesanan(p, 'diproses')).join('')
          : '<div class="text-center text-muted small py-4">Belum ada pesanan diproses.</div>';

      colSiapEl.innerHTML =
        siapList.length > 0
          ? siapList.map((p) => renderKartuPesanan(p, 'siap')).join('')
          : '<div class="text-center text-muted small py-4">Belum ada pesanan siap diambil.</div>';

      if (badgeLaporanEl) {
        badgeLaporanEl.textContent = `${batalList.length} LAPORAN`;
      }
      if (listLaporanEl) {
        if (batalList.length === 0) {
          listLaporanEl.innerHTML =
            '<div class="text-muted small pt-3">Belum ada laporan belum bayar atau pesanan dibatalkan.</div>';
        } else {
          listLaporanEl.innerHTML = batalList
            .map((b, i) => {
              const ringkasItem = (b.items || [])
                .map((it) => `${it.jumlah}x ${it.nama_produk}`)
                .join(', ');
              return `
              <div class="d-flex flex-wrap justify-content-between align-items-center ${
                i < batalList.length - 1 ? 'py-3 border-bottom' : 'pt-3'
              } gap-2">
                <div class="d-flex align-items-center gap-3">
                  <div class="avatar-circle-sm" style="background-color: #fee2e2; color: #dc2626;">${inisialNama(
                    b.nama_pembeli
                  )}</div>
                  <div>
                    <div class="fw-bold" style="font-size: 14.5px;">${this.escapeHtml(
                      b.nama_pembeli
                    )}</div>
                    <div class="text-muted" style="font-size: 12px;">#${this.escapeHtml(
                      b.kode_pesanan
                    )} &middot; ${this.escapeHtml(ringkasItem || '-')}</div>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-4">
                  <span class="fw-bold text-danger">${this.formatRupiah(
                    b.total_harga
                  )}</span>
                  <span class="text-muted small">Pukul ${formatJam(
                    b.tanggal_pesanan
                  )}</span>
                  <span class="badge-status-sm" style="background-color: #fef3c7; color: #b45309;">DILAPORKAN / BATAL</span>
                </div>
              </div>
            `;
            })
            .join('');
        }
      }
    };

    const muatPesanan = async () => {
      try {
        const res = await this.apiFetch('/api/pesanan');
        semuaPesanan = res.data || [];
        renderBoard();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    this.ubahStatusPesanan = async (idPesanan, statusBaru) => {
      try {
        await this.apiFetch(`/api/pesanan/${idPesanan}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: statusBaru })
        });
        this.showToast('Status pesanan berhasil diperbarui.');
        await muatPesanan();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    this.konfirmasiBayarDanProses = async (idPembayaran) => {
      try {
        await this.apiFetch(`/api/pembayaran/${idPembayaran}/konfirmasi`, {
          method: 'PUT'
        });
        this.showToast('Pembayaran dikonfirmasi & pesanan diproses.');
        await muatPesanan();
      } catch (err) {
        this.showToast(err.message, 'danger');
      }
    };

    this.bukaModalLaporan = (idPesanan) => {
      const target = semuaPesanan.find((x) => x.id_pesanan === idPesanan);
      if (!target || !modalLaporObj) return;
      pesananDilaporkanTarget = target;

      const ringkas = (target.items || [])
        .map((it) => `${it.jumlah}× ${it.nama_produk}`)
        .join(', ');

      document.getElementById('laporAvatar').textContent = inisialNama(
        target.nama_pembeli
      );
      document.getElementById('laporNamaPembeli').textContent =
        target.nama_pembeli;
      document.getElementById('laporDetailPesanan').textContent = `#${
        target.kode_pesanan
      } · ${ringkas} · ${formatJam(target.tanggal_pesanan)}`;
      document.getElementById('laporTotalHarga').textContent =
        this.formatRupiah(target.total_harga);
      document.getElementById('inputCatatanLaporan').value = '';

      modalLaporObj.show();
    };

    const btnKirimLaporan = document.getElementById('btnKirimLaporan');
    if (btnKirimLaporan) {
      btnKirimLaporan.addEventListener('click', async () => {
        if (!pesananDilaporkanTarget) return;
        const alasanRadio = document.querySelector(
          'input[name="alasan"]:checked'
        );
        const alasanTeks = alasanRadio
          ? alasanRadio.value
          : 'Tidak membayar saat mengambil';
        const catatanTambahan = document
          .getElementById('inputCatatanLaporan')
          .value.trim();
        const catatanGabungan = catatanTambahan
          ? `${alasanTeks} (${catatanTambahan})`
          : alasanTeks;

        try {
          await this.apiFetch(
            `/api/pesanan/${pesananDilaporkanTarget.id_pesanan}/status`,
            {
              method: 'PUT',
              body: JSON.stringify({
                status: 'dibatalkan',
                catatan_laporan: catatanGabungan
              })
            }
          );
          modalLaporObj.hide();
          this.showToast(
            'Laporan dikirim ke admin & pesanan dibatalkan.',
            'warning'
          );
          await muatPesanan();
        } catch (err) {
          this.showToast(err.message, 'danger');
        }
      });
    }

    await muatPesanan();
    setInterval(muatPesanan, 15000);
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  const user = await NYAM_PENJUAL.initLayout();
  if (!user) return;

  const page = document.body.dataset.page;
  if (page === 'kelola-menu') NYAM_PENJUAL.initKelolaMenu();
  if (page === 'kategori') NYAM_PENJUAL.initKategori();
  if (page === 'ubah-menu') NYAM_PENJUAL.initUbahMenu();
  if (page === 'kelola-stok') NYAM_PENJUAL.initKelolaStok();
  if (page === 'kelola-pesanan') NYAM_PENJUAL.initKelolaPesanan();
});