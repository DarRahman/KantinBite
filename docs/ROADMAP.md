# Roadmap Pembangunan — KantinBite 2.0

Peta jalan pengerjaan bertahap **KantinBite 2.0** di atas Expo SDK 58 (*Clean Commercial POS & Modern Sales Dashboard*).

---

## Fase 0 — Clean-Slate & Dokumentasi *(Selesai)*
- [x] Pembersihan total tampilan lama & pengarsipan 5 referensi visual di `docs/references/`.
- [x] Pembaruan `AGENTS.md`, `docs/PRD.md`, `docs/DESIGN.md`, `docs/ASSET_PLAN.md`, dan `docs/ROADMAP.md` mengikuti kompas *Sogee POS* + *Sales Management*.

---

## Fase 1 — Fondasi Data v2.0, Kunci Font *Plus Jakarta Sans* & UI Kit *(Sedang Berjalan)*
- [x] `src/db/storage.js` v2.0 (konsinyasi multi-kue, arus kas bertanggal `dateISO` + `source`, log `Cek Laci Sore`).
- [x] Kunci font **`Plus Jakarta Sans`** via `expo-font` + `@expo-google-fonts/plus-jakarta-sans` di `package.json` & `App.js`.
- [x] Token desain baru (`src/theme/tokens.js`) + komponen inti: `BottomDockNav` (**Floating Pill Dock** khusus ikon), `HeroBalanceCard` (kartu saldo putih bersih), `Charts` (grafik batang membulat *Sales Management*), `SnackThumbnail` (visual jajanan penuh), `UiPrimitives`, `AppHeader`, `AppIcon`.

---

## Fase 2 — Paket 4 Ilustrasi Editorial Tinta Hitam di Putih Murni `#FFFFFF` *(Selesai)*
- [x] Generate 4 ilustrasi editorial seragam (`img_welcome_editorial.jpg`, `img_empty_ledger.jpg`, `img_empty_search.jpg`, `img_partner_handshake.jpg`) & daftarkan ke `src/assets/index.js`.

---

## Fase 2.5 — Uji Coba 3 Layar Awal di Expo Go Android *(Checkpoint Review Pengguna)*
- [x] `WelcomeScreen.js` — Layar sambutan editorial putih murni ala *Sogee POS*.
- [x] `AuthScreen.js` — Layar kunci PIN modern tanpa 12 kotak border kaku.
- [x] `DashboardScreen.js` — Header kompak, Pencarian Global, pil aksi cepat horizontal, Kartu Saldo Putih Bersih + Cek Laci Sore, Grid KPI 2×2 tonal hidup, Grafik 7 Hari interaktif, Etalase Jajanan vertikal ala *Sogee POS*, Catatan Kas, & *Floating Pill Dock*.
- [ ] **Verifikasi langsung oleh pengguna di HP Android via Expo Go** sebelum melangkah ke Fase 3 & 4.

---

## Fase 3 — Layar Transaksi Utama (3 Layar)
- [ ] `ConsignmentScreen.js` — Titip Multi-Kue Pagi/Sore + setoran tunai/piutang otomatis.
- [ ] `PosScreen.js` — Kasir Lapak cepat + Floating Dark Checkout Bar `#121212` + pembayaran cepat.
- [ ] `ReceiptScreen.js` — Struk resi digital modern + Kirim WhatsApp & Salin Teks.

---

## Fase 4 — Layar Dapur, Mitra & Analitik (8 Layar)
- [ ] `HppScreen.js` & `RecipeEditorScreen.js` (termasuk Simulator Margin 30% / 40% / 50%).
- [ ] `StockScreen.js` & `MarketShoppingScreen.js`.
- [ ] `PartnerDirectoryScreen.js` & `DebtLedgerScreen.js`.
- [ ] `FinanceReportScreen.js` (Filter Hari Ini / 7 Hari / Bulan) & `SettingsScreen.js`.

---

## Fase 5 — Integrasi Penuh & Audit Akhir
- [ ] Sambungkan seluruh 14 layar nyata di `App.js` dan jalankan audit kualitas komprehensif.
