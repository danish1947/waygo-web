# WAYGO — Your Way to Go

WAYGO adalah website perjalanan open trip yang menampilkan pilihan destinasi, paket perjalanan, jadwal keberangkatan, serta informasi pemesanan.

## Teknologi
- HTML5
- CSS3
- Bootstrap 5
- JavaScript
- Node.js dan Express

## Menjalankan website

Pastikan Node.js versi 18 atau lebih baru sudah terpasang.

```bash
npm install
npm start
```

Setelah server berjalan, buka `http://localhost:3000` melalui browser.

Untuk menjalankan server dalam mode pengembangan:

```bash
npm run dev
```

## Halaman website

| Halaman | File | Keterangan |
|---|---|---|
| Beranda | `index.html` | Pengenalan WAYGO, pencarian, destinasi, dan paket pilihan |
| Destinasi | `destinasi.html` | Informasi destinasi perjalanan |
| Paket | `paket.html` | Daftar paket dengan pencarian dan filter |
| Detail paket | `detail.html` | Rincian perjalanan, fasilitas, itinerary, dan jadwal |
| Pemesanan | `booking.html` | Formulir pemesanan dan perhitungan biaya |
| Pembayaran | `bayar.html` | Pilihan kanal pembayaran dan informasi tagihan |
| Invoice | `invoice.html` | Rincian pesanan yang dapat dicetak |
| Pesanan saya | `pesanan.html` | Daftar pesanan pada browser yang digunakan |
| Kontak | `kontak.html` | Formulir pesan |
| Admin | `admin.html` | Ringkasan pesanan dan pengelolaan status |

## Struktur folder

```text
waygo-web/
├── public/
│   ├── css/style.css
│   ├── images/
│   ├── js/
│   │   ├── app.js
│   │   └── data.js
│   ├── index.html
│   └── halaman lainnya
├── server.js
├── package.json
└── README.md
```

## Penyimpanan dan pengembangan

Data katalog perjalanan dikelola melalui `public/js/data.js`. Data pesanan dan pesan kontak tersimpan pada `localStorage` browser, sehingga data mengikuti browser dan perangkat yang digunakan. Server Express menyajikan halaman website serta menyediakan endpoint katalog pada `/api/destinations` dan `/api/packages`.

Website saat ini menggunakan data katalog yang dikelola di sisi aplikasi. Integrasi database, layanan pengiriman email, autentikasi admin pada server, dan payment gateway belum diterapkan. Untuk menerima pembayaran secara langsung, hubungkan proses pembayaran dengan penyedia layanan resmi sebelum website digunakan secara operasional.

## Hosting

Website dapat dipublikasikan pada layanan hosting yang mendukung aplikasi Node.js. Atur perintah instalasi `npm install` dan perintah mulai `npm start`. Aplikasi menggunakan port dari environment variable `PORT` yang disediakan oleh layanan hosting.
