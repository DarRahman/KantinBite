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

## Fase 3B — Resep & Modal HPP (2 Layar) *(Checkpoint Review Pengguna)*
- [x] `HppScreen.js` — Katalog Resep & HPP (Modal, Potongan, Jual, Untung bersih 1 baris sejajar, filter kategori & pencarian).
- [x] `RecipeEditorScreen.js` — Racik & Edit Resep + unggah foto asli HP / 10 foto studio seragam `#F5F4F1` + rincian bahan live + **Simulator Margin 30% / 40% / 50% + input persen bebas** dengan 1 ketuk *Terapkan Harga*.
- [ ] **Verifikasi langsung oleh pengguna di HP Android via Expo Go** sebelum melangkah ke Tahap 4A.

---

## Fase 4 — Layar Dapur, Mitra & Analitik (6 Layar)
- [ ] **Tahap 4A (Pasar & Stok):** `StockScreen.js` & `MarketShoppingScreen.js`.
- [ ] **Tahap 4B (Mitra, Piutang, Laporan & Toko):** `PartnerDirectoryScreen.js`, `DebtLedgerScreen.js`, `FinanceReportScreen.js` *(termasuk **Kalender Harian Interaktif**: kalender bulanan berpenanda tanggal transaksi + ketuk tanggal untuk melihat total pemasukan, pengeluaran, untung bersih, dan rincian transaksi hari tersebut)*, & `SettingsScreen.js`.

---

## Fase 5 — Integrasi Penuh & Audit Akhir
- [ ] Sambungkan seluruh 14 layar nyata di `App.js` dan jalankan audit kualitas komprehensif.
