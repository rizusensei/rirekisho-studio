# Rirekisho Studio — 履歴書 Builder (16 Bidang SSW & 技能実習)

Web app standalone (client-side) untuk membuat, memvalidasi, dan mengekspor **履歴書 (Rirekisho)** standar Jepang dengan format 14 kolom (`A:N`), dilengkapi kolom eksplisit **`勤務地` (Lokasi / 47 Prefektur Resmi)** dan **`在留資格・区分` (Jenis Visa / Status)** pada riwayat pekerjaan.

🌐 **Live Demo (GitHub Pages):** https://rizusensei.github.io/rirekisho-studio/

## Fitur Utama

- **Dashboard Multi-Kandidat (`localStorage`)**: Panduan cepat 4 langkah, ringkasan status validasi, pencarian/filter, Backup/Impor JSON, serta ekspor rekap **`候補者リスト (.xlsx)`**.
- **Format 1:1 Rirekisho + Kolom Eksplisit Visa & Lokasi**:
  - Tabel `職歴` menampilkan 7 kolom jelas: `入社年月`, `退職年月`, `会社名`, `勤務地`, `在留資格・区分`, `仕事`, `仕事内容`.
  - Dropdown resmi **47 Prefektur Jepang (`都道府県`)** untuk mencegah salah eja (seperti `北海道県`).
  - Sinkronisasi otomatis **`日本への渡航履歴`** dan perhitungan otomatis **`特定技能残日数`** (terhadap batas 5 tahun / 1.825 hari).
- **Kamus Master Offline Lengkap**:
  - Mendukung seluruh **16 Bidang Tokutei Ginou (特定技能 / SSW)** (termasuk 4 bidang 2024: `自動車運送業`, `鉄道`, `林業`, `木材産業`) dan kategori **`技能実習`**.
  - Master sertifikat baku (`JFT-Basic A2`, `JLPT N5–N1`, `J.TEST`, `NAT-TEST`, 16 ujian SSW, `技能検定 随時3級/専門級`, SIM/Forklift), jurusan SMK/Universitas, konverter **Auto Katakana**, dan template `日本での目標`.
- **Input Tanggal Bebas Masalah Locale**:
  - `dd/mm/yyyy` untuk Tanggal Lahir (`生年月日` → hitung usia otomatis), `作成日`, dan tanggal sertifikat.
  - `mm/yyyy` (ketik langsung atau popover pilih bulan/tahun) untuk Pendidikan (`最終学歴`) dan Riwayat Kerja (`職歴`).
- **Crop Pas Foto 3×4 Otomatis**: Potong dan kompresi foto (`360×480px`) agar proporsi kotak foto tepat 3:4 tanpa `空白` di Preview A4 maupun Excel `.xlsx`.
- **Toggle Output Bahasa**: Pilih **`Bilingual (Sheet)`** atau **`Full 日本語`** sebelum ekspor ke **Excel (`.xlsx`)** atau **Cetak / PDF (A4)**, plus tombol **Hide / Show Live Preview**.
- **Pre-Flight Quality Check (`品質チェック`)**: Deteksi otomatis data kurang, urutan kronologi, kata Indonesia tertinggal, hingga tanda baca Latin dengan **1-Click Auto-Fix**.

## Pengembangan Lokal

```bash
npm install
npm run dev      # Jalankan dev server
npm run build    # Build produksi statis ke folder dist/
```
