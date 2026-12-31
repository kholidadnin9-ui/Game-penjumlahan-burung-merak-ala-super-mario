# Game Penjumlahan & Pengurangan — Petualangan Merak Robo

## Menjalankan secara lokal
1. Pastikan Node.js terpasang.
2. Buka terminal pada folder proyek.
3. Jalankan `npm install`.
4. Jalankan `npm run dev` untuk mencoba game.

## Build untuk hosting
Jalankan:
```bash
npm install
npm run build
```
Hasil build akan berada di folder `dist/`.

## Hosting ke GitHub Pages
Proyek ini menggunakan Vite. Untuk deploy ke GitHub Pages, atur `base` pada `vite.config.ts` sesuai nama repository (misalnya `/nama-repository/`), lalu gunakan workflow GitHub Actions untuk mem-publish folder `dist/`.

Kredit pembuat ditampilkan di seluruh layar game: **Created by: widodo guru sd**.
