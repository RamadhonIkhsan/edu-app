# CeriaEdu — Kumpulan Game Edukasi Mobile (PWA & APK)

Aplikasi game edukasi anak berbasis **React + Vite + Tailwind CSS + PWA + Capacitor Android** yang dapat di-deploy gratis di **Netlify / Vercel / Cloudflare Pages** dan langsung di-install di HP (Android & iOS).

## 8 Game Edukasi Interaktif (Semua Level 1–50)

1. **Susun Huruf** (Level 1–50): Drag & drop kartu huruf membentuk nama hewan/tumbuhan/buah di sebelahnya.
2. **Hitung Buah** (Level 1–50): Tarik buah ke keranjang sesuai target angka, penjumlahan, hingga pengurangan.
3. **Kelompokkan!** (Level 1–50): Kelompokkan objek ke 2–3 kategori yang tepat.
4. **Cocokkan Pasangan** (Level 1–50): Permainan kartu memori gambar ↔ gambar dan gambar ↔ kata.
5. **Lengkapi Pola** (Level 1–50): Lengkapi urutan pola logika visual.
6. **Tarik Garis** (Level 1–50): Matching Count (angka ↔ jumlah bentuk), Matching Shadow (gambar ↔ bayangan hitam pekat), dan Campuran.
7. **Puzzle Bentuk** (Level 1–50): Drag & drop potongan bentuk geometri ke siluet rumah, roket, kapal, robot, istana, dan lainnya.
8. **Mewarnai Angka** (Level 1–50): Warnai bidang gambar sesuai nomor warna (hingga mode penjumlahan kecil di level tinggi).

## Cara Deploy Gratis ke Netlify (PWA Installable di HP)

### Opsi A: Drag & Drop Langsung (Tercepat, 1 Menit)
1. Jalankan build:
   ```bash
   npm install
   npm run build
   ```
2. Buka https://app.netlify.com/drop dan seret folder `dist/` ke halaman tersebut.
3. Buka URL HTTPS hasil deploy di Chrome HP Android (atau Safari iPhone).

### Opsi B: Hubungkan Repository Git (Auto-Deploy)
File `netlify.toml` sudah disiapkan otomatis (`npm run build` → `dist`, header Service Worker & Manifest, dan SPA redirect). Cukup push ke GitHub lalu pilih **Add new site → Import an existing project** di Netlify.

### Cara Install ke Layar Utama HP
- **Android (Chrome / Edge)**: Ketuk tombol **Install** pada banner *Install CeriaEdu di HP* di layar Home (atau menu titik tiga `⋮` → **Install app / Tambah ke Layar Utama**).
- **iPhone / iPad (Safari)**: Ketuk tombol **Bagikan (Share)** → **Tambah ke Layar Utama (Add to Home Screen)**.
- Setelah ter-install, aplikasi berjalan layar penuh (*standalone*) dan seluruh game dapat dimainkan **offline**.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

## Build APK Android (Opsional via Capacitor)

```bash
npm run build:android
npx cap open android
```
Lalu pilih **Build → Build Bundle(s) / APK(s) → Build APK(s)** di Android Studio.
