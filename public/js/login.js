/* NYAM! - Login handler
 * API: POST /api/auth/login
 * Akun baru dari halaman daftar otomatis menjadi role pembeli.
 */
(() => {
    'use strict';

    const API_URL = '/api/auth/login';

    // Sesuaikan URL ini dengan lokasi halaman dashboard saat halaman role dibuat.
    const ROLE_REDIRECTS = {
        pembeli: '/user/index.html',
        penjual: '/penjual/index.html',
        admin: '/admin/index.html'
    };

    function showNotice(message, type = 'error') {
        let notice = document.getElementById('nyam-auth-notice');
        if (!notice) {
            notice = document.createElement('div');
            notice.id = 'nyam-auth-notice';
            notice.setAttribute('role', 'status');
            notice.setAttribute('aria-live', 'polite');
            Object.assign(notice.style, {
                position: 'fixed',
                top: '18px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: '99999',
                width: 'min(92vw, 440px)',
                padding: '13px 18px',
                borderRadius: '14px',
                boxShadow: '0 8px 28px rgba(0,0,0,.14)',
                fontFamily: 'Poppins, sans-serif',
                fontSize: '13px',
                lineHeight: '1.5',
                textAlign: 'center'
            });
            document.body.appendChild(notice);
        }

        notice.textContent = message;
        notice.style.background = type === 'success' ? '#e8f7ee' : '#fff0f0';
        notice.style.color = type === 'success' ? '#176b3a' : '#a52834';
        notice.style.border = type === 'success'
            ? '1px solid #b9e5c9'
            : '1px solid #f1c4c8';
    }

    function decodeToken(token) {
        try {
            const payload = token.split('.')[1];
            if (!payload) return {};
            const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
            const binary = atob(base64);
            const escaped = Array.from(binary, char =>
                '%' + char.charCodeAt(0).toString(16).padStart(2, '0')
            ).join('');
            return JSON.parse(decodeURIComponent(escaped));
        } catch (error) {
            return {};
        }
    }

    function findUser(data) {
        const candidates = [
            data?.pengguna,
            data?.user,
            data?.data?.pengguna,
            data?.data?.user,
            data?.data
        ];
        return candidates.find(item => item && typeof item === 'object') || {};
    }

    async function getRoleFromProfile(token) {
        try {
            const response = await fetch('/api/profil/saya', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!response.ok) return '';
            const profile = await response.json();
            const user = findUser(profile);
            return String(user.role || profile.role || '').toLowerCase();
        } catch (error) {
            return '';
        }
    }

    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();

        const email = form.elements.email.value.trim().toLowerCase();
        const kata_sandi = form.elements.kata_sandi.value;
        const button = form.querySelector('button[type="submit"]');
        const originalButtonHTML = button.innerHTML;

        button.disabled = true;
        button.innerHTML = '<span>Memeriksa...</span><i class="bi bi-arrow-repeat"></i>';

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, kata_sandi })
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok || data.berhasil === false || data.success === false) {
                throw new Error(data.pesan || data.message || 'Email atau password tidak sesuai.');
            }

            const token = data.token || data.data?.token;
            if (!token) {
                throw new Error(data.pesan || 'Login berhasil diproses, tetapi token tidak diterima dari server.');
            }

            const apiUser = findUser(data);
            const tokenUser = decodeToken(token);
            let role = String(
                apiUser.role || tokenUser.role || data.role || data.data?.role || ''
            ).toLowerCase();

            // Fallback: ambil role dari endpoint profil jika tidak ada di response/JWT.
            if (!role) {
                role = await getRoleFromProfile(token);
            }

            if (!['pembeli', 'penjual', 'admin'].includes(role)) {
                throw new Error('Role akun tidak dikenali. Pastikan API login mengirim role pengguna.');
            }

            const safeUser = {
                id_pengguna: apiUser.id_pengguna ?? tokenUser.id_pengguna ?? null,
                nama: apiUser.nama || tokenUser.nama || '',
                email: apiUser.email || email,
                role
            };

            // Nama key "token" dan "pengguna" dipakai agar mudah digunakan halaman lain.
            localStorage.setItem('token', token);
            localStorage.setItem('pengguna', JSON.stringify(safeUser));

            showNotice('Login berhasil. Mengalihkan ke halaman akun...', 'success');
            window.setTimeout(() => {
                window.location.replace(ROLE_REDIRECTS[role]);
            }, 350);
        } catch (error) {
            showNotice(error.message || 'Terjadi kesalahan saat login. Coba lagi.');
            button.disabled = false;
            button.innerHTML = originalButtonHTML;
        }
    });
})();
