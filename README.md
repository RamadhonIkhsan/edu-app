# CeriaEdu — Kumpulan Game Edukasi Mobile (APK)

Aplikasi game edukasi anak berbasis **React + Vite + Tailwind CSS + Capacitor Android** yang dapat dijalankan di browser maupun dibungkus menjadi file **APK Android**.

## Fitur Utama

- **Multi-Level (`Mudah`, `Sedang`, `Sulit`)**: menyesuaikan panjang kata, huruf pengecoh, operasi hitung, serta jumlah kategori.
- **3 Game Edukasi Interaktif (Drag & Drop + Tap-to-Place)**:
  1. **Susun Huruf**: menyusun kartu huruf sesuai ilustrasi hewan/tumbuhan/buah di sebelahnya, dilengkapi suara pelafalan Bahasa Indonesia dan tombol bantuan.
  2. **Hitung Buah**: menarik buah ke keranjang sesuai target angka, penjumlahan, atau pengurangan.
  3. **Kelompokkan!**: mengelompokkan objek ke kategori yang sesuai (Hewan vs Tumbuhan, Hewan Darat vs Air, Buah vs Sayur, hingga 3 kategori).
- **24 Ilustrasi SVG Kustom** untuk hewan, tumbuhan, buah, dan sayur.
- **Efek Suara Web Audio + Pelafalan Bahasa Indonesia** dengan tombol mute.
- **Penyimpanan Progres Bintang** otomatis menggunakan `localStorage`.

## Menjalankan di Browser (Preview & Pengembangan)

```bash
npm install
npm run dev
```

## Cara Build Menjadi Android APK

### 1. Siapkan Project Android (Capacitor)
```bash
npm run build
npx cap add android
npx cap sync android
```

### 2. Compile APK di Android Studio (Lokal)
1. Install **Android Studio** (termasuk Android SDK & JDK 17/21).
2. Jalankan:
   ```bash
   npx cap open android
   ```
3. Di Android Studio, pilih menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. File `.apk` hasil build akan berada di:
   `android/app/build/outputs/apk/debug/app-debug.apk`

### 3. Alternatif Tanpa Android Studio (CLI Gradle)
Jika JDK dan Android SDK sudah terpasang di environment:
```bash
cd android
.\gradlew.bat assembleDebug
```
