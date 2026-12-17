// NYAM! - Pergantian Bahasa Indonesia / English (Seluruh Halaman User);
// Pilihan bahasa disimpan per browser dan tetap berlaku saat pindah halaman.
(() => {
  const STORAGE_KEY = 'nyam_language';

  // 1. Terjemahan berbasis atribut data-i18n (untuk index.html & elemen bertag)
  const translations = {
    id: {
      'hero.hiddenTitle': 'Nikmatnya Rawon, Khas Nusantara! Kuah hitam gurih dengan daging sapi empuk.',
      'hero.rawonAlt': 'Rawon khas Nusantara dengan daging sapi empuk',
      'hero.rawonAlt2': 'Semangkuk rawon hangat dengan telur dan tauge',
      'hero.orderAria': 'Pesan Sekarang',
      'hero.menuAria': 'Lihat Menu',
      'hero.rawonMenuAria': 'Lihat Menu Rawon Spesial',
      'nav.mainAria': 'Navigasi utama',
      'nav.home': 'Beranda', 'nav.menu': 'Menu', 'nav.orders': 'Pesanan',
      'nav.cartAria': 'Keranjang (2 item)', 'nav.notificationsAria': 'Notifikasi',
      'nav.accountAria': 'Akun', 'nav.openMenuAria': 'Buka menu',
      'language.toggleAria': 'Pilih bahasa',
      'language.menuAria': 'Pilih bahasa',
      'explore.eyebrow': 'Jelajahi Menu',
      'explore.title': 'Jelajahi Cita Rasa Nusantara Favoritmu.',
      'explore.description': 'Jelajahi kekayaan kuliner Nusantara dengan beragam hidangan khas Indonesia yang menghadirkan cita rasa autentik, tradisi, dan kelezatan di setiap sajian.',
      'explore.canteen': 'Rupiah Canteen',
      'food.pecel': 'Gurih • Segar • Bumbu Kacang',
      'food.ayamKremes': 'Nasi • Ayam Goreng Kremes',
      'food.sinom': '• Asam Jawa • Gula Jawa • Segar',
      'food.onde': 'Tepung Ketan • Isian Kacang Hijau',
      'food.tahuWalik': 'Tahu Goreng • Isian Aci • Gurih',
      'popular.eyebrow': 'Jelajahi Menu', 'popular.title': 'Menu Populer',
      'popular.description': 'Temukan berbagai hidangan lezat dan pilihan terbaik dari kantin NYAM!',
      'popular.nasiGoreng': 'Nasi goreng berbumbu khas dengan telur, ayam suwir, dan sayuran.',
      'popular.jusMangga': 'Jus mangga segar dengan rasa manis dan sedikit asam.',
      'popular.mieGoreng': 'Mi • Telur • Sayuran • Ayam Suwir',
      'popular.ayamGeprek': 'Ayam goreng crispy dengan sambal pedas.',
      'time.10to15': '10-15 Menit', 'time.6to8': '6-8 Menit', 'time.15to20': '15-20 Menit',
      'action.fullMenu': 'Lihat Menu Lengkap',
      'banner.aria': 'Yuk jaga lingkungan kita',
      'banner.environmentAlt': 'Yuk jaga lingkungan kita! Kurangi sampah plastik, gunakan produk ramah lingkungan',
      'banner.downloadAlt': 'Download aplikasi NYAM! sekarang di Google Play dan App Store',
      'footer.description': 'Pesan makanan favoritmu di kantin sekolah dengan lebih praktis, cepat, dan tanpa antre.',
      'footer.navigation': 'Navigasi', 'footer.cart': 'Keranjang', 'footer.help': 'Bantuan',
      'footer.howToOrder': 'Cara Memesan', 'footer.faq': 'Pertanyaan Umum',
      'footer.privacy': 'Kebijakan Privasi', 'footer.terms': 'Syarat & Ketentuan',
      'footer.contact': 'Kontak Kantin', 'footer.hours': 'Senin – Jumat, 07.00 – 15.00',
      'footer.copyright': '© 2026 NYAM! Semua hak dilindungi.',
      pageTitle: 'NYAM! | Beranda'
    },
    en: {
      'hero.hiddenTitle': 'Enjoy Rawon, a Nusantara specialty! Savory black broth with tender beef.',
      'hero.rawonAlt': 'Traditional Indonesian rawon with tender beef',
      'hero.rawonAlt2': 'A warm bowl of rawon with egg and bean sprouts',
      'hero.orderAria': 'Order now',
      'hero.menuAria': 'Browse the menu',
      'hero.rawonMenuAria': 'View the special rawon menu',
      'nav.mainAria': 'Main navigation',
      'nav.home': 'Home', 'nav.menu': 'Menu', 'nav.orders': 'Orders',
      'nav.cartAria': 'Cart (2 items)', 'nav.notificationsAria': 'Notifications',
      'nav.accountAria': 'My account', 'nav.openMenuAria': 'Open menu',
      'language.toggleAria': 'Choose language',
      'language.menuAria': 'Choose language',
      'explore.eyebrow': 'Explore Menu',
      'explore.title': 'Explore Your Favorite Nusantara Flavors.',
      'explore.description': 'Discover the richness of Indonesian cuisine through traditional dishes that bring authentic flavors, heritage, and delicious experiences to every serving.',
      'explore.canteen': 'Rupiah Canteen',
      'food.pecel': 'Savory • Fresh • Peanut Sauce',
      'food.ayamKremes': 'Rice • Crispy Fried Chicken',
      'food.sinom': '• Tamarind • Palm Sugar • Refreshing',
      'food.onde': 'Glutinous Rice Flour • Mung Bean Filling',
      'food.tahuWalik': 'Fried Tofu • Tapioca Filling • Savory',
      'popular.eyebrow': 'Explore the Menu', 'popular.title': 'Popular Menu',
      'popular.description': 'Discover delicious dishes and customer favorites from the NYAM! canteen.',
      'popular.nasiGoreng': 'Seasoned fried rice with egg, shredded chicken, and vegetables.',
      'popular.jusMangga': 'Fresh mango juice with a sweet and slightly tangy taste.',
      'popular.mieGoreng': 'Noodles • Egg • Vegetables • Shredded Chicken',
      'popular.ayamGeprek': 'Crispy fried chicken served with spicy sambal.',
      'time.10to15': '10-15 min', 'time.6to8': '6-8 min', 'time.15to20': '15-20 min',
      'action.fullMenu': 'View Full Menu',
      'banner.aria': 'Let’s protect our environment',
      'banner.environmentAlt': 'Let’s protect our environment! Reduce plastic waste and choose eco-friendly products',
      'banner.downloadAlt': 'Download the NYAM! app on Google Play and the App Store',
      'footer.description': 'Order your favorite school canteen meals more easily, quickly, and without waiting in line.',
      'footer.navigation': 'Navigation', 'footer.cart': 'Cart', 'footer.help': 'Help',
      'footer.howToOrder': 'How to Order', 'footer.faq': 'Frequently Asked Questions',
      'footer.privacy': 'Privacy Policy', 'footer.terms': 'Terms & Conditions',
      'footer.contact': 'Canteen Contact', 'footer.hours': 'Monday – Friday, 7:00 AM – 3:00 PM',
      'footer.copyright': '© 2026 NYAM! All rights reserved.',
      pageTitle: 'NYAM! | Home'
    }
  };

  // 2. Kamus otomatis untuk halaman menu, detail, checkout, sukses, pesanan, & notifikasi
  const AUTO_DICT_ID_TO_EN = {
    'Beranda': 'Home',
    'Menu': 'Menu',
    'Pesanan': 'Orders',
    'Keranjang': 'Cart',
    'Navigasi': 'Navigation',
    'Bantuan': 'Help',
    'Cara Memesan': 'How to Order',
    'Pertanyaan Umum': 'FAQ',
    'Kebijakan Privasi': 'Privacy Policy',
    'Syarat & Ketentuan': 'Terms & Conditions',
    'Kontak Kantin': 'Canteen Contact',
    'Lihat Menu Lengkap': 'View Full Menu',
    'Pesan makanan favoritmu di kantin sekolah dengan lebih praktis, cepat, dan tanpa antre.':
      'Order your favorite school canteen meals easily, quickly, and without waiting in line.',
    '© 2026 NYAM! Semua hak dilindungi.': '© 2026 NYAM! All rights reserved.',
    'Pembeli': 'Customer',
    'Keluar Akun': 'Log Out',
    'Masuk': 'Log In',

    // Menu
    'Kategori': 'Categories',
    'Semua Menu': 'All Menus',
    'Semua': 'All',
    'Makanan Berat': 'Main Courses',
    'Minuman': 'Beverages',
    'Camilan': 'Snacks',
    'Keranjang Saya': 'My Cart',
    'Keranjang masih kosong.': 'Your cart is still empty.',
    'Lanjut Checkout': 'Proceed to Checkout',
    'Memuat menu...': 'Loading menu...',
    'Menu tidak ditemukan.': 'No menu found.',
    'Habis': 'Sold Out',
    '+ Keranjang': '+ Cart',

    // Detail Menu
    '← Kembali ke Menu': '← Back to Menu',
    'Kembali ke Menu': 'Back to Menu',
    'Catatan Pesanan': 'Order Notes',
    'Jumlah Porsi': 'Quantity',
    'Tambah ke Keranjang': 'Add to Cart',
    'Menu Lainnya': 'Other Menus',
    'Tersedia': 'Available',
    'Stok Habis': 'Out of Stock',

    // Checkout
    'Checkout Pesanan': 'Order Checkout',
    'Pastikan pesananmu benar sebelum diproses ke kantin.':
      'Make sure your order is correct before sending it to the canteen.',
    '🛒 Daftar Pesanan': '🛒 Order List',
    '+ Tambah Menu': '+ Add Menu',
    '💬 Catatan untuk Kantin': '💬 Note for Canteen',
    '🕒 Waktu Pengambilan': '🕒 Pickup Time',
    'Istirahat 1': 'Break 1',
    '09.30 · Siap sebelum bel': '09:30 · Ready before the bell',
    'Istirahat 2': 'Break 2',
    '12.00 · Jam makan siang': '12:00 · Lunch break',
    'Pulang': 'After School',
    '15.00 · Setelah jam akhir': '15:00 · After final class',
    'Ringkasan': 'Summary',
    'Lokasi': 'Location',
    'Kantin Utama SMKN 5 Malang': 'Main Canteen SMKN 5 Malang',
    'Ambil': 'Pickup',
    'Pembayaran': 'Payment',
    'Tunai di kantin': 'Cash at canteen',
    'Total': 'Total',
    'Pesan Sekarang →': 'Order Now →',
    'Tunjukkan nomor pesanan saat mengambil di kantin.':
      'Show your order number when picking up at the canteen.',

    // Sukses
    'Pesanan Berhasil!': 'Order Placed Successfully!',
    'Pesananmu sedang diproses di Kantin Utama SMKN 5 Malang.':
      'Your order is being processed at Main Canteen SMKN 5 Malang.',
    'NOMOR PESANAN': 'ORDER NUMBER',
    'Nomor antreanmu · Ambil di kantin': 'Your queue number · Pick up at canteen',
    '💳 Bayar tunai di kantin saat mengambil pesanan dengan menyebutkan nomor antrean di atas.':
      '💳 Pay cash at the canteen upon pickup by mentioning the queue number above.',
    '📋 Lihat Pesanan Saya': '📋 View My Orders',
    'Kembali ke Beranda': 'Back to Home',

    // Pesanan Saya
    'Pesanan Saya': 'My Orders',
    'Pantau progres pesananmu secara langsung.': 'Track your order progress in real time.',
    'Riwayat': 'History',
    '🕒 Riwayat': '🕒 History',
    'Memuat status pesananmu...': 'Loading your order status...',
    'Memuat riwayat...': 'Loading history...',
    'Belum ada pesanan aktif saat ini.': 'No active orders right now.',
    'Belum ada riwayat pesanan.': 'No order history yet.',
    'Diterima': 'Received',
    'Diproses': 'Preparing',
    'Siap Diambil': 'Ready for Pickup',
    'Selesai': 'Completed',
    'Dibatalkan': 'Cancelled',
    'Menunggu Konfirmasi': 'Waiting Confirmation',
    'Bayar Tunai di Kantin': 'Pay Cash at Canteen',
    'Tunjukkan nomor pesanan saat mengambil': 'Show order number upon pickup',

    // Notifikasi
    'Notifikasi': 'Notifications',
    'Kabar terbaru seputar pesananmu di kantin.': 'Latest updates regarding your canteen orders.',
    '✓ Tandai semua dibaca': '✓ Mark all as read',
    'Memuat notifikasi...': 'Loading notifications...',
    'Belum ada notifikasi.': 'No notifications yet.'
  };

  const PLACEHOLDER_ID_TO_EN = {
    'Cari menu favorit...': 'Search favorite menu...',
    'Contoh: sambal dipisah, tidak pakai bawang goreng...': 'Example: separate chili sauce, no fried shallots...',
    'Tambahkan catatan khusus (opsional)...': 'Add special notes (optional)...'
  };

  const originalTextMap = new WeakMap();
  const originalPlaceholderMap = new WeakMap();

  function readLanguage() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id';
    } catch (error) {
      return 'id';
    }
  }

  function closeLanguageMenus() {
    document.querySelectorAll('[data-language-menu]').forEach((menu) => {
      menu.hidden = true;
    });
    document.querySelectorAll('[data-language-toggle]').forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
    });
  }

  function translateDynamicText(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed) return rawText;

    if (AUTO_DICT_ID_TO_EN[trimmed]) {
      return rawText.replace(trimmed, AUTO_DICT_ID_TO_EN[trimmed]);
    }

    const mMenu = trimmed.match(/^(\d+)\s+menu tersedia$/i);
    if (mMenu) return rawText.replace(trimmed, `${mMenu[1]} menus available`);

    const mPorsi = trimmed.match(/^(\d+)\s+porsi$/i);
    if (mPorsi) return rawText.replace(trimmed, `${mPorsi[1]} portions`);

    const mAktif = trimmed.match(/^Aktif\s*·\s*(\d+)$/i);
    if (mAktif) return rawText.replace(trimmed, `Active · ${mAktif[1]}`);

    const mStok = trimmed.match(/^Stok:\s*(\d+)$/i);
    if (mStok) return rawText.replace(trimmed, `Stock: ${mStok[1]}`);

    return rawText;
  }

  function applyAutoPageTranslation(lang) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-i18n]')) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    let current;
    while ((current = walker.nextNode())) {
      if (!originalTextMap.has(current)) {
        originalTextMap.set(current, current.nodeValue);
      }
      const ori = originalTextMap.get(current);
      current.nodeValue = lang === 'en' ? translateDynamicText(ori) : ori;
    }

    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
      if (!originalPlaceholderMap.has(el)) {
        originalPlaceholderMap.set(el, el.getAttribute('placeholder'));
      }
      const oriPh = originalPlaceholderMap.get(el);
      if (lang === 'en' && PLACEHOLDER_ID_TO_EN[oriPh]) {
        el.setAttribute('placeholder', PLACEHOLDER_ID_TO_EN[oriPh]);
      } else {
        el.setAttribute('placeholder', oriPh);
      }
    });
  }

  function applyLanguage(language) {
    const lang = translations[language] ? language : 'id';
    const dictionary = translations[lang];
    const flagPath = lang === 'en'
      ? '/img/flags/united-kingdom.svg'
      : '/img/flags/indonesia.svg';

    document.documentElement.lang = lang;

    // Jika halaman beranda (memiliki elemen [data-i18n]), gunakan pageTitle beranda
    if (document.querySelector('[data-i18n="hero.hiddenTitle"]')) {
      document.title = dictionary.pageTitle;
    }

    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
        element.textContent = dictionary[key];
      }
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
      const value = dictionary[element.dataset.i18nAlt];
      if (value) element.setAttribute('alt', value);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      const value = dictionary[element.dataset.i18nAria];
      if (value) element.setAttribute('aria-label', value);
    });

    // Terjemahkan seluruh elemen lain di menu, detail, checkout, sukses, pesanan, & notifikasi
    applyAutoPageTranslation(lang);

    // Perbarui bendera di tombol navbar dan pilihan di menu.
    document.querySelectorAll('[data-language-flag]').forEach((flag) => {
      flag.src = flagPath;
    });

    // Label singkat pada navbar mengikuti bahasa aktif.
    document.querySelectorAll('[data-language-label]').forEach((element) => {
      element.textContent = lang.toUpperCase();
    });

    // Tandai bahasa yang sedang dipilih di dropdown.
    document.querySelectorAll('[data-set-language]').forEach((option) => {
      const isSelected = option.dataset.setLanguage === lang;
      option.classList.toggle('is-active', isSelected);
      option.setAttribute('aria-pressed', String(isSelected));
    });

    document.querySelectorAll('[data-language-menu]').forEach((menu) => {
      const label = dictionary['language.menuAria'];
      if (label) menu.setAttribute('aria-label', label);
    });
  }

  function setLanguage(language) {
    const selectedLanguage = translations[language] ? language : 'id';
    try {
      localStorage.setItem(STORAGE_KEY, selectedLanguage);
    } catch (error) {
      // Pergantian bahasa tetap berjalan untuk halaman saat ini jika storage diblokir.
    }
    applyLanguage(selectedLanguage);
    closeLanguageMenus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(readLanguage());

    document.querySelectorAll('[data-language-toggle]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const switcher = button.closest('[data-language-switcher]');
        const menu = switcher && switcher.querySelector('[data-language-menu]');
        if (!menu) return;

        const shouldOpen = menu.hidden;
        closeLanguageMenus();
        menu.hidden = !shouldOpen;
        button.setAttribute('aria-expanded', String(shouldOpen));
      });
    });

    document.querySelectorAll('[data-set-language]').forEach((option) => {
      option.addEventListener('click', () => {
        setLanguage(option.dataset.setLanguage);
      });
    });

    // Tutup dropdown saat pengguna mengeklik area di luar menu.
    document.addEventListener('click', (event) => {
      if (!event.target.closest('[data-language-switcher]')) {
        closeLanguageMenus();
      }
    });

    // Tutup dropdown dengan tombol Escape.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeLanguageMenus();
      }
    });

    // Pantau perubahan DOM dinamis dari user.js agar teks baru langsung ikut terjemahan aktif
    let timer = null;
    const observer = new MutationObserver(() => {
      if (readLanguage() !== 'en') return;
      clearTimeout(timer);
      timer = setTimeout(() => applyAutoPageTranslation('en'), 40);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();