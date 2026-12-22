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
   - **1 Warna Brand Utama (`#115E48` Deep Pandan) & Konsistensi Lintas Layar:** Sesuai masukan dosen (konsistensi 1 warna brand ala DANA/BRImo), **Deep Pandan (`#115E48`)** dipakai seragam sebagai warna brand utama pada seluruh tombol CTA primer (`PrimaryButton`, bar checkout Kasir, tombol simpan modal), tab/pil filter aktif (`Antar Pagi / Rekap Sore`, mitra aktif, tanggal kalender terpilih), indikator aktif `BottomDockNav`, saklar aktif, dan grafik/heatmap `FinanceReport` (skala Deep Pandan + mint `#86EFAC` / sage). Di katalog Kasir, tombol `+` & stepper memakai permukaan netral tenang (`#F5EFEF`) / `#121212` agar mata fokus ke foto jajanan dan harga. **Charcoal (`#121212`)** tetap menjadi tinta utama, ilustrasi editorial, dan garis tepi kontras tinggi.
   - **Struktur `0e39e08` WAJIB Dipertahankan (Anti-Over-Redesign):** **DILARANG** menghapus `Floating Pill Dock` atau menggantinya dengan bar datar penuh, **DILARANG** mengubah `HeroBalanceCard` putih bersih menjadi blok hero hijau tua raksasa atau menambahkan lingkaran dekoratif AI, dan **DILARANG** menghapus 4 kartu KPI tonal (`tileSage`, `tileRose`, `tileSand`, `tileLilac`).
   - **Pil Lencana & Tombol Solid Tajam (Nol Pastel Pudar):** Hindari tombol/badge berlatar pastel pudar berborder tipis (`whatsappSoft`+`whatsappBorder`, `accentPandanSoft`+`accentPandanBorder` pada tombol/pil). Tombol WA memakai **solid `#118341`** dengan ikon/teks putih (atau `#FFFFFF` bertepi `#DCDFE4`). Status positif/persentase naik/aktif memakai mint solid segar (`#86EFAC`) teks `#121212` atau `#115E48` teks putih; turun/peringatan memakai Soft Coral solid (`#F29C96`) teks `#121212`; tag netral/channel (`Titip`, `Toko Contoh`, `QRIS`) memakai netral `#EFEFF3` teks `#121212` atau `#FFFFFF` bertepi `#DCDFE4`.
   - **Warna Nominal Arus Kas (WAJIB):** Pemasukan positif (`+Rp ...`) selalu **hijau emerald (`#15803D`)** dan pengeluaran negatif (`-Rp ...`) selalu **merah semantik tegas (`#DC2626`)** di Catatan Kas maupun seluruh riwayat transaksi.
   - **Kartu Metrik Tonal Hidup (2×2 Grid Sejajar 50:50) & Visualisasi Laporan:** Sage (`#ECF5EC`), Rose (`#FBECEB`), Sand (`#F7F1E8`), Lilac (`#EFEDF8`), serta grafik batang dan **Peta Ramai Jualan** 28 hari (4×7 kotak membulat) di `FinanceReportScreen` selaras keluarga **Deep Pandan (`#115E48`)** tanpa bentrok banyak warna acak.
   - **DILARANG** membuat hero hijau tua pekat raksasa, border hijau pada kartu saldo, lingkaran dekorasi AI, tombol `+` hijau bertumpuk di Kasir, tombol/lencana pastel pudar berborder tipis (`whatsappSoft`/`accentPandanSoft`), `Alert.alert` bawaan OS, 7 warna ikon pelangi di grid Beranda, tombol navigasi duplikat di header Beranda, pil horizontal terpotong di tepi kanan (`390dp`), border 3D tekan bawah, 12 kotak keypad PIN ber-border kaku, atau catatan promosi kecil di bawah CTA `WelcomeScreen`.
2. **Grid Menu 4×2 Monokrom + Header Beranda Ringkas (`HomeMenuGrid` & `AllMenuSheet`):**
   - Header atas Beranda mengikuti komposisi *Sales Management*: pil profil usaha lega di kiri + cukup 2 tombol bulat utilitas di kanan (**Kunci Layar / Ganti Toko** dan tombol cepat **`+` Catat Kas**).
   - Beranda memakai **grid 4×2** bersih (7 fitur utama + tombol ke-8 **Semua Menu**), dengan **ikon garis monokrom Charcoal (`#121212`) seragam di atas lingkaran netral tenang (`#F3F3F5`)** tanpa warna pelangi.
   - Mengetuk **Semua Menu** membuka `AllMenuSheet` meluncur dari bawah (mendukung *swipe-down* lewat grab handle) yang mengelompokkan seluruh fitur ke dalam 3 grup bersih: *Jualan & Konsinyasi*, *Dapur & Modal HPP*, dan *Keuangan & Toko*.
3. **Navigasi, Haptics & Animasi 60fps (`BottomDockNav`, `App.js`, `ScalePressable`, `src/utils/haptics.js`):**
   - Layar muat awal (`App.js`) memakai **Branded Animated Loading Screen** monogram `KB` Deep Pandan memantul lembut lalu transisi fade halus.
   - `BottomDockNav` dipasang persisten di tingkat root `App.js` pada 5 tab utama dengan label 1 kata rapi (`Beranda`, `Titip`, `Kasir`, `Resep`, `Toko`), warna aktif **Deep Pandan (`#115E48`)**, alas gradasi putih tipis di bagian bawah layar agar teks gulir tidak bocor di belakang pil melayang, dan **animasi slide pegas (`Animated.spring`)** mulus di Android maupun Expo Web (`useNativeDriver: Platform.OS !== 'web'`).
   - Seluruh notifikasi, validasi, dan konfirmasi hapus/reset memakai UI in-app (`AppToast` + `AppConfirmDialog`) beridentitas `#115E48` — **nol `Alert.alert`** bawaan sistem.
   - Seluruh umpan balik getar memakai `expo-haptics` melalui helper lintas platform (`Platform.OS !== 'web'`). Animasi memakai `Animated` bawaan RN & `PanResponder` (*swipe-down* modal, centang sukses SVG spring pop, bounce badge keranjang Kasir, dan efek goyang saat PIN salah).
4. **Tipografi Finansial, Anti-Terpotong (`...`), Jam 24h, Backdate & Rincian Kue:**
   - Wajib `fontVariant: ['tabular-nums']`, nominal besar di kartu KPI 2 kolom diringkas rapi (`Rp 12,5 jt`, `Rp 1,11 M`) + `adjustsFontSizeToFit` dengan nominal penuh tampil saat diketuk. Nama kue, mitra, dan judul transaksi bebas `...` di layar `360dp` (jangan batasi `numberOfLines={1}` pada teks judul/nama).
   - Riwayat transaksi dikelompokkan berdasarkan header tanggal (*Hari Ini*, *Kemarin*, *27 Nov*) dengan format jam seragam `24h` (`HH:mm`).
   - `CashEntryModal`, `MarketShoppingScreen`, dan `ConsignmentScreen` mendukung pilih tanggal mundur (*backdate*) via `DateSelectorField` (di `ConsignmentScreen`, pil tanggal terpisah rapi dari baris chip mitra); Kalender di Laporan Laba menampilkan `DailySnackBreakdownCard` (*Rincian Kue Laku* Kasir vs Titip).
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

---

## 6. Code Knowledge Graph (Graphify)
- **Sebelum `grep` luas atau membuka banyak file**, baca `graphify-out/GRAPH_REPORT.md` atau jalankan `graphify query "<pertanyaan>"` / `graphify explain "<simbol>"` / `graphify path "A" "B"` terhadap `graphify-out/graph.json`.
- **Setelah perubahan kode besar**, perbarui graph dengan `graphify update .` (AST lokal, `$0` token LLM).
- Skill lokal proyek tersedia di `.agents/skills/graphify/SKILL.md`.
