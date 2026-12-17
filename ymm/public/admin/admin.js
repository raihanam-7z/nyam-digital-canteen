/**
 * NYAM! — Controller Panel Admin (Kelola Akun & Laporan Tidak Membayar)
 */
(() => {
  'use strict';

  const AVATAR_CLASSES = ['av-blue', 'av-amber', 'av-green', 'av-pink', 'av-purple'];

  function getToken() {
    return localStorage.getItem('token');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRupiah(angka) {
    return 'Rp' + Number(angka || 0).toLocaleString('id-ID');
  }

  function getInitials(nama) {
    const parts = String(nama || 'U').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatUsername(email) {
    if (!email) return '@user';
    return '@' + String(email).split('@')[0];
  }

  function showToast(msg, tipe = 'info') {
    const lama = document.querySelector('.nyam-toast');
    if (lama) lama.remove();
    const el = document.createElement('div');
    el.className = `nyam-toast ${tipe === 'error' ? 'is-error' : tipe === 'success' ? 'is-success' : ''}`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  async function apiAdmin(url, options = {}) {
    const token = getToken();
    if (!token) {
      window.location.href = '/user/login.html';
      throw new Error('Belum login');
    }

    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));

    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('pengguna');
      window.location.href = '/user/login.html';
      throw new Error('Akses ditolak');
    }
    if (!res.ok || data.berhasil === false) {
      throw new Error(data.pesan || 'Gagal memproses permintaan');
    }
    return data;
  }

  async function initAdminShell() {
    try {
      const res = await apiAdmin('/api/profil/saya');
      const u = res.pengguna;
      if (u.role !== 'admin') {
        window.location.href = '/user/login.html';
        return;
      }
      const namaTop = document.getElementById('adminNamaTopbar');
      if (namaTop) namaTop.textContent = u.nama || 'Admin NYAM';
    } catch {
      // Sudah redirect ke login
    }

    document.getElementById('btnAdminLogout')?.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('pengguna');
      window.location.href = '/user/login.html';
    });
  }

  // ==========================================================
  // HALAMAN 1: KELOLA AKUN (public/admin/index.html)
  // ==========================================================
  async function initKelolaAkun() {
    const tbody = document.getElementById('tabelKelolaAkunBody');
    const searchInput = document.getElementById('searchAkunInput');
    const modal = document.getElementById('modalAkun');
    const formAkun = document.getElementById('formAkunAdmin');

    let semuaAkun = [];
    let activeRole = 'semua';
    let keyword = '';

    const renderTabel = () => {
      const list = semuaAkun.filter((u) => {
        const matchRole = activeRole === 'semua' || u.role === activeRole;
        const q = keyword.toLowerCase();
        const matchText =
          String(u.nama || '').toLowerCase().includes(q) ||
          String(u.email || '').toLowerCase().includes(q);
        return matchRole && matchText;
      });

      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:28px;">Tidak ada akun yang cocok.</td></tr>`;
        return;
      }

      tbody.innerHTML = list
        .map((u, idx) => {
          const avClass = AVATAR_CLASSES[idx % AVATAR_CLASSES.length];
          const isAktif = u.status === 'aktif' || u.is_active === 1 || u.status === undefined;
          const labelPeran =
            u.role === 'admin' ? 'ADMIN' : u.role === 'penjual' ? 'PENGELOLA' : 'PELANGGAN';
          const terakhirMasuk = u.terakhir_masuk
            ? new Date(u.terakhir_masuk).toLocaleString('id-ID', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              })
            : 'Hari ini · 08.00';

          return `
            <tr>
              <td>
                <div class="user-info">
                  <div class="avatar-init ${avClass}">${getInitials(u.nama)}</div>
                  <div>
                    <strong>${escapeHtml(u.nama)}</strong>
                    <span>${escapeHtml(formatUsername(u.email))}</span>
                  </div>
                </div>
              </td>
              <td><span class="role-tag ${escapeHtml(u.role)}">${labelPeran}</span></td>
              <td class="time-muted">${escapeHtml(terakhirMasuk)}</td>
              <td>
                <div class="switch-wrap" data-toggle-id="${u.id_pengguna}" data-aktif="${isAktif ? '1' : '0'}">
                  <button type="button" class="switch-pill ${isAktif ? 'is-on' : ''}" aria-label="Ubah status"></button>
                  <span class="switch-label ${isAktif ? '' : 'is-off'}">${isAktif ? 'Aktif' : 'Nonaktif'}</span>
                </div>
              </td>
              <td>
                <div class="icon-actions">
                  <button type="button" class="act-box act-blue" title="Edit Akun" data-edit-id="${u.id_pengguna}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button type="button" class="act-box act-yellow" title="Reset Password" data-reset-id="${u.id_pengguna}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
                  </button>
                  <button type="button" class="act-box act-red" title="Hapus Akun" data-del-id="${u.id_pengguna}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          `;
        })
        .join('');

      // Toggle Aktif / Nonaktif
      tbody.querySelectorAll('[data-toggle-id]').forEach((el) => {
        el.addEventListener('click', async () => {
          const id = el.dataset.toggleId;
          const statusBaru = el.dataset.aktif === '1' ? 'nonaktif' : 'aktif';
          try {
            await apiAdmin(`/api/admin/pengguna/${id}/status`, {
              method: 'PUT',
              body: JSON.stringify({ status: statusBaru })
            });
            showToast(`Status akun diubah menjadi ${statusBaru}.`, 'success');
            await muatAkun();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });

      // Edit Akun
      tbody.querySelectorAll('[data-edit-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const u = semuaAkun.find((x) => String(x.id_pengguna) === btn.dataset.editId);
          if (!u) return;
          document.getElementById('modalAkunTitle').textContent = 'Edit Akun Pengguna';
          document.getElementById('editUserId').value = u.id_pengguna;
          document.getElementById('fieldNama').value = u.nama;
          document.getElementById('fieldEmail').value = u.email;
          document.getElementById('fieldRole').value = u.role;
          document.getElementById('fieldPassword').value = '';
          document.getElementById('fieldPassword').required = false;
          document.getElementById('labelPassword').textContent = 'Password Baru (Kosongkan jika tidak diubah)';
          modal.hidden = false;
        });
      });

      // Reset Password
      tbody.querySelectorAll('[data-reset-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const passBaru = prompt('Masukkan password baru untuk akun ini (minimal 6 karakter):');
          if (!passBaru || passBaru.length < 6) {
            if (passBaru !== null) showToast('Password minimal 6 karakter.', 'error');
            return;
          }
          try {
            await apiAdmin(`/api/admin/pengguna/${btn.dataset.resetId}`, {
              method: 'PUT',
              body: JSON.stringify({ password: passBaru })
            });
            showToast('Password akun berhasil direset!', 'success');
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });

      // Hapus Akun
      tbody.querySelectorAll('[data-del-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Yakin ingin menghapus akun ini secara permanen?')) return;
          try {
            await apiAdmin(`/api/admin/pengguna/${btn.dataset.delId}`, { method: 'DELETE' });
            showToast('Akun berhasil dihapus.', 'success');
            await muatAkun();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    };

    const muatAkun = async () => {
      try {
        const res = await apiAdmin('/api/admin/pengguna');
        semuaAkun = res.data || [];

        const total = semuaAkun.length;
        const pembeli = semuaAkun.filter((x) => x.role === 'pembeli').length;
        const penjual = semuaAkun.filter((x) => x.role === 'penjual').length;
        const admin = semuaAkun.filter((x) => x.role === 'admin').length;

        document.getElementById('subtitleTotalAkun').textContent = `${total} akun terdaftar · atur peran dan status akses`;
        document.getElementById('cntSemua').textContent = total;
        document.getElementById('cntPembeli').textContent = pembeli;
        document.getElementById('cntPenjual').textContent = penjual;
        document.getElementById('cntAdmin').textContent = admin;

        renderTabel();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    document.querySelectorAll('#roleFilterTabs .tab-pill').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#roleFilterTabs .tab-pill').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        activeRole = tab.dataset.role;
        renderTabel();
      });
    });

    searchInput?.addEventListener('input', (e) => {
      keyword = e.target.value;
      renderTabel();
    });

    document.getElementById('btnBukaModalTambah')?.addEventListener('click', () => {
      formAkun.reset();
      document.getElementById('editUserId').value = '';
      document.getElementById('modalAkunTitle').textContent = 'Tambah Akun Baru';
      document.getElementById('fieldPassword').required = true;
      document.getElementById('labelPassword').textContent = 'Password';
      modal.hidden = false;
    });

    document.getElementById('btnTutupModalAkun')?.addEventListener('click', () => { modal.hidden = true; });
    document.getElementById('btnBatalModalAkun')?.addEventListener('click', () => { modal.hidden = true; });

    formAkun?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const idEdit = document.getElementById('editUserId').value;
      const payload = {
        nama: document.getElementById('fieldNama').value.trim(),
        email: document.getElementById('fieldEmail').value.trim(),
        role: document.getElementById('fieldRole').value
      };
      const pass = document.getElementById('fieldPassword').value;
      if (pass) payload.password = pass;

      try {
        if (idEdit) {
          await apiAdmin(`/api/admin/pengguna/${idEdit}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
          showToast('Perubahan akun disimpan!', 'success');
        } else {
          await apiAdmin('/api/admin/pengguna', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          showToast('Akun baru berhasil ditambahkan!', 'success');
        }
        modal.hidden = true;
        await muatAkun();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    await muatAkun();
  }

  // ==========================================================
  // HALAMAN 2: LAPORAN · TIDAK MEMBAYAR (public/admin/laporan.html)
  // ==========================================================
  async function initLaporan() {
    const tbody = document.getElementById('tabelLaporanBermasalahBody');
    let periode = 'minggu';

    const muatLaporan = async () => {
      try {
        const res = await apiAdmin(`/api/admin/laporan?periode=${periode}`);
        const kpi = res.kpi || {};
        const akunList = res.data || [];

        document.getElementById('kpiPesananTidakDibayar').textContent = kpi.pesanan_tidak_dibayar ?? 0;
        document.getElementById('kpiAkunTerkait').textContent = kpi.akun_terkait ?? akunList.length;
        document.getElementById('kpiNilaiTidakTerbayar').textContent = formatRupiah(kpi.nilai_tidak_terbayar ?? 0);
        document.getElementById('kpiAkunNonaktif').textContent = kpi.akun_dinonaktifkan ?? 0;

        if (akunList.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:28px;">Tidak ada laporan pelanggaran pada periode ini.</td></tr>`;
          return;
        }

        tbody.innerHTML = akunList
          .map((item, idx) => {
            const avClass = AVATAR_CLASSES[idx % AVATAR_CLASSES.length];
            const jumlah = Number(item.jumlah_kejadian || 1);
            const isNonaktif = item.status_akun === 'nonaktif' || jumlah >= 3;
            const chipClass = isNonaktif
              ? 'chip-nonaktif'
              : jumlah === 2
              ? 'chip-peringatan'
              : 'chip-dipantau';
            const chipLabel = isNonaktif ? 'NONAKTIF' : jumlah === 2 ? 'PERINGATAN' : 'DIPANTAU';

            const dots = [1, 2, 3]
              .map((n) => `<span class="s-dot ${n <= jumlah ? 'is-hit' : ''}"></span>`)
              .join('');

            return `
              <tr>
                <td>
                  <div class="user-info">
                    <div class="avatar-init ${avClass}">${getInitials(item.nama)}</div>
                    <div>
                      <strong>${escapeHtml(item.nama)}</strong>
                      <span>${escapeHtml(formatUsername(item.email))}</span>
                    </div>
                  </div>
                </td>
                <td class="bad-orders">
                  <strong>${jumlah} pesanan</strong>
                  <span>${escapeHtml(item.daftar_kode || '-')}</span>
                </td>
                <td class="nilai-merah">${formatRupiah(item.total_nilai)}</td>
                <td>
                  <div class="strike-dots">
                    ${dots}
                    <span style="margin-left:4px;">${Math.min(jumlah, 3)}/3</span>
                  </div>
                </td>
                <td><span class="status-chip ${chipClass}">${chipLabel}</span></td>
                <td>
                  <div class="icon-actions">
                    <button type="button" class="act-box act-yellow" title="Kirim Peringatan" data-warn-id="${item.id_pengguna}">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    </button>
                    <button type="button" class="act-box act-red" title="Nonaktifkan Akun" data-ban-id="${item.id_pengguna}">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `;
          })
          .join('');

        tbody.querySelectorAll('[data-warn-id]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            try {
              await apiAdmin(`/api/admin/laporan/${btn.dataset.warnId}/peringatan`, { method: 'POST' });
              showToast('Notifikasi peringatan dikirim ke pengguna.', 'success');
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        });

        tbody.querySelectorAll('[data-ban-id]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!confirm('Nonaktifkan akun ini karena pelanggaran tidak membayar?')) return;
            try {
              await apiAdmin(`/api/admin/pengguna/${btn.dataset.banId}/status`, {
                method: 'PUT',
                body: JSON.stringify({ status: 'nonaktif' })
              });
              showToast('Akun berhasil dinonaktifkan.', 'success');
              await muatLaporan();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    document.querySelectorAll('#periodeFilterTabs .tab-pill').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#periodeFilterTabs .tab-pill').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        periode = tab.dataset.periode;
        muatLaporan();
      });
    });

    await muatLaporan();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await initAdminShell();
    const page = document.body.dataset.adminPage;
    if (page === 'akun') await initKelolaAkun();
    if (page === 'laporan') await initLaporan();
  });
})();