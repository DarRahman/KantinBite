# Roadmap Pembangunan — KantinBite 2.0

Peta jalan pengerjaan bertahap untuk membangun ulang seluruh antarmuka dan fitur **KantinBite 2.0** di atas fondasi *clean-slate* Expo SDK 58 agar setiap lapisan teruji rapi dan 100% mematuhi `AGENTS.md`, `docs/PRD.md`, dan `docs/DESIGN.md`.

---

## Fase 0 — Clean-Slate & Dokumentasi *(Selesai)*
- [x] Pembersihan total tampilan lama, aset kartun, dan dokumen desain usang.
- [x] Pengarsipan riset brief, 5 gambar referensi, dan catatan kritik warna di `docs/references/`.
- [x] Penyusunan `AGENTS.md`, `docs/PRD.md`, `docs/DESIGN.md`, `docs/WORKFLOW_FLOWCHART.md`, `docs/ASSET_PLAN.md`, dan `docs/ROADMAP.md`.

---

## Fase 1 — Fondasi Data v2.0, Design Tokens & UI Kit
- [ ] Perluas `src/db/storage.js` secara *backward-compatible*:
  - Dukungan sesi konsinyasi **multi-kue** (`items[]` per kantin).
  - Timestamp `dateISO` + `source` pada arus kas untuk filter periode **Hari Ini / 7 Hari / Bulan** & porsi pemasukan nyata.
  - Fungsi simpan/baca log **Cek Laci Sore**.
- [ ] Buat `src/theme/tokens.js` sesuai sistem warna **60–30–10 Deep Pandan Forest (`#115E48`) + Charcoal (`#181512`)** di atas `#F7F6F2`.
- [ ] Bangun komponen dasar seragam di `src/components/`:
  - `AppIcon.js` (ikon vektor garis presisi), `AppHeader.js` (header ramping `56px`), `BottomDockNav.js` (dock solid 5 tab + Safe Area), `UiPrimitives.js` (*Card, Button, SegmentedTabs, StatusBadge, StepperControl, EmptyStateView*), `SnackThumbnail.js` (katalog jajanan flat modern + dukungan foto asli), serta komponen grafik bersih `PeriodBarChart.js` & `IncomeDonutCard.js`.

---

## Fase 2 — Pembuatan Paket Aset Ilustrasi *Modern Flat Editorial*
- [ ] Generate 4 ilustrasi editorial strategis sesuai `docs/ASSET_PLAN.md` (`img_auth_vendor`, `img_empty_ledger`, `img_empty_search`, `img_partner_handshake`) pada latar solid `#F7F6F2` dengan palet Deep Pandan & Charcoal.
- [ ] Daftarkan ke pemetaan aset lokal agar langsung siap dipanggil dengan `<Image source={require(...)} />` tanpa *broken asset*.

---

## Fase 3 — Pembangunan Layar Inti Transaksi (5 Layar Utama)
1. `AuthScreen.js` — Layar masuk & kunci PIN 6 digit dengan ilustrasi editorial.
2. `DashboardScreen.js` — Header ringkas, **Pencarian Global**, Hero Card *Deep Pandan* (+ Cek Laci Sore), Strip *Serapan Kue Hari Ini*, Grid 8 Pintasan bersih, Etalase Jajanan, & Catatan Kas Terbaru.
3. `ConsignmentScreen.js` — Mode *Antar Pagi / Rekap Sore*, *tracker* siklus harian, kartu mitra lega, **Titip Multi-Kue Sekaligus**, lunas/piutang otomatis, & lanjut ke Nota WA.
4. `PosScreen.js` — Pencarian & kategori, grid katalog jajanan + stepper cepat, **Floating Dark Checkout Bar (`#181512`)**, modal pembayaran cepat (*Uang Pas* + pecahan cepat + kembalian), & lanjut ke Nota WA.
5. `ReceiptScreen.js` — Struk resi digital modern untuk Kasir maupun Konsinyasi Multi-Kue + kirim WhatsApp & salin teks.

---

## Fase 4 — Pembangunan Layar Dapur, Mitra & Analitik (8 Layar Pendukung)
6. `HppScreen.js` — Katalog resep dengan kolom modal HPP, potongan kantin, harga jual, dan untung bersih sejajar (`tabular-nums`).
7. `RecipeEditorScreen.js` — Form peracikan resep, rincian bahan, **Simulator Margin 30% / 40% / 50%**, pilih visual katalog atau unggah foto asli.
8. `StockScreen.js` — Gudang stok bahan baku bersih berpemisah garis halus + filter *Menipis* + update cepat.
9. `MarketShoppingScreen.js` — Checklist belanja subuh dengan total estimasi & tombol *Selesai Belanja & Potong Kas*.
10. `PartnerDirectoryScreen.js` — Podium 3 Kantin Terlaris modern + direktori pengurus & tombol WA + modal tambah mitra.
11. `DebtLedgerScreen.js` — Buku piutang dengan total tagihan, pelunasan otomatis ke kas, pengingat WA, & ilustrasi *Semua Lunas*.
12. `FinanceReportScreen.js` — **Filter Periode (*Hari Ini / 7 Hari / Bulan*)**, KPI 2×2 tonal lembut, grafik batang *callout pill*, grafik donat porsi pemasukan, & riwayat arus kas.
13. `SettingsScreen.js` — Profil dapur, ubah profil/PIN, kunci layar, serta simpan & pulihkan salinan data usaha.

---

## Fase 5 — Integrasi Navigasi `App.js` & Audit Kualitas Menyeluruh
- [ ] Sambungkan seluruh 13 layar ke `App.js` (React Navigation Native Stack).
- [ ] Audit otomatis di seluruh 13 layar:
  - Verifikasi 0 bentrok warna, 0 border 3D lama, 0 teks `<12px`, 0 jargon teknis/akuntansi.
  - Verifikasi `tabular-nums`, `paddingBottom` aman di atas dock, `48×48dp` target sentuh, dan 0 *broken import* / kesalahan sintaksis JSX pada Expo SDK 58.
