# AGENTS.md — Panduan Kerja & Pagar Disiplin KantinBite 2.0

Dokumen ini adalah **aturan wajib (Single Source of Truth)** yang harus dipatuhi pada setiap tahap pembuatan komponen, aset visual, layar, dan fitur **KantinBite 2.0** agar seluruh 14 layar tetap tajam, modern, konsisten, dan setara kualitas komersial *Sogee POS* & *Sales Management*.

---

## 1. Sumber Kebenaran Proyek
Sebelum membuat atau mengubah layar/komponen apa pun, selalu rujuk dokumen berikut:
- `docs/PRD.md` — Spesifikasi produk, 14 layar wajib (termasuk `WelcomeScreen`), 4 fitur peningkatan v2.0, bahasa pasar, dan skema data.
- `docs/DESIGN.md` — Sistem desain *Clean Commercial POS & Modern Sales Dashboard* (palet putih bersih + Charcoal `#121212` + kartu tonal hidup, tipografi terkunci *Plus Jakarta Sans*, Floating Pill Dock).
- `docs/WORKFLOW_FLOWCHART.md` — Peta alur harian Subuh–Sore, navigasi 5 tab + 14 layar, dan *flowchart* state setiap modul.
- `docs/ASSET_PLAN.md` — Strategi paket 4 ilustrasi editorial tinta hitam di atas putih murni `#FFFFFF` (*Sogee POS style*) dan visual jajanan.
- `docs/ROADMAP.md` — Urutan pengerjaan bertahap dari fondasi hingga audit akhir.
- `docs/references/` — Arsip 5 referensi visual utama (`ref_01_onigakari_pos.png`, `ref_02_sales_tracking.png`, dst.).

---

## 2. Aturan Mutlak Teknis & Arsitektur
1. **Stack & SDK Terkunci:** React Native + **Expo SDK 58** (`package.json` jangan di-downgrade). Seluruh aplikasi berjalan 100% mandiri (*offline-first*) menggunakan `AsyncStorage` (`src/db/storage.js`) dan fungsi hitung deterministik (`src/utils/calculations.js`, `src/utils/formatters.js`).
2. **Tipografi Terkunci (`expo-font` + `@expo-google-fonts/plus-jakarta-sans`):**
   - Muat seluruh bobot *Plus Jakarta Sans* (`400Regular`, `500Medium`, `600SemiBold`, `700Bold`, `800ExtraBold`) di `App.js` sebelum merender navigasi.
   - **WAJIB** menerapkan `fontFamily` eksplisit dari `FONT` (`src/theme/tokens.js`) pada setiap `<Text>` dan `<TextInput>` agar font tema bawaan HP Android tidak pernah membajak tampilan aplikasi.
   - **Aturan Android Penting:** Jangan menggabungkan `fontWeight` (mis. `'700'`) bersama nama font berbobot seperti `'PlusJakartaSans_700Bold'` karena Android dapat kembali ke font bawaan sistem. Gunakan `FONT.bold` tanpa `fontWeight`.
3. **Android Yoga Flexbox & Safe Area:**
   - Gunakan `useSafeAreaInsets()` pada header, **Floating Pill Dock**, dan floating checkout bar agar tidak pernah bertabrakan dengan status bar maupun tombol navigasi Android.
   - Pastikan seluruh `ScrollView` / `FlatList` memiliki `paddingBottom` lega (`>= 120` di layar normal di atas Floating Pill Dock, `>= 188` di layar Kasir saat checkout bar aktif).
   - Area sentuh minimum setiap tombol/kontrol interaktif adalah **`48×48dp`**.
4. **Kualitas Kode:** Modular (`<500` baris per layar), pakai `StyleSheet.create`, tanpa `console.log` liar, dan nol *broken import*.

---

## 3. Aturan Mutlak Desain Visual (*Anti-Regression Guardrails*)
1. **Atmosfer Warna Tajam & Modern (*Sogee POS + Sales Management*):**
   - **Kanvas Layar:** Putih murni (`#FFFFFF`) untuk `WelcomeScreen` & `AuthScreen`; *Soft Neutral Canvas* (`#F5F5F7`) untuk `DashboardScreen` dan layar operasional agar kartu putih murni (`#FFFFFF`) terangkat bersih tanpa border berat.
   - **Aksi Primer & Tipografi Utama:** **Charcoal Hitam Pekat (`#121212`)** — tombol utama berbentuk pil hitam pekat, angka saldo tegas, ikon tab aktif tajam.
   - **Kartu Metrik Tonal Hidup (2×2 Grid & Grafik):** Permukaan tonal lembut tanpa border kasar: Sage Segar (`#ECF5EC`), Soft Rose (`#FBECEB`), Warm Sand (`#F7F1E8`), Soft Lilac (`#EFEDF8`), serta aksen grafik Soft Coral (`#F29C96`) + Highlight Periwinkle (`#B9B6F8`).
   - **Aksen Semantik Terukur:** Deep Pandan (`#115E48`) & Emerald (`#15803D`) hanya untuk status positif/untung/lunas; Coral Merah (`#DC2626`) hanya untuk pengeluaran/piutang/menipis; Amber (`#B45309`) hanya untuk peringatan stok.
   - **DILARANG** membuat kartu hero hijau tua pekat raksasa, kotak kolam 8 ikon abu-abu kaku (2×4), tombol tengah navbar lonjong gendut, border 3D tekan bawah, 12 kotak keypad PIN ber-border kaku, atau badge pastel pucat berkontras rendah.
2. **Navigasi Bawah — *Floating Pill Dock* Melayang:**
   - Kapsul melayang ramping (`height: 64`, `borderRadius: 32`) dengan latar `#EFEFEF` / `#F2F1EE` berbayangan lembut, berisi **5 ikon minimalis bersih saja** (tanpa teks label, tanpa tombol tengah gendut).
   - Tab aktif memakai lingkaran putih murni (`#FFFFFF`) dengan ikon `#121212` tajam dan bayangan halus.
3. **Tipografi Finansial & Keterbacaan:**
   - Wajib `fontVariant: ['tabular-nums']` pada semua nominal Rupiah, kuantitas, dan angka persentase.
   - Seluruh angka Rupiah harus bulat bersih tanpa desimal (`formatRupiah`).
   - Ukuran teks minimum adalah **`12px`** (dilarang memakai teks 9–11px).
4. **Ilustrasi Editorial Tinta Hitam di Latar `#FFFFFF` Murni:**
   - Seluruh 4 ilustrasi editorial (`welcomeEditorial`, `emptyLedger`, `emptySearch`, `partnerHandshake`) memakai gaya monoline tinta hitam `#121212` di atas latar **`#FFFFFF` solid murni** sehingga menyatu 100% mulus tanpa bingkai kotak belang.

---

## 4. Aturan Bahasa Antarmuka (Copywriting Pasar & Dapur)
- Seluruh teks wajib memakai **bahasa Indonesia pasar & dapur sehari-hari** yang alami, hangat, ringkas, dan mudah dipahami pedagang (*Uang Kas di Laci*, *Belanja Subuh*, *Modal per Kue*, *Titip Pagi*, *Sisa Retur Sore*, *Setoran Bersih*, *Cek Laci Sore*, *Pengurus Kantin*, *Salinan Data Usaha*).
- **DILARANG** menampilkan jargon teknis, akademik, akuntansi kaku, atau istilah developer di dalam UI (*PIC*, *JSON*, *Offline-First*, *Expo*, *React Native*, *COGS*, *SKU*, *Database*, *Proyeksi*, *Rekapitulasi*, *AI*).

---

## 5. Daftar Cek Wajib Sebelum Menyelesaikan Setiap Layar
- [ ] Seluruh `<Text>` dan `<TextInput>` memakai `FONT.*` (*Plus Jakarta Sans*) tanpa bentrok `fontWeight` Android.
- [ ] Rasio kontras teks utama & tombol Charcoal `#121212` lolos **WCAG 2.1 AA (≥4,5:1)**.
- [ ] Nol kotak belang di belakang ilustrasi, nol border 3D, nol kolam 8 ikon kaku.
- [ ] Nol teks `<12px` dan nol label terpotong di layar 360dp.
- [ ] Semua nominal Rupiah bulat & memakai `tabular-nums`.
- [ ] `FloatingPillDock` melayang rapi dengan `paddingBottom >= 120` pada konten gulir.
- [ ] Seluruh aksi nyata terhubung ke `src/db/storage.js` dan langsung tersimpan lokal.
