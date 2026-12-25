# Random Radio Filler

Ekstensi Chrome (Manifest V3) untuk mengisi semua grup radio button di halaman web secara acak, baik dengan satu klik maupun otomatis saat halaman di-refresh atau berpindah ke halaman berikutnya.

## Fitur

- Deteksi otomatis grup radio button aktif (`input[type="radio"]` yang tidak `disabled`), terpisah per `<form>`.
- Memicu event pengguna (`click` / `input` / `change`) sehingga kompatibel dengan formulir modern (React, Vue, Angular, dsb.).
- **Auto isi (refresh / next halaman)** per situs:
  - Berjalan otomatis saat halaman di-refresh atau navigasi ke halaman berikutnya.
  - Mendeteksi radio button baru yang muncul secara dinamis (AJAX/SPA) tanpa menimpa jawaban yang sudah terisi.
  - Indikator badge `ON` pada ikon ekstensi saat auto-isi aktif di tab tersebut.
- Umpan balik status langsung di popup (tanpa `alert()` yang memblokir halaman).
- Tidak mengumpulkan atau mengirim data ke server mana pun.

## Instalasi

1. Clone atau download repositori ini.
2. Buka Chrome dan akses `chrome://extensions`.
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik **Load unpacked** lalu pilih folder repositori ini.

## Penggunaan

1. Buka halaman web yang memiliki radio button.
2. Klik ikon **Random Radio Filler** di toolbar Chrome.
3. Klik **Jalankan Pengisian Acak** untuk mengisi semua grup radio button secara acak saat itu juga.
4. Aktifkan toggle **Auto isi (refresh / next)** jika ingin halaman di situs tersebut otomatis terisi setiap kali refresh atau pindah ke halaman berikutnya.

## Struktur File

- `manifest.json` — Konfigurasi ekstensi Manifest V3
- `background.js` — Service worker untuk memperbarui indikator badge `ON` per tab
- `popup.html` — Antarmuka popup ekstensi
- `popup.js` — Logika tombol manual, toggle auto-isi per situs, dan status hasil
- `content.js` — Logika pengisian radio button dan `MutationObserver` untuk navigasi dinamis

## Permission

- `activeTab` & `scripting` — Menjalankan skrip manual pada tab aktif jika tab dibuka sebelum ekstensi dimuat ulang.
- `storage` — Menyimpan daftar situs yang mengaktifkan auto-isi secara lokal di browser.
- `tabs` — Membaca hostname tab aktif untuk menampilkan status auto-isi dan badge `ON`.

## Keterbatasan

- Hanya memproses `input[type="radio"]` di frame utama (belum termasuk `<iframe>` atau custom radio berbasis `role="radio"` seperti Google Forms).
