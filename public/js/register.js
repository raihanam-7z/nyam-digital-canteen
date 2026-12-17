/* NYAM! - Register handler
 * API: POST /api/auth/register
 * Role sengaja tidak dikirim dari browser: pendaftaran publik = pembeli.
 */
(() => {
    'use strict';

    const API_URL = '/api/auth/register';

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

    // Tampilkan/sembunyikan password tanpa mengubah layout form.
    document.querySelectorAll('.password-toggle').forEach(button => {
        button.addEventListener('click', () => {
            const input = button.parentElement.querySelector('input');
            const icon = button.querySelector('i');
            const showPassword = input.type === 'password';

            input.type = showPassword ? 'text' : 'password';
            icon.classList.toggle('bi-eye', showPassword);
            icon.classList.toggle('bi-eye-slash', !showPassword);
            button.setAttribute(
                'aria-label',
                showPassword ? 'Sembunyikan password' : 'Tampilkan password'
            );
        });
    });

    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();

        const nama = form.elements.nama.value.trim();
        const email = form.elements.email.value.trim().toLowerCase();
        const no_hp = form.elements.no_hp.value.trim();
        const kata_sandi = form.elements.kata_sandi.value;
        const konfirmasi = form.elements.konfirmasi_kata_sandi.value;
        const button = form.querySelector('button[type="submit"]');
        const originalButtonHTML = button.innerHTML;

        if (kata_sandi !== konfirmasi) {
            showNotice('Konfirmasi password tidak sama. Periksa kembali password kamu.');
            form.elements.konfirmasi_kata_sandi.focus();
            return;
        }

        if (kata_sandi.length < 6) {
            showNotice('Password minimal 6 karakter.');
            form.elements.kata_sandi.focus();
            return;
        }

        button.disabled = true;
        button.innerHTML = '<span>Mendaftarkan...</span><i class="bi bi-arrow-repeat"></i>';

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Nama field disamakan dengan API dan kolom database NYAM!.
                // Role tidak dikirim; backend harus menetapkan role "pembeli".
                body: JSON.stringify({ nama, email, no_hp, kata_sandi })
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok || data.berhasil === false || data.success === false) {
                throw new Error(data.pesan || data.message || 'Pendaftaran gagal. Coba periksa data kamu.');
            }

            showNotice('Pendaftaran berhasil! Kamu akan diarahkan ke halaman login.', 'success');
            form.reset();
            window.setTimeout(() => {
                window.location.href = '/login.html?daftar=berhasil';
            }, 1300);
        } catch (error) {
            showNotice(error.message || 'Terjadi kesalahan saat mendaftar. Coba lagi.');
            button.disabled = false;
            button.innerHTML = originalButtonHTML;
        }
    });
})();
