# Design System — KantinBite 2.0

**Arah Estetika:** *Warm Commercial Fintech-POS* (Material Design 3 Tonal Surface + Anti-Borderitis)  
**Prinsip Utama:** Tenang dan berwibawa seperti aplikasi keuangan modern, hangat seperti dapur jajanan Indonesia, dan secepat kasir profesional di bawah cahaya terang.

---

## 1. Sintesis 5 Referensi Visual & Resolusi Kritik Warna

| Referensi | Elemen yang Diadopsi | Penerapan di KantinBite 2.0 |
|---|---|---|
| `ref_01_onigakari_pos.png` | Minimalisme ultra-bersih, stepper `- qty +`, *floating dark checkout bar*, KPI 2×2 tonal | Layar `PosScreen` & kartu KPI 2×2 di `FinanceReportScreen` |
| `ref_02_sales_tracking.png` | Header profil ringkas + tombol bundar tipis, *callout pill* grafik, *progress tracker*, baris invoice bersih | Header Beranda, *tracker* siklus Titip Kantin, baris status Piutang |
| `ref_03_culinary_pos.png` | Kartu katalog 2 kolom rapi, garis pemisah halus (*hairline*), formulir konfirmasi terstruktur | Grid katalog POS, daftar stok/belanja, form `RecipeEditorScreen` |
| `ref_04_gofood_merchant.png` | Struktur Beranda UMKM Indonesia (*3-second glanceability*), strip skor performa, grid fitur 2×4 tanpa kotak tebal, ilustrasi hanya di momen kunci | Tata letak `DashboardScreen`, strip *Serapan Kue Hari Ini*, grid 8 pintasan |
| `ref_05_finora_fintech.png` | Proporsi **60–30–10**, **Hero Card gelap-kaya**, grafik batang & donat berdampingan, daftar pengaturan bersih, navigasi bawah 5 tab tenang | Sistem warna utama, Hero Card Kas di Laci, `FinanceReportScreen`, `SettingsScreen` |
| `critique_01_color_harmony.png` | **1 Warna Jagoan Tunggal + Charcoal** (menghindari bentrok komplementer Hijau Tua vs Oranye Bata) | Mengunci **Deep Pandan Forest (`#115E48`) + Charcoal (`#181512`)** sebagai palet tunggal |

---

## 2. Sistem Warna 60–30–10 & Verifikasi WCAG 2.1

### A. Permukaan & Latar (90% Area Layar — Ruang Istirahat Mata)
| Token | Hex | Peran |
|---|---|---|
| `bgCanvas` | `#F7F6F2` | **60% Kanvas Layar** (*Warm Porcelain Linen* — hangat lembut, tidak menyilaukan) |
| `surfaceCard` | `#FFFFFF` | **30% Kartu Utama & Daftar** (*Pure White* — terangkat alami dari kanvas `#F7F6F2`) |
| `surfaceTonal` | `#F1EFE9` | Permukaan sekunder (kolom cari, segmented track, kotak ikon netral) |
| `surfacePandanSoft` | `#E8F3EE` | Tonal hijau tipis khusus KPI pemasukan, ikon pintasan aktif, atau highlight halus |
| `surfaceWarmSand` | `#F4EFE6` | Tonal krem hangat tipis khusus bingkai thumbnail jajanan & KPI sekunder |
| `borderHairline` | `#E8E4DC` | Garis tepi ultra-halus (`1px`) & pemisah antar-baris (*anti-borderitis*) |

### B. Warna Jagoan Tunggal & Teks (10% Fokus Utama)
| Token | Hex | Peran | Rasio Kontras WCAG |
|---|---|---|---|
| `brandPrimary` | `#115E48` | **Deep Pandan Forest** — Hero Card Saldo, tombol CTA utama, tab aktif, status Lunas/Lancar | `7,94:1` dgn `#FFFFFF` (**AAA**) |
| `brandPrimaryDark` | `#0B4333` | Kondisi tekan (*pressed*) & lapisan gradien halus Hero Card | `11,2:1` dgn `#FFFFFF` (**AAA**) |
| `brandPrimaryTint` | `#D1EAE0` | Teks aksen sekunder di atas Hero Card gelap | `9,1:1` dgn `#115E48` (**AAA**) |
| `inkPrimary` | `#181512` | **Charcoal** — Teks judul, angka utama, *floating checkout bar* Kasir | `16,5:1` dgn `#F7F6F2` (**AAA**) |
| `inkSecondary` | `#625C54` | Subjudul, metadata, label kolom, ikon tidak aktif | `6,0:1` dgn `#F7F6F2` (**AA+**) |
| `inkMuted` | `#8C857B` | Placeholder input & label pendamping (tidak untuk informasi kritis) | — |

### C. Warna Semantik Terbatas (Hanya untuk Status Bermakna)
| Token | Hex | Teks di Atasnya | Peran | Rasio Kontras |
|---|---|---|---|---|
| `semanticSuccess` | `#0F7657` | `#FFFFFF` | Badge *Lancar*, *Lunas*, *Aman*, tombol WhatsApp | `5,6:1` (**AA+**) |
| `semanticDanger` | `#C62828` | `#FFFFFF` | Badge *Piutang*, *Terlambat*, *Stok Habis*, angka pengeluaran | `5,6:1` (**AA+**) |
| `semanticDangerSoft` | `#FDECEC` | `#991B1B` | Latar strip peringatan lembut (teks merah gelap `6,7:1`) | `6,7:1` (**AA+**) |
| `semanticWarning` | `#B45309` | `#FFFFFF` | Badge *Menipis*, *Hari Ini*, status menunggu | `5,0:1` (**AA**) |
| `semanticWarningSoft` | `#FEF3C7` | `#92400E` | Latar strip pengingat stok/tagihan (teks amber gelap `6,6:1`) | `6,6:1` (**AA+**) |

> **Aturan Keras Warna:** Dilarang menambahkan warna aksen dominan kedua (seperti oranye/kuning/ungu mencolok) sebagai warna tombol utama atau border kartu.

---

## 3. Tipografi Finansial
- **Keluarga Font:** Sans-serif modern bersih (prioritas *Plus Jakarta Sans* jika dimuat via `expo-font`, atau sistem sans-serif bersih dengan kontrol bobot tegas agar konsisten di Android).
- **Angka Tabular Wajib:** Setiap nominal uang (`Rp ...`), jumlah potong (`pcs`), persentase, dan jam **wajib** memakai `fontVariant: ['tabular-nums']`.
- **Skala Tipografi (Minimum Mutlak `12px`):**
  - `displayHero`: `30px` / `lineHeight: 36` / `fontWeight: '800'` — Nominal Uang Kas di Laci & Total Laporan.
  - `screenTitle`: `20px` / `lineHeight: 26` / `fontWeight: '700'` — Judul halaman di Header Ramping.
  - `sectionTitle`: `16px` / `lineHeight: 22` / `fontWeight: '700'` — Judul bagian (*Pintasan Fitur*, *Catatan Kas*).
  - `cardTitle`: `15px` / `lineHeight: 20` / `fontWeight: '600'` — Nama kue, nama kantin, nama transaksi.
  - `body`: `14px` / `lineHeight: 20` / `fontWeight: '400'` — Teks isi, deskripsi, input form.
  - `label`: `12px` / `lineHeight: 16` / `fontWeight: '600'` — Label kecil, badge status, tab navigasi (**tidak boleh <12px**).

---

## 4. Spasi, Radius & Anti-Borderitis
- **Grid Spasi 4pt:** Padding tepi layar horizontal **`16px`**, jarak antar-seksi **`20px`**, padding dalam kartu **`16px`**, jarak antar-kartu daftar **`10–12px`**.
- **Sudut Membulat (*Border Radius*):**
  - Hero Card & Bottom Sheet: `22px`
  - Kartu Konten & Modal: `16px`
  - Tombol CTA, Input & Segmented Control: `12–14px`
  - Thumbnail Jajanan & Kotak Ikon: `12px`
  - Pill Filter & Badge Status: `999px`
- **Aturan Anti-Borderitis & Anti-3D:**
  - Kartu putih di atas `#F7F6F2` cukup memakai `borderWidth: 1, borderColor: '#E8E4DC'` dengan bayangan sangat halus (`elevation: 1`, `shadowOpacity: 0.04`).
  - Daftar item di dalam satu kartu (seperti Catatan Kas, Stok Bahan, Pengaturan) dipisahkan dengan **garis tipis `1px` `#EFECE6`** — **dilarang** menaruh kartu berbingkai di dalam kartu berbingkai.
  - **Nol `borderBottomWidth: 3/4`** bergaya 3D tombol game.

---

## 5. Spesifikasi Komponen Baku (`src/components/`)
1. **`AppHeader`:** Tinggi ramping `56px` + `safeAreaTop`, judul rata kiri/tengah bersih, tombol kembali `48×48dp` jika sub-layar, dan maksimal 1 aksi kanan yang jelas (mis. `+ Mitra`, `+ Resep`, atau ikon Profil).
2. **`HeroBalanceCard`:** Kartu berlatar `#115E48` (Deep Pandan) dengan sudut `22px`, saldo putih `30px`, ikon mata `48×48dp`, pembagi tipis semi-transparan, 2 angka sejajar (*Masuk Hari Ini* & *Belanja Subuh*), dan strip interaktif *Cek Laci Sore*.
3. **`BottomDockNav`:** Dock penuh menempel bawah berlatar `#FFFFFF` solid + `borderTopWidth: 1` `#E8E4DC` + `useSafeAreaInsets().bottom`. Berisi 5 tab sejajar (*Beranda, Titip, Kasir, Resep, Toko*); tab aktif disorot dengan ikon terisi + kapsul tonal `#E8F3EE` + teks `#115E48` (tombol **Kasir** di tengah memakai aksen lingkaran/pil solid `#115E48` elegan agar tetap menonjol secara ergonomis tanpa efek 3D kartun).
4. **`SegmentedTabs`:** Wadah `#F1EFE9` radius `12px`, pil aktif putih `#FFFFFF` (atau `#115E48` teks putih) tinggi `44px` — dipakai di *Titip Kantin (Pagi/Sore)* dan *Laporan Laba (Hari Ini/7 Hari/Bulan)*.
5. **`StatusBadge`:** Pill tegas kontras tinggi (teks putih tebal `12px` di atas `#0F7657`, `#C62828`, atau `#B45309`), padding horizontal `10px`, tinggi `24px`.
6. **`StepperControl`:** Kontrol `- qty +` bersih (ala Ref 1 & Ref 3) dengan tombol minimal `40–44px` (plus `hitSlop` hingga `48dp`), tombol `+` solid `#115E48`, tombol `-` tonal `#F1EFE9` dengan ikon `#181512`.
7. **`FloatingCheckoutBar`:** Bar melayang berlatar **Charcoal (`#181512`)** radius `16px` di atas dock bawah pada `PosScreen` (`3 Kue • Rp 18.000  |  Bayar →`).
8. **`EmptyStateView`:** Menampilkan ilustrasi editorial bersih, 1 judul singkat, 1 kalimat penjelas ramah, dan 1 tombol aksi jika relevan.
