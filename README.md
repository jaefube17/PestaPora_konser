# Pestapora (prototipe website)

Website statis 4 halaman: Home, Festival, Shop (tiket), Rundown (lineup).
Tanpa backend; buka `index.html` di browser (butuh internet untuk Bootstrap, Google Fonts, dan peta).

## Struktur
- `index.html`, `festival.html`, `shop.html`, `rundown.html`, `struk.html` (struk tiket simulasi)
- `css/`  : satu file CSS per halaman
- `js/`   : festival.js (info hari), shop.js (keranjang + form pembeli), struk.js (struk + cetak), rundown.js (filter, cari, favorit)
- `assets/images/` : logo navbar dan banner
- `assets/images/payment/qris.jpeg` : gambar QRIS untuk pembayaran

Library: Bootstrap 5.3.0 (CDN), Google Fonts (Plus Jakarta Sans, Fredoka).
Catatan: ini prototipe belajar, bukan situs resmi Pestapora.

Pembayaran: QRIS, Transfer BCA, GoPay. Data rekening/nomor ada di bagian `PAYMENTS` paling atas `js/shop.js` (isi `owner` dengan nama pemilik akun kalau mau ditampilkan).
