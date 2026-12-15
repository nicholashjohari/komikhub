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

## Deploy (paling praktis: Vercel atau Netlify saja)

Folder `api/` (Vercel) dan `netlify/functions/` (Netlify) berisi fungsi kecil yang meneruskan request ke API MangaDex.
Jadi cukup deploy repo ini ke Vercel atau Netlify, tanpa server terpisah dan tanpa `VITE_BACKEND_URL`.

`server/index.js` hanya untuk pengembangan lokal (`npm run server` + `npm run dev`).

Konten manga milik MangaDex dan para uploader/scanlator; gunakan sesuai ketentuan MangaDex.
