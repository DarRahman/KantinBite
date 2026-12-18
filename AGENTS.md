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
1. **Atmosfer Warna Tajam (Charcoal Utama + Deep Pandan <= 10%) & Kurangi Kesan Kartu Bertumpuk:**
   - **Kanvas Layar:** ~90% putih murni (`#FFFFFF`) & netral tenang (`#F7F7F9`) agar daftar transaksi, katalog kasir, dan baris pengaturan mengalir lega dengan garis pemisah tipis (*hairline divider*), hanya blok prioritas yang menonjol sebagai kartu.
   - **Aksi Primer & Kontras Utama:** **Charcoal Hitam Pekat (`#121212`)** untuk tombol CTA utama, bar checkout Kasir, tab/pil filter aktif, dan tombol stepper agar tetap tajam ala *Onigakari POS*. Di katalog Kasir, tombol `+` & stepper memakai permukaan blush/netral tenang (`#F5EFEF`) agar mata fokus ke foto jajanan dan harga.
   - **Identitas Merek Hemat (<= 10%):** **Deep Pandan (`#115E48`)** dibatasi secara hemat hanya sebagai aksen identitas (monogram/avatar toko, indikator tab aktif di `BottomDockNav`, saklar aktif, badge `QRIS`, dan 1 aksen kecil pada kartu saldo putih bersih tanpa border hijau).
   - **Warna Nominal Arus Kas (WAJIB):** Pemasukan positif (`+Rp ...`) selalu **hijau emerald (`#15803D`)** dan pengeluaran negatif (`-Rp ...`) selalu **merah semantik tegas (`#DC2626`)** di Catatan Kas maupun seluruh riwayat transaksi.
   - **Kartu Metrik Tonal Hidup (2×2 Grid Sejajar 50:50):** Sage (`#ECF5EC`), Rose (`#FBECEB`), Sand (`#F7F1E8`), Lilac (`#EFEDF8`), serta batang grafik ala *Sales Management*: **Soft Coral (`#F29C96`)** untuk harian + **Periwinkle (`#B9B6F8`)** untuk hari aktif terpilih.
   - **DILARANG** membuat hero hijau tua pekat raksasa, border hijau pada kartu saldo, tombol `+` hijau bertumpuk di Kasir, pil horizontal terpotong di tepi kanan Beranda, kotak abu-abu kaku ber-border pada ikon menu, border 3D tekan bawah, 12 kotak keypad PIN ber-border kaku, atau catatan promosi kecil di bawah CTA `WelcomeScreen`.
2. **Grid Menu 4×2 Berwarna Lembut + Lembar "Semua Menu" (`HomeMenuGrid` & `AllMenuSheet`):**
   - Beranda memakai **grid 4×2** bersih (7 fitur utama + tombol ke-8 **Semua Menu**), dengan sentuhan warna pastel lembut yang berbeda dan serasi di setiap fungsi ikon agar pemilik usaha langsung mengenali letak menu sekilas.
   - Mengetuk **Semua Menu** membuka `AllMenuSheet` meluncur dari bawah (mendukung *swipe-down* lewat grab handle) yang mengelompokkan seluruh fitur ke dalam 3 grup bersih: *Jualan & Konsinyasi*, *Dapur & Modal HPP*, dan *Keuangan & Toko*.
3. **Navigasi, Haptics & Animasi 60fps (`BottomDockNav`, `App.js`, `ScalePressable`, `src/utils/haptics.js`):**
   - Layar muat awal (`App.js`) memakai **Branded Animated Loading Screen** monogram `KB` Deep Pandan memantul lembut lalu transisi fade halus.
   - `BottomDockNav` dipasang persisten di tingkat root `App.js` pada 5 tab utama dengan label 1 kata rapi (`Beranda`, `Titip`, `Kasir`, `Resep`, `Toko`), warna aktif **Deep Pandan (`#115E48`)**, dan indikator pil aktif yang selalu sinkron seketika di Android maupun Expo Web.
   - Kasir (`PosScreen` + `PosCheckoutModal` + `ReceiptScreen`) mendukung pilihan **Tunai** (bawaan, masuk Uang Kas di Laci) dan **QRIS** (tercatat sebagai omzet/pemasukan dengan lencana `QRIS`, terpisah dari uang tunai fisik di laci agar `Cek Laci Sore` tetap akurat).
   - Seluruh umpan balik getar memakai `expo-haptics` melalui helper lintas platform (`Platform.OS !== 'web'`). Animasi memakai `Animated` bawaan RN & `PanResponder` (*swipe-down* modal, centang sukses SVG spring pop, bounce badge keranjang Kasir, dan efek goyang saat PIN salah).
4. **Tipografi Finansial, Anti-Terpotong (`...`), Backdate & Rincian Kue:**
   - Wajib `fontVariant: ['tabular-nums']`, nominal besar di kartu KPI 2 kolom diringkas rapi (`Rp 12,5 jt`, `Rp 1,11 M`) + `adjustsFontSizeToFit` dengan nominal penuh tampil saat diketuk.
   - Riwayat transaksi dikelompokkan berdasarkan header tanggal (*Hari Ini*, *Kemarin*, *27 Nov*) tanpa teks terpotong.
   - `CashEntryModal`, `MarketShoppingScreen`, dan `ConsignmentScreen` mendukung pilih tanggal mundur (*backdate*) via `DateSelectorField`; Kalender di Laporan Laba menampilkan `DailySnackBreakdownCard` (*Rincian Kue Laku* Kasir vs Titip).
5. **Aset Visual:**
   - 4 ilustrasi editorial tinta hitam `#121212` di latar `#FFFFFF` murni, termasuk ilustrasi **tampak samping 2D datar murni** (`welcome_editorial_flat_1797593046672.jpg`) di `WelcomeScreen`.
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
