# PM2 GUI 🚀

Antarmuka web sederhana untuk memantau proses PM2: status, detail proses, serta melihat log dengan cepat dari browser. Proyek ini fokus pada penggunaan lokal, ringan, dan mudah dijalankan.

<div align="center">

<img src="image.png" alt="PM2 Monitor Dashboard" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.3);">

</div>

## Cepat (Quick Start) ⚡

- **Install**: `pnpm install` atau `npm install`
- **Jalankan**: `node server.js` atau `npm start`
- **Akses**: buka http://localhost:3000

> [!WARNING]
> WAJIB SATU SERVER YANG SAMA DENGAN PM2, JIKA TIDAK, DASHBOARD AKAN KOSONG

## Fitur utama ✨

- Dashboard ringkas untuk status proses PM2
- Halaman log untuk memantau output aplikasi
- Halaman pengaturan yang mudah dipahami
- Server Express ringan untuk menyajikan UI dan data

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
	npm start
	```

3. Buka browser:

	```
	http://localhost:3000
	```

## Script yang tersedia 🧰

- `npm start` menjalankan server utama
- `node server.js` alternatif manual untuk menjalankan server

## Cara pakai 🧭

1. Pastikan PM2 sudah menjalankan aplikasi Anda.
2. Buka dashboard untuk melihat proses aktif.
3. Buka halaman log untuk melihat output aplikasi.
4. Sesuaikan pengaturan di halaman settings sesuai kebutuhan.

## Struktur singkat 🗂️

- `index.html` — UI utama
- `logs.html` — viewer log
- `settings.html` — halaman pengaturan
- `server.js` — backend Express
- `ecosystem.config.js` — konfigurasi PM2

## Konfigurasi PM2 ⚙️

Contoh file `ecosystem.config.js` dapat digunakan sebagai referensi untuk menjalankan proses aplikasi melalui PM2. Pastikan nama proses konsisten agar tampil dengan benar di dashboard.

## Troubleshooting 🩹

- **Port 3000 sudah dipakai**: ubah port pada `server.js`, lalu restart server.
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

Jika Anda ingin saya menambahkan file `assets/image.png` sebenarnya (bukan data-URI), saya bisa membuat placeholder PNG di folder `assets/` dan memperbarui referensinya.

## Lisensi 📄

Lihat file LICENSE untuk detail.
