# AGENTS.md — Panduan Kerja & Pagar Disiplin KantinBite 2.0

Dokumen ini adalah **aturan wajib (Single Source of Truth)** yang harus dipatuhi pada setiap tahap pembuatan komponen, aset visual, layar, dan fitur **KantinBite 2.0** agar seluruh 13 layar tetap konsisten, nyaman di mata, dan bebas kemunduran ke gaya lama.

---

## 1. Sumber Kebenaran Proyek
Sebelum membuat atau mengubah layar/komponen apa pun, selalu rujuk dokumen berikut:
- `docs/PRD.md` — Spesifikasi produk, 13 layar wajib, 4 fitur peningkatan v2.0, bahasa pasar, dan skema data.
- `docs/DESIGN.md` — Sistem desain *Warm Commercial Fintech-POS* (token warna 60-30-10, tipografi finansial, jarak, komponen baku).
- `docs/WORKFLOW_FLOWCHART.md` — Peta alur harian Subuh–Sore, navigasi 5 tab + 13 layar, dan *flowchart* state setiap modul.
- `docs/ASSET_PLAN.md` — Strategi paket aset ilustrasi *Modern Flat Editorial*, katalog jajanan, dan ikon vektor minimalis.
- `docs/ROADMAP.md` — Urutan pengerjaan bertahap dari fondasi hingga audit akhir.
- `docs/references/` — Arsip riset awal, 5 gambar referensi visual, dan catatan kritik keharmonisan warna.

---

## 2. Aturan Mutlak Teknis & Arsitektur
1. **Stack & SDK Terkunci:** React Native + **Expo SDK 58** (`package.json` jangan di-downgrade). Seluruh aplikasi harus berjalan 100% mandiri (*offline-first*) menggunakan `AsyncStorage` (`src/db/storage.js`) dan fungsi hitung deterministik (`src/utils/calculations.js`, `src/utils/formatters.js`).
2. **Tanpa Server / Backend Cloud:** Semua data disimpan lokal di HP pengguna dan mendukung cadangkan/pulihkan salinan data lokal.
3. **Android Yoga Flexbox & Safe Area:**
   - Gunakan `useSafeAreaInsets()` pada header, dock navigasi bawah, dan floating checkout bar agar tidak pernah bertabrakan dengan status bar maupun tombol navigasi Android.
   - Pastikan seluruh `ScrollView` / `FlatList` memiliki `paddingBottom` lega (`>= 104` di layar normal, `>= 180` di layar Kasir saat floating checkout bar aktif).
   - Area sentuh minimum untuk setiap tombol/kontrol interaktif adalah **`48×48dp`** (`minHeight: 48`, `minWidth: 48` atau `hitSlop`).
4. **Kualitas Kode:** Gunakan `StyleSheet.create` yang bersih, modular (usahakan <500 baris per file layar dengan memecah komponen berulang ke `src/components/`), tanpa `console.log` liar, dan pastikan nol *broken import*.

---

## 3. Aturan Mutlak Desain Visual (*Anti-Regression Guardrails*)
1. **Palet Warna Tunggal Tanpa Bentrok (60–30–10):**
   - **60% Kanvas:** `#F7F6F2` (*Warm Porcelain Linen*).
   - **30% Kartu:** `#FFFFFF` (*Pure White*) dengan border ultra-halus `#ECE8E1` (`1px`) atau permukaan tonal lembut `#F1EFE9` / `#E9F3EF`.
   - **10% Aksen Utama Tunggal:** **Deep Pandan Forest (`#115E48`)** + **Charcoal (`#181512`)**.
   - **DILARANG** memakai dua warna aksen kuat berseberangan (mis. Hijau Tua + Oranye Bata sekaligus sebagai warna utama).
   - **DILARANG** memakai border kuning/oranye tebal, efek 3D tekan bawah (*bottom ledge* 3–4px), latar serba kuning mentega, atau badge pastel pucat berkontras rendah.
   - Warna merah (`#C62828`) dan amber (`#B45309`) **hanya** untuk makna semantik (piutang, pengeluaran, stok menipis/habis).
2. **Header Native Ramping:**
   - Gunakan header bersih setinggi `56–60px` seperti aplikasi komersial asli (Ref 1–5).
   - **DILARANG** membuat ulang spanduk ilustrasi besar `220px` bergambar kanopi/jendela di setiap layar.
3. **Tipografi Finansial & Keterbacaan:**
   - Wajib `fontVariant: ['tabular-nums']` pada semua nominal Rupiah, kuantitas, dan angka persentase.
   - Seluruh angka Rupiah harus bulat bersih tanpa desimal (menggunakan `formatRupiah`).
   - Ukuran teks minimum adalah **`12px`** (dilarang memakai teks 9–11px).
4. **Ilustrasi & Ikon Proporsional:**
   - Ilustrasi *Modern Flat Editorial* hanya ditempatkan pada 3–4 titik strategis (*Auth/PIN*, *Empty State*, *Mitra/Podium*) dengan latar `#F7F6F2` menyatu mulus.
   - Ikon UI kecil wajib memakai vektor garis minimalis seragam (`1.75–2px`), tanpa gaya stiker kartun bergaris tebal.

---

## 4. Aturan Bahasa Antarmuka (Copywriting Pasar & Dapur)
- Seluruh teks di dalam aplikasi wajib memakai **bahasa Indonesia pasar & dapur sehari-hari** yang alami, hangat, ringkas, dan mudah dipahami pedagang (contoh: *Uang Kas di Laci*, *Belanja Subuh*, *Modal per Kue*, *Titip Pagi*, *Sisa Retur Sore*, *Setoran Bersih*, *Cek Laci Sore*, *Pengurus Kantin*, *Salinan Data Usaha*).
- **DILARANG** menampilkan jargon teknis, akademik, akuntansi kaku, atau istilah AI/developer di dalam UI (dilarang: *PIC*, *JSON*, *Offline-First*, *Expo*, *React Native*, *COGS*, *SKU*, *Database*, *Proyeksi*, *Rekapitulasi*, *AI*).

---

## 5. Daftar Cek Wajib Sebelum Menyelesaikan Setiap Layar
- [ ] Header ramping bersih, tidak memakan >15% tinggi layar.
- [ ] Rasio kontras teks utama & tombol solid lolos **WCAG 2.1 AA (≥4,5:1)**.
- [ ] Nol border tebal/3D dan nol kotak bersarang berlapis (*anti-borderitis*).
- [ ] Nol teks `<12px` dan nol label terpotong (*truncation*) di layar 360dp.
- [ ] Semua nominal Rupiah bulat & memakai `tabular-nums`.
- [ ] Tab aktif pada dock navigasi bawah sesuai dan tidak menutupi konten bawah.
- [ ] Seluruh aksi nyata terhubung ke `src/db/storage.js` dan langsung tersimpan lokal.
