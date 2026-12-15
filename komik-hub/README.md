# KomikHub v2 — Consumet backend

KomikHub menggunakan React + Vite untuk frontend, backend Node/Express sebagai perantara, dan instance Consumet yang dijalankan sendiri untuk provider manga.

## Fitur
- Pencarian manga melalui provider Consumet.
- Pilihan provider: MangaDex, MangaPill, MangaHere, dan MangaKakalot (provider yang tersedia bergantung pada versi/instalasi Consumet).
- Detail manga, daftar chapter, dan halaman reader melalui adapter Consumet.
- Library/bookmark dan riwayat membaca di `localStorage`.
- Tautan ke platform resmi MANGA Plus, WEBTOON, KADOCOMI, dan Azuki.
- Layout responsive.

## Arsitektur

`React/Vite (5173) → KomikHub Express (4000) → API resmi MangaDex (api.mangadex.org)`

Consumet tidak dipakai lagi karena repository-nya diblokir GitHub (HTTP 451).

## Setup lokal

```bash
npm install
npm run server   # terminal 1, backend di http://localhost:4000
npm run dev      # terminal 2, frontend di http://localhost:5173
```

Opsional: salin `server/.env.example` menjadi `server/.env`.

## Deploy

1. Backend (Render/Railway): build `npm install`, start `node server/index.js`, env `FRONTEND_ORIGIN` = URL frontend (tanpa / di akhir).
2. Cek `https://URL-BACKEND/api/health`.
3. Frontend (Vercel/Netlify): set `VITE_BACKEND_URL` = URL backend, lalu redeploy.

Konten manga milik MangaDex dan para uploader/scanlator; gunakan sesuai ketentuan MangaDex.
