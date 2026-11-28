# AGENTS.md — Panduan Kerja & Pagar Disiplin KantinBite 2.0

Dokumen ini adalah **aturan wajib (Single Source of Truth)** yang harus dipatuhi pada setiap tahap pembuatan komponen, aset visual, layar, dan fitur **KantinBite 2.0** agar seluruh 15 layar tetap tajam, modern, konsisten, dan setara kualitas komersial *Sogee POS* & *Sales Management*.

---

## 1. Sumber Kebenaran Proyek
Sebelum membuat atau mengubah layar/komponen apa pun, selalu rujuk dokumen berikut:
- `docs/PRD.md` — Spesifikasi produk, 15 layar wajib (termasuk `WelcomeScreen` & `ShopSetupScreen`), arsitektur multi-akun toko lokal, bahasa pasar, dan skema data.
- `docs/DESIGN.md` — Sistem desain *Clean Commercial POS & Modern Sales Dashboard* (palet putih bersih + Charcoal `#121212` + kartu tonal hidup, tipografi terkunci *Plus Jakarta Sans*, grid menu 4×2 ikon garis monokrom + `Semua Menu`, dan animasi navigasi 60fps).
- `docs/WORKFLOW_FLOWCHART.md` — Peta alur buka aplikasi multi-toko, alur harian Subuh–Sore, navigasi 5 tab + 15 layar, dan *flowchart* state setiap modul.
- `docs/ASSET_PLAN.md` — Strategi paket 4 ilustrasi editorial tinta hitam di atas putih murni `#FFFFFF` dan 10 foto studio jajanan seragam `#F5F4F1`.
- `docs/ROADMAP.md` — Urutan pengerjaan bertahap dari fondasi hingga Tahap 5A-1, 5A-2, 5B, dan 5C.
- `docs/references/` — Arsip 5 referensi visual utama (`ref_01_onigakari_pos.png`, `ref_02_sales_tracking.png`, dst.).

---

## 2. Aturan Mutlak Teknis & Arsitektur
1. **Stack & SDK Terkunci:** React Native + **Expo SDK 58** (`package.json` jangan di-downgrade). Seluruh aplikasi berjalan 100% mandiri (*offline-first*) menggunakan `AsyncStorage` ber-isolasi multi-toko (`src/db/storage.js`) yang siap dimigrasi ke `expo-sqlite` di Tahap 5B, serta fungsi hitung deterministik (`src/utils/calculations.js`, `src/utils/formatters.js`).
2. **Tipografi Terkunci (`expo-font` + `@expo-google-fonts/plus-jakarta-sans`):**
   - Muat seluruh bobot *Plus Jakarta Sans* (`400Regular`, `500Medium`, `600SemiBold`, `700Bold`, `800ExtraBold`) di `App.js` sebelum merender navigasi.
   - **WAJIB** menerapkan `fontFamily` eksplisit dari `FONT` (`src/theme/tokens.js`) pada setiap `<Text>` dan `<TextInput>` agar font tema bawaan HP Android tidak pernah membajak tampilan aplikasi.
   - **Aturan Android Penting:** Jangan menggabungkan `fontWeight` bersama nama font berbobot seperti `'PlusJakartaSans_700Bold'` karena Android dapat kembali ke font bawaan sistem. Gunakan `FONT.bold` tanpa `fontWeight`.
3. **Android Yoga Flexbox & Safe Area:**
   - Gunakan `useSafeAreaInsets()` pada header, **Floating Pill Dock**, modal lembar bawah, dan floating checkout bar.
   - Pastikan seluruh `ScrollView` / `FlatList` memiliki `paddingBottom` lega (`>= 120` di layar normal di atas Floating Pill Dock, `>= 188` di layar Kasir saat checkout bar aktif).
   - Area sentuh minimum setiap kontrol interaktif adalah **`48×48dp`**.
4. **Modularitas Kode:** Setiap layar wajib ramping (`<500` baris); pecah modal/bottom sheet seperti `DrawerCheckModal.js`, `AllMenuSheet.js`, `CashEntryModal.js`, `TransactionDetailModal.js`, dan `HomeMenuGrid.js` ke `src/components/`. Nol `console.log` liar dan nol *broken import*.

---

## 3. Aturan Mutlak Desain Visual (*Anti-Regression Guardrails*)
1. **Atmosfer Warna Tajam & Semantik Finansial:**
   - **Kanvas Layar:** Putih murni (`#FFFFFF`) untuk `WelcomeScreen`, `ShopSetupScreen`, & `AuthScreen`; *Soft Neutral Canvas* (`#F5F5F7`) untuk `DashboardScreen` dan layar operasional.
   - **Aksi Primer & Tipografi Utama:** **Charcoal Hitam Pekat (`#121212`)**.
   - **Warna Nominal Arus Kas (WAJIB):** Pemasukan positif (`+Rp ...`) selalu **hijau emerald (`#15803D`)** dan pengeluaran negatif (`-Rp ...`) selalu **merah semantik tegas (`#DC2626`)** di Catatan Kas maupun seluruh riwayat transaksi.
   - **Kartu Metrik Tonal Hidup (2×2 Grid):** Sage (`#ECF5EC`), Rose (`#FBECEB`), Sand (`#F7F1E8`), Lilac (`#EFEDF8`), serta batang grafik Soft Coral (`#F29C96`) + Periwinkle (`#B9B6F8`).
   - **DILARANG** membuat hero hijau tua pekat raksasa, pil horizontal terpotong di tepi kanan Beranda, kotak abu-abu kaku ber-border pada ikon menu, tombol tengah navbar lonjong gendut, border 3D tekan bawah, 12 kotak keypad PIN ber-border kaku, atau catatan promosi kecil di bawah CTA `WelcomeScreen`.
2. **Grid Menu 4×2 Ikon Garis Monokrom + Lembar "Semua Menu" (`HomeMenuGrid` & `AllMenuSheet`):**
   - Beranda memakai 1 kartu putih bersih berformat **grid 4×2** (7 fitur utama + tombol ke-8 **Semua Menu** berikon 4 titik membulat), menggunakan ikon garis hitam monokrom **Charcoal `#121212`** di atas lingkaran netral tipis **`#F3F3F5`** (`MenuLineIcon` / `MenuDuotoneIcon`) agar selaras dengan nuansa minimalis *Sogee POS*.
   - Mengetuk **Semua Menu** membuka `AllMenuSheet` meluncur dari bawah yang mengelompokkan seluruh fitur ke dalam 3 kartu kategori: *Jualan & Konsinyasi*, *Dapur & Modal HPP*, dan *Keuangan & Toko* (label pendek anti-terpotong seperti `Akun Toko`).
3. **Navigasi & Animasi 60fps (`BottomDockNav`, `App.js`, `ScalePressable`):**
   - `BottomDockNav` dipasang persisten di tingkat root `App.js` pada 5 tab utama dengan **indikator lingkaran putih meluncur halus (*spring sliding indicator*)** `useNativeDriver: true`.
   - Perpindahan antar 5 tab utama memakai transisi geser kontekstual (`slide_from_right` saat menuju tab kanan, `slide_from_left` saat kembali ke tab kiri).
   - Layar detail, modal, `AllMenuSheet`, `CashEntryModal`, `TransactionDetailModal`, dan `DrawerCheckModal` meluncur naik halus dari bawah (`slide_from_bottom` / `spring translateY`).
   - Gunakan `ScalePressable` untuk umpan balik sentuh *scale* ringan 60fps pada kartu, tombol, dan ikon interaktif.
4. **Tipografi Finansial & Nol Teks Terpotong di 360dp:**
   - Wajib `fontVariant: ['tabular-nums']`, nominal Rupiah bulat bersih, dan ukuran teks minimum **`12px`**.
   - Hindari simbol `•` yang tidak perlu pada sapaan Beranda (`Selamat pagi, Bunda`) maupun titik hijau ala status online pada status laci (`Laci cocok (16.15)`), ringkas label pendukung (`+Rp 400/pcs`), dan pakai nama jajanan pasar yang alami (*Risol Ayam*, *Pastel Sayur*, *Dadar Gulung*, *Lemper Ayam*) agar terbaca utuh tanpa terpotong (`...`) di layar 360dp.
5. **Aset Visual:**
   - 4 ilustrasi editorial tinta hitam `#121212` di latar `#FFFFFF` murni (`welcomeEditorial`, `emptyLedger`, `emptySearch`, `partnerHandshake`).
   - 10 foto studio kuliner bersih di atas permukaan `#F5F4F1` untuk Etalase, Kasir, & Galeri Racik Resep.

---

## 4. Aturan Bahasa Antarmuka (Copywriting Pasar & Dapur)
- Wajib bahasa Indonesia pasar & dapur sehari-hari yang hangat dan ringkas (*Uang Kas di Laci*, *Belanja Subuh*, *Modal per Kue*, *Titip Pagi*, *Sisa Retur Sore*, *Setoran Bersih*, *Cek Laci Sore*, *Pengurus Kantin*, *Salinan Data Usaha*).
- **DILARANG** menampilkan jargon teknis/developer/akuntansi kaku di dalam UI (*PIC*, *JSON*, *Offline-First*, *Expo*, *React Native*, *COGS*, *SKU*, *Database*, *Proyeksi*, *Rekapitulasi*, *AI*).

---

## 5. Daftar Cek Wajib Sebelum Menyelesaikan Setiap Layar
- [ ] Seluruh `<Text>` dan `<TextInput>` memakai `FONT.*` (*Plus Jakarta Sans*) tanpa `fontWeight`.
- [ ] Nominal masuk hijau (`#15803D`) & nominal keluar merah (`#DC2626`), bulat, dan `tabular-nums`.
- [ ] Nol teks terpotong (`...`) di nama kue, kantin, dan status laci pada layar 360dp.
- [ ] Nol teks `<12px`, nol border 3D, nol kotak kaku pada ikon menu atau keypad PIN.
- [ ] Interaksi tombol/kartu memakai `ScalePressable` dan modal/detail meluncur naik halus.
- [ ] `paddingBottom >= 120` di atas *Floating Pill Dock* dan seluruh aksi tersimpan ke `src/db/storage.js`.
