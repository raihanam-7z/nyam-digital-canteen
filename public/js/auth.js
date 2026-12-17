// Tampilkan / sembunyikan password
document.querySelectorAll('[data-toggle]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var input = document.getElementById(btn.dataset.toggle);
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  });
});

// Validasi form (Register: konfirmasi password harus sama)
document.querySelectorAll('form.form').forEach(function (form) {
  var pesan = form.querySelector('#pesan-error');

  form.addEventListener('submit', function (e) {
    var pass = form.querySelector('#password');
    var konf = form.querySelector('#konfirmasi');
    var salah = '';

    if (konf && pass.value !== konf.value) {
      salah = 'Konfirmasi password belum sama dengan password.';
    } else if (!form.checkValidity()) {
      salah = 'Lengkapi semua kolom dengan benar dulu ya.';
    }

    if (salah) {
      e.preventDefault();
      if (pesan) { pesan.textContent = salah; pesan.hidden = false; }
      var pertama = form.querySelector(':invalid') || konf;
      if (pertama) pertama.focus();
    } else if (pesan) {
      pesan.hidden = true;
    }
  });
});
