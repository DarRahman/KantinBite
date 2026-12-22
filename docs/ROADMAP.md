# Roadmap Pembangunan — KantinBite 2.0

Peta jalan pengerjaan bertahap **KantinBite 2.0** di atas Expo SDK 58 (*Clean Commercial POS & Modern Sales Dashboard*).

---

## Fase 0 — Clean-Slate & Dokumentasi *(Selesai)*
- [x] Pembersihan total tampilan lama & pengarsipan 5 referensi visual di `docs/references/`.
- [x] Pembaruan `AGENTS.md`, `docs/PRD.md`, `docs/DESIGN.md`, `docs/ASSET_PLAN.md`, dan `docs/ROADMAP.md` mengikuti kompas *Sogee POS* + *Sales Management*.

---

## Fase 1 — Fondasi Data v2.0, Kunci Font *Plus Jakarta Sans* & UI Kit *(Selesai)*
- [x] `src/db/storage.js` v2.0 (konsinyasi multi-kue, arus kas bertanggal `dateISO` + `source`, log `Cek Laci Sore`).
- [x] Kunci font **`Plus Jakarta Sans`** via `expo-font` + `@expo-google-fonts/plus-jakarta-sans` di `package.json` & `App.js`.
- [x] Token desain baru (`src/theme/tokens.js`) + komponen inti: `BottomDockNav` (**Floating Pill Dock** khusus ikon + *spring sliding indicator* 60fps), `HeroBalanceCard` (kartu saldo putih bersih), `Charts` (grafik batang membulat *Sales Management*), `SnackThumbnail` (6 foto studio kuliner `#F5F4F1`), `HomeMenuGrid` (grid 4×2 ikon garis Charcoal monokrom) + `AllMenuSheet`, `UiPrimitives` (`ScalePressable`), `AppHeader`, `AppIcon`.

---

## Fase 2 — Paket 4 Ilustrasi Editorial + 10 Foto Studio Kuliner *(Selesai)*
- [x] Generate 4 ilustrasi editorial tinta hitam di putih murni `#FFFFFF` (`img_welcome_editorial.jpg`, `img_empty_ledger.jpg`, `img_empty_search.jpg`, `img_partner_handshake.jpg`) & daftarkan ke `src/assets/index.js`.
- [x] Generate 10 foto studio kuliner seragam di latar `#F5F4F1` (`risoles`, `pastel`, `dadar`, `lemper`, `klepon`, `donat`, `tahu`, `bolu`, `gorengan`, `kue`).

---

## Fase 2.5 — 3 Layar Awal & Polish Presisi *(Selesai & Disetujui)*
- [x] `WelcomeScreen.js` — Layar sambutan editorial putih murni ala *Sogee POS*.
- [x] `AuthScreen.js` — Layar kunci PIN modern tanpa 12 kotak border kaku.
- [x] `DashboardScreen.js` — Header kompak, Pencarian Global, Grid Menu 4×2 monokrom + *Semua Menu*, Kartu Saldo Putih Bersih + Cek Laci Sore, Grid KPI 2×2 tonal hidup, Grafik 7 Hari interaktif, Etalase Jajanan vertikal ala *Sogee POS*, Catatan Kas (hijau masuk / merah keluar), & *Floating Pill Dock*.

---

## Fase 3A — Layar Transaksi Utama (3 Layar) *(Selesai & Disetujui)*
- [x] `PosScreen.js` — Kasir Lapak cepat + Floating Dark Checkout Bar `#121212` + `PosCheckoutModal` pembayaran tunai cepat.
- [x] `ConsignmentScreen.js` — Titip Multi-Kue Pagi/Sore + stepper `-1/+1` & ketik manual + chip mitra ringkas + setoran tunai/piutang otomatis.
- [x] `ReceiptScreen.js` — Nota Digital WA (mendukung Kasir & Titip Multi-Kue) + Kirim WhatsApp & Salin Teks.

---

## Fase 3B — Resep & Modal HPP (2 Layar) *(Selesai & Disetujui)*
- [x] `HppScreen.js` — Katalog Resep & HPP (Modal, Potongan, Jual, Untung bersih 1 baris sejajar, filter kategori & pencarian).
- [x] `RecipeEditorScreen.js` — Racik & Edit Resep + unggah foto asli HP / 10 foto studio seragam `#F5F4F1` + rincian bahan live + **Simulator Margin 30% / 40% / 50% + input persen bebas** dengan 1 ketuk *Terapkan Harga*.

---

## Fase 4A — Operasional Dapur & Mitra (4 Layar) *(Selesai & Disetujui)*
- [x] `StockScreen.js` — Gudang Stok Bahan dengan kartu ringkasan aman/menipis, filter cepat, bar kapasitas, stepper `-1/+1` + ketik manual, modal `+ Bahan`, & pintasan Belanja Subuh.
- [x] `MarketShoppingScreen.js` — Checklist Belanja Subuh + tarik otomatis bahan menipis dari Gudang Stok + tombol *Selesai Belanja & Potong Kas* (`addExpenseTransaction`).
- [x] `PartnerDirectoryScreen.js` — Direktori Mitra Kantin dengan ilustrasi editorial `partnerHandshake`, Podium 3 Kantin Terlaris, daftar gerai, tombol *Hubungi WA*, & modal `+ Mitra`.
- [x] `DebtLedgerScreen.js` — Buku Piutang dengan nominal merah tegas `#DC2626`, *Ingatkan WA*, *Tandai Lunas* (otomatis menambah Uang Kas di Laci), & *EmptyStateView* `emptyLedger`.

---

## Fase 4B — Analitik Kalender Harian & Pengaturan Toko (2 Layar) *(Selesai & Disetujui)*
- [x] `FinanceReportScreen.js` — Laporan Laba dengan filter `Hari Ini | 7 Hari | Bulan | Kalender`, **Kalender Harian Interaktif** (penanda tanggal transaksi + ringkasan & daftar transaksi per tanggal terpilih), Grid KPI 2×2 tonal hidup, Grafik Batang Tren, Grafik Donat Porsi Pemasukan, & Riwayat Transaksi.
- [x] `SettingsScreen.js` — Profil Usaha + modal Ubah Profil, Ubah PIN 6 Digit, Kunci Layar Sekarang, Salin & Bagikan Salinan Data Usaha, Pulihkan Salinan Data Usaha, & Reset Data Awal.

---

## Fase 5A — Final Polish UI, Frosted Glass Navbar, Identitas v2.0 & Pembersihan *(Selesai)*
- [x] Upgrade `BottomDockNav` menjadi pil kaca buram transparan tipis (*frosted glass*) dengan kilau halus, garis tepi putih, dan animasi 60fps tetap mulus.
- [x] Pembaruan seluruh aset identitas aplikasi KantinBite 2.0 di `assets/` (`icon.png`, `adaptive-icon.png`, `splash.png`, `favicon.png`) & penyelarasan `app.json` (`2.0.0`).
- [x] Audit & polish mikro 360dp lintas 14 layar (pil kategori `RecipeBasicsCard`, tab periode `FinanceReportScreen`, sel kalender `FinanceCalendarCard`, nol `fontWeight`, `paddingBottom >= 120` di atas dock).
- [x] Pembersihan berkas sisa tak terpakai (`public/assets/aistudio/` & gambar temporer) serta audit statis penuh 0 galat pada seluruh 14 layar nyata.

---

## Fase 5A-1 — Dokumentasi, Multi-Akun Toko Lokal, Onboarding Toko Baru, Catat/Hapus Kas & Grafik Nyata *(Selesai)*
- [x] Sinkronisasi seluruh berkas dokumentasi (`docs/PRD.md`, `docs/WORKFLOW_FLOWCHART.md`, `docs/ASSET_PLAN.md`, `docs/ROADMAP.md`, `AGENTS.md`) menjadi 15 layar & arsitektur multi-toko lokal.
- [x] Fondasi Multi-Akun Toko Lokal di `src/db/storage.js` & `src/db/demoSeed.js` (isolasi 100% per toko, Mode Demo terpisah, PIN aktif/nonaktif, API siap migrasi SQLite).
- [x] Layar ke-15 `ShopSetupScreen.js`, pembaruan `WelcomeScreen.js` (Buat Toko Baru / Coba Mode Demo / Masuk ke Toko Tersimpan + `SavedShopsModal`), & `App.js` *session recall* otomatis.
- [x] Modal **Catat Kas Manual** (`CashEntryModal`) + **Rincian & Hapus Transaksi** (`TransactionDetailModal`) terhubung di Beranda & Laporan Laba.
- [x] Perhitungan **Grafik 7 Hari Nyata** dari transaksi aktual (`computeWeeklyTrendFromActivities`) + tampilan kosong hangat beraksi langsung di Beranda, Kasir Lapak, & Titip Kantin untuk toko baru.

---

## Fase 5A-2 — Perbaikan Bug Kritis, Rombak Komersial Pengaturan, Penutupan Alur End-to-End & Logo v2.0 *(Selesai)*
- [x] Perbaikan bug kritis: ekspor `formatNumber` di `src/utils/formatters.js`, perbaiki prop `rightAction` tombol `+ Kas` di `FinanceReportScreen`, kecualikan `opening_balance` dari omzet harian & grafik 7 hari, dan pastikan toko non-PIN tidak terjebak di layar PIN.
- [x] Rombak komersial `SettingsScreen` 4 grup (*Kelola Toko & Akun*, *Preferensi Kasir & Nota*, *Keamanan Aplikasi*, *Data & Bantuan*) lengkap dengan logo foto toko, `ShopManagerModal`, `ReceiptSettingsModal` (pratinjau nota langsung), `ConsignmentDefaultsModal`, saklar PIN 3-mode, `LocalDataModal` (1 ketuk simpan/pulihkan berkas HP), `QuickGuideModal`, & `AboutAppModal`.
- [x] Polish `AuthScreen` dengan pintasan **Ganti Toko** langsung dari layar kunci PIN.
- [x] Penutupan alur operasional end-to-end: sinkronisasi otomatis **Belanja Subuh → Gudang Stok**, statistik mitra nyata + **Edit/Hapus Mitra Kantin**, **Catat Piutang Manual (`+ Piutang`)**, dan simpan + **Lihat & Kirim Ulang Nota** dari riwayat transaksi Kasir & Titip Kantin.
- [x] Redesign logo v2.0 monogram geometris **`KB`** (`assets/icon.png`, `adaptive-icon.png` transparan sejati `alpha = 0`, `splash.png`, `favicon.png`) & pembersihan kaca buram `BottomDockNav` di Android.

---

## Fase 5A-3 — Final Polish UI 60-30-10, Motion, Haptics, Backdate & Bahasa Alami *(Selesai)*
- [x] Penerapan keseimbangan warna 60-30-10 dengan **Deep Pandan (`#115E48`)** pada 10% titik fokus (CTA utama, tab & pil aktif, indikator dock, grafik sorotan), pengurangan kartu putih bertumpuk dengan daftar mengalir ber-hairline divider, warna pastel lembut pembeda fungsi pada Grid Menu 4×2, dan label 1 kata rapi di `BottomDockNav`.
- [x] **Branded Animated Loading Screen** monogram `KB` di `App.js` serta rombak total `WelcomeScreen` dengan ilustrasi 2D datar tampak samping tinta hitam murni (`welcome_editorial_flat_1797593046672.jpg`), 1 tombol CTA utama lega + tautan teks bersih, dan animasi *staggered fade-up*.
- [x] Integrasi `expo-haptics` aman lintas platform (`Platform.OS !== 'web'`) serta micro-interactions berbasis `Animated` & `PanResponder`: centang sukses SVG *spring pop* (Kasir & Piutang Lunas), pantulan badge keranjang Kasir, efek goyang PIN salah, dan *swipe-down* pada seluruh bottom sheet.
- [x] Pemberantasan teks & nominal terpotong (`formatRupiahCompact` + ketuk tampilkan penuh di KPI 2 kolom, riwayat transaksi terkelompok per header tanggal *Hari Ini / Kemarin / 27 Nov*), dukungan pilih tanggal mundur (*backdate*) di Catat Kas, Belanja Subuh, & Titip Kantin, serta **Rincian Kue Laku** harian (*Kasir* vs *Titip*) di Kalender Laporan Laba.
- [x] Pembersihan menyeluruh bahasa antarmuka alami di `WelcomeScreen`, `SettingsScreen`, `LocalDataModal`, `AllMenuSheet`, dan `GlobalSearchResults`.

---

## Fase 5A-4 — Penyempurnaan Presisi Referensi, Fix 3 Bug Visual, Tunai/QRIS & Audit Bahasa *(Selesai)*
- [x] **Ketajaman Referensi (*Onigakari POS* & *Sales Management*):** Mengembalikan tombol aksi utama, floating Checkout Bar Kasir, tab/pil filter aktif, dan stepper ke **Charcoal (`#121212`)**, tombol `+` Kasir ke blush-netral tenang (`#F5EFEF`), kartu `HeroBalanceCard` putih bersih tanpa border hijau, grafik 7 hari ke **Soft Coral (`#F29C96`)** + **Periwinkle (`#B9B6F8`)**, dan membatasi **Deep Pandan (`#115E48`)** <= 10%.
- [x] **Perbaikan 3 Bug Visual 390×844:** Sinkronisasi seketika indikator pil aktif `BottomDockNav` di Android & Expo Web, perataan presisi 50:50 baris KPI `FinanceKpiGrid` & `HomeKpiGrid`, tambahan `paddingBottom` lega di `PosScreen` saat Checkout Bar tampil, serta pemadatan subjudul `WelcomeScreen` tanpa kata yatim.
- [x] **Pembayaran Tunai / QRIS di Kasir:** Pemilih **Tunai** (bawaan) vs **QRIS** di `PosCheckoutModal`, Nota Digital (`LUNAS QRIS`), lencana `QRIS` di riwayat & rincian transaksi, serta pencatatan QRIS sebagai omzet tanpa menambah uang tunai fisik di laci agar `Cek Laci Sore` tetap akurat.
- [x] **Audit Bahasa Pasar & Pembersihan:** Penghapusan istilah kaku/berulang (*berkas*, *pratinjau*, *Direktori*, *mode Antar*, *Periode terpilih*, *otomatis/rapi/praktis*), penghapusan teks versi ganda di `SettingsScreen`, dan pembersihan berkas gambar tidak terpakai di `public/assets/aistudio/`.

---

## Fase 5A-5 — Sentuhan Penutup Presisi: Pil Solid Tajam, Grid Monokrom, Spring Dock & Peta Ramai 28 Hari *(Selesai)*
- [x] **Pil Lencana Solid Tajam:** Mengganti seluruh lencana pastel pudar (`StatusBadge`, persentase `90%`, delta grafik `+20%`/`-5%`, `Kasir`/`Titip`, `Toko Contoh`, `Aktif`, `QRIS`) menjadi pil solid kontras tinggi (`#86EFAC` mint solid, `#F29C96` Soft Coral solid, `#EFEFF3` netral solid dengan tinta Charcoal `#121212`) persis referensi *Sales Management*.
- [x] **Grid 4×2 Monokrom & Header Beranda Ringkas:** Mengembalikan seluruh ikon `HomeMenuGrid` & `AllMenuSheet` ke garis Charcoal `#121212` seragam di lingkaran `#F3F3F5`, serta merapikan header Beranda menjadi pil profil usaha kiri + 2 tombol utilitas kanan (**Kunci / Ganti Toko** dan tombol cepat **`+` Catat Kas**).
- [x] **Animasi Spring `BottomDockNav` Lintas Platform:** Menghidupkan kembali `Animated.spring` mulus pada indikator pil aktif di Android maupun Expo Web (`useNativeDriver: Platform.OS !== 'web'`).
- [x] **Kartu "Peta Ramai Jualan" 28 Hari (`SalesHeatmapCard`):** Menambahkan grid 4×7 kotak membulat skala Periwinkle interaktif di `FinanceReportScreen` berbasis data transaksi nyata (`buildSalesHeatmap28Days`).
- [x] **Perbaikan Chip Tepi Kanan 390dp & Tombol Rekap Sore:** Membebaskan chip kategori (`PosScreen`, `HppScreen`) dan chip mitra (`ConsignmentPartnerBar`) dari potongan tepi kanan `390dp`, serta mengganti tombol `Lunas Tunai` / `Catat Piutang` di `ConsignmentSummaryCard` ke gaya putih bersih bertepi Charcoal tegas.

---

## Fase 5A-6 — Pemolesan UX Android, Cache Memori Instan, Fix Nota Kosong & Modal Web/Android *(Selesai)*
- [x] **Navbar Bawah Presisi & Cepat (`BottomDockNav`):** Melebarkan slot & menyetel skala teks agar seluruh 5 label (*Beranda, Titip, Kasir, Resep, Toko*) muat rapi di dalam pil aktif Android tanpa meluber, serta mengganti animasi spring panjang menjadi `Animated.timing` 170ms (`Easing.out(Easing.cubic)`) yang seragam cepat untuk lompatan tab dekat maupun jauh.
- [x] **Cache Memori Instan & Status Sembunyikan Saldo (`src/db/storage.js`):** Menambahkan lapisan cache sinkron di memori per toko aktif agar perpindahan antar tab tidak lagi mengalami *flash* `"Rp 0"` atau tampilan kosong, sekaligus menjaga status tombol mata sembunyikan saldo tetap aktif lintas tab selama sesi berjalan.
- [x] **Perbaikan Catatan Penutup Nota Kosong (`ReceiptSettingsModal` & `ReceiptScreen`):** Memisahkan nilai belum diatur (`undefined`/`null`) dari sengaja dikosongkan (`""`) melalui `resolveReceiptFooter`, sehingga saat dikosongkan catatan penutup beserta garis pemisahnya tidak muncul di pratinjau maupun teks Nota WA.
- [x] **Penyederhanaan Pengaturan & Ritme Titip Kantin:** Menghapus baris & modal *"Tentang KantinBite"*, menyederhanakan label menjadi *"Potongan & Jam Antar"*, menenangkan tombol `"WA"` kartu mitra aktif ke gaya outline sekunder, dan merapatkan bagian atas `ConsignmentScreen` agar kartu jajanan langsung tampak di atas lipatan layar 390dp.
- [x] **Perbaikan Modal Web 390×844 & Android:** Menyelaraskan `useNativeDriver: Platform.OS !== 'web'` dan batas `maxHeight: '85%'` dengan gulir internal pada `PosCheckoutModal`, `useSwipeDismiss`, serta seluruh bottom sheet agar latar redup, pilihan Tunai/QRIS, dan tombol konfirmasi tidak pernah terpotong.

---

## Fase 5A-7 — Ikon Launcher Play Store, Avatar Default & Branding WhatsApp Asli *(Selesai)*
- [x] **Ikon APK, Adaptive Icon, Splash & Favicon (`assets/` & `app.json`):** Redesign simbol **`KB`** geometris putih tebal ber-lekuk gigitan (*bite notch*) di atas latar solid **Deep Pandan `#115E48`** yang tegas pada ukuran 48dp, `adaptive-icon.png` transparan sejati (`alpha = 0`, aman di 66% tengah), `splash.png` serasi, `favicon.png` tajam, serta penyelarasan `BrandedBootSplash` di `App.js` lewat `BrandMark.js`.
- [x] **Avatar Default Gaya WhatsApp / Toko (`DefaultAvatar.js`):** Mengganti lingkaran inisial huruf polos menjadi siluet toko bersih (`DashboardScreen`, `SettingsProfileCard`, `ShopManagerModal`, `SavedShopsModal`, `ProfileEditModal`) dan siluet kontak hangat (`ConsignmentPartnerBar`, `PartnerListCard`, `DebtItemCard`), sambil tetap menampilkan foto logo asli bila diunggah pengguna.
- [x] **Ikon Logo WhatsApp Asli & Warna Hijau WhatsApp:** Menambahkan vektor SVG resmi `name="whatsapp"` di `AppIcon.js`, token warna WhatsApp kontras tinggi (WCAG AA) di `tokens.js`, varian `whatsapp` di `PrimaryButton`, serta menerapkannya pada seluruh tombol WA (`Titip Kantin`, `Buku Piutang`, `Daftar Mitra`, dan `Nota Digital`).

---

## Fase 5A-8A — Pemolesan Komersial Part 1: Satu Warna Brand Deep Pandan, Notifikasi In-App & 5 Tab Utama *(Selesai)*
- [x] **Konsistensi 1 Warna Brand Deep Pandan (`#115E48`) ala DANA/BRImo:** Menyatukan seluruh tombol CTA utama (`PrimaryButton`), bar checkout Kasir, tombol simpan di modal, tab/pil filter aktif, sakelar, tanggal terpilih, grafik batang (`#B8DDD0` / `#115E48`), dan indikator aktif `BottomDockNav` ke keluarga Deep Pandan, dengan `HeroBalanceCard` Deep Pandan sebagai jangkar identitas di Beranda.
- [x] **Sistem Notifikasi & Konfirmasi In-App (`AppFeedbackProvider.js`):** Membangun `AppToast` dan `AppConfirmDialog` bernuansa Deep Pandan di tingkat root `App.js` serta mengganti seluruh `Alert.alert` bawaan OS pada layar pembuka, 5 tab utama, dan seluruh modal Part 1.
- [x] **Kompresi & Kerapian 360dp di 5 Tab Utama:** Memadatkan bagian atas `Titip Kantin` dari 6 lapis menjadi 3 lapis ringkas dengan daftar kue datar ber-hairline divider, menaikkan kontras tombol `+` & stepper `Kasir Lapak` (`>= 3:1` terbaca di luar ruangan), meratakan baris `Katalog Resep` tanpa kotak berlapis, memangkas subjudul berulang di `Pengaturan`, membebaskan nama kue/kantin/toko ke 2 baris anti-terpotong (`...`), serta menyempurnakan pegas `Animated.spring` pada `BottomDockNav`.

---

## Fase 5B — Migrasi Penyimpanan ke `expo-sqlite` *(Selesai)*
- [x] Pemasangan `expo-sqlite@~58.0.19` (SDK 58) & pembuatan klien relasional `src/db/sqliteClient.js` (`kantinbite_v2.db` mode WAL, tabel `app_meta`, `shop_records` ber-`shop_id`, dan `transactions_log`).
- [x] Integrasi penuh ke `src/db/storage.js` dengan migrasi otomatis satu kali dari `AsyncStorage`, *in-memory cache* sinkron anti-flash tetap aktif, fallback aman untuk Expo Web, serta penyeragaman format jam transaksi 24 jam (`HH:mm`).
- [x] Penambahan `graphify-out/`, `.agents/`, dan `bun.lock` ke `.easignore`.

---

## Fase 5C — Build & Uji APK Android Produksi *(Terencana)*
- [ ] Konfigurasi EAS / Android build rilis, pengujian menyeluruh di perangkat Android fisik, dan paket APK siap distribusi.
