# KomikHub v2 — Consumet backend

KomikHub menggunakan React + Vite untuk frontend, backend Node/Express sebagai perantara, dan instance Consumet yang dijalankan sendiri untuk provider manga.

## Fitur
- Pencarian manga melalui provider Consumet.
- Pilihan provider: MangaSee, MangaKakalot, dan MangaDex (provider yang tersedia bergantung pada versi/instalasi Consumet).
- Detail manga, daftar chapter, dan halaman reader melalui adapter Consumet.
- Library/bookmark dan riwayat membaca di `localStorage`.
- Tautan ke platform resmi MANGA Plus, WEBTOON, KADOCOMI, dan Azuki.
- Layout responsive.

## Arsitektur

`React/Vite (5173) → KomikHub Express (4000) → Consumet self-hosted (3000) → provider`

API Consumet publik sudah tidak tersedia; jalankan instance sendiri. Repository upstream menyediakan instalasi lokal dengan `git clone`, `npm install`, dan `npm start`, serta opsi Docker. Lihat https://github.com/consumet/api.consumet.org.

## Setup

### 1. Jalankan Consumet

Buka terminal terpisah:

```bash
git clone https://github.com/consumet/api.consumet.org.git
cd api.consumet.org
npm install
npm start
```

Secara default Consumet berjalan di `http://localhost:3000`. Jika port atau host berbeda, sesuaikan `CONSUMET_API_URL` pada backend KomikHub.

### 2. Jalankan backend KomikHub

Buka terminal kedua di folder project KomikHub:

```bash
npm install
npm run server
```

Backend berjalan di `http://localhost:4000`. Cek `http://localhost:4000/api/health` untuk memastikan backend aktif.

### 3. Jalankan frontend

Buka terminal ketiga di folder project KomikHub:

```bash
npm run dev
```

Buka `http://localhost:5173`.

## Konfigurasi backend

Opsional: salin `server/.env.example` menjadi `server/.env`, lalu ubah:

```env
CONSUMET_API_URL=http://localhost:3000
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173
```

Backend otomatis membaca `server/.env` jika file tersebut tersedia.

## Build frontend

```bash
npm run build
npm run preview
```

## Catatan penting

- Integrasi mengasumsikan endpoint Consumet manga standar: `/{provider}/{query}`, `/{provider}/info?id=...`, dan `/{provider}/read?chapterId=...`. Endpoint/provider yang tersedia bisa berbeda antarversi/fork; bila berbeda, sesuaikan `src/api.js` dengan dokumentasi instance Consumet yang dipakai.
- Nama provider pada dropdown harus cocok dengan provider yang benar-benar tersedia di instance Consumet. Provider MangaSee/MangaKakalot dapat berubah atau tidak tersedia; gunakan provider aktif dari instalasi sendiri.
- Consumet mengambil data dari situs pihak ketiga. Hormati ketentuan layanan, hak cipta, wilayah, login, paywall, dan DRM. Gunakan sumber yang memang boleh diakses; tautan platform berlisensi tetap diarahkan ke situs resminya.
- Library dan history hanya tersimpan di browser/perangkat yang sama.
