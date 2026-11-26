# Digital Wedding Invitation — Joel & Zefanya (Nautical Voyage Edition)

Undangan pernikahan digital *mobile-first* bertema **Premium Nautical Luxury** untuk pernikahan Kristen Protestan **Joel Fernando Haumahu & Albiana Zefanya** (**Rabu, 02 Desember 2026** di **GBI Teluk Buyung House of Prayer (HOP), Bekasi Utara**).

Crafted with love by **VARDH Digital Solutions**.

## Fitur Utama
- **Opening Cover Gate & Personalisasi Tamu**: Mendukung query parameter `?to=Nama+Tamu` (termasuk karakter `&` ter-encode `%26`).
- **Cinematic Video Motion di Setiap Halaman**: HTML5 Canvas (*golden stardust*, riak air bulan, ombak laut Deep Navy, sorotan mercusuar fajar, partikel bintang emas) + Framer Motion + CSS Ken Burns.
- **Scroll-Driven Choreography**: Progress bar kapal berlayar di atas layar, kompas bahari berputar mengikuti scroll, garis rute pelayaran emas (*SVG pathLength*), dan pembatas gelombang laut SVG.
- **Audio Latar & Ship Wheel Control**: Tombol kemudi kapal berputar; otomatis menggunakan fallback instrumen piano worship Web Audio API jika `public/music.mp3` belum ditambahkan.
- **Detail Pemberkatan & Lokasi**: GBI Teluk Buyung House of Prayer (HOP), Plus Code `Q293+M73`, direct Google Maps, & Save to Google Calendar.
- **Galeri Prewedding & Auto-Play Slideshow Reel**: Mode Lightbox & pemutar montase sinematik cross-dissolve otomatis.
- **RSVP, Ucapan Doa & Amplop Digital BCA**: Penyimpanan lokal (`localStorage`), toggle Amplop Digital BCA (`6331214997` a.n. `JOEL FERNANDO HAUMAHU`), dan copy toast.
- **WhatsApp Share Generator (`/share`)**: Dashboard pembuat link undangan & tombol kirim langsung ke WhatsApp API.

## Menjalankan & Build
```bash
npm install
npm run dev
npm run build
```

## Menambahkan Audio Asli ("Tak Terbatas Kuasa-Mu")
1. Letakkan file MP3 di `public/music.mp3`.
2. Ubah `hasCustomMp3: true` pada `src/data/weddingData.js`.
