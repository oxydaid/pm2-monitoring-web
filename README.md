# PM2 GUI 🚀

Antarmuka web sederhana untuk memantau proses PM2: status, detail proses, serta melihat log dengan cepat dari browser. Proyek ini fokus pada penggunaan lokal, ringan, dan mudah dijalankan.

<div align="center">

<img src="image.png" alt="PM2 Monitor Dashboard" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.3);">

</div>

## Cepat (Quick Start) ⚡

- **Install**: `pnpm install` atau `npm install`
- **Dev**: `pnpm dev`
- **Build**: `pnpm build`
- **Prod**: `pnpm prod`
- **Akses dev**: buka http://localhost:4321
- **Akses prod**: buka http://localhost:4000

> [!WARNING]
> WAJIB SATU SERVER YANG SAMA DENGAN PM2, JIKA TIDAK, DASHBOARD AKAN KOSONG

## Fitur utama ✨

- Dashboard ringkas untuk status proses PM2
- Halaman log untuk memantau output aplikasi
- Halaman pengaturan yang mudah dipahami
- Astro SSR dengan API routes untuk menyajikan UI dan data

## Persyaratan 📦

- Node.js (disarankan versi LTS terbaru)
- PM2 terpasang secara global: `npm i -g pm2`
- Paket manager: `pnpm` atau `npm`

## Instalasi 🔧

1. Install dependensi:

	```bash
	pnpm install
	```

	atau

	```bash
	npm install
	```

2. Jalankan server lokal:

	```bash
	pnpm dev
	```

3. Buka browser:

	```
	http://localhost:4321
	```

## Script yang tersedia 🧰

- `pnpm dev` menjalankan Astro dev server
- `pnpm build` membangun aplikasi untuk produksi
- `pnpm prod` menjalankan hasil build Astro dengan adapter Node pada port 4000

## Cara pakai 🧭

1. Pastikan PM2 sudah menjalankan aplikasi Anda.
2. Jalankan `pnpm dev`.
3. Buka dashboard untuk melihat proses aktif.
4. Buka halaman log dan settings dari navigasi samping.

## Struktur singkat 🗂️

- `src/pages/index.astro` — UI utama
- `src/pages/logs.astro` — viewer log
- `src/pages/settings.astro` — halaman pengaturan
- `src/pages/api/` — backend API Astro
- `ecosystem.config.cjs` — konfigurasi PM2

## Konfigurasi PM2 ⚙️

Contoh file `ecosystem.config.cjs` dapat digunakan untuk menjalankan hasil build Astro melalui PM2. Pastikan build sudah dijalankan terlebih dahulu agar `dist/server/entry.mjs` tersedia.

## Troubleshooting 🩹

- **Port dev sudah dipakai**: hentikan proses yang memakai `4321`, lalu jalankan ulang `pnpm dev`.
- **Port prod sudah dipakai**: hentikan proses yang memakai `4000`, lalu jalankan ulang `pnpm prod`.
- **PM2 tidak terdeteksi**: pastikan PM2 terpasang global dan dapat diakses dari PATH.
- **Dashboard kosong**: pastikan ada proses PM2 yang sedang berjalan.

## Rencana pengembangan 🛣️

- Penyaringan log per proses
- Statistik sederhana (CPU/RAM) per proses
- Dark mode untuk tampilan UI

## Kontribusi singkat 🤝

1. Fork repo
2. Buat branch fitur
3. Commit & push
4. Buat pull request

Untuk detail pengembangan dan API, buka file di repository.

---

## Lisensi 📄

Lihat file LICENSE untuk detail.
