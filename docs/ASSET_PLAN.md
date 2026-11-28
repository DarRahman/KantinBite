# Rencana Aset Visual — KantinBite 2.0 (*Black-Ink Monoline Editorial*)

Seluruh aset ilustrasi **KantinBite 2.0** dirancang seragam dengan kompas visual layar pembuka **`ref_01_onigakari_pos.png` (*Sogee POS*)** agar tampak mahal, ringan, dan **100% menyatu ke permukaan layar putih `#FFFFFF` tanpa kotak belang**.

---

## 1. Spesifikasi Gaya Ilustrasi Editorial
- **Gaya:** *Minimalist Black-Ink Monoline Editorial Illustration*.
- **Garis & Isi:** Garis tinta hitam pekat `#121212` ketebalan konsisten, blok isi hitam solid di elemen kunci (celemek pedagang, buku kas, gagang kaca pembesar), dan detail 2–4 bintang kilau 4-sudut super lembut `#ECE8E4`.
- **Latar Wajib:** **Putih murni solid `#FFFFFF` penuh hingga tepi** (*edge-to-edge*), nol bingkai, nol teks, nol bayangan kotak.
- **Pemakaian Strategis:** Hanya ditempatkan di 4 titik kunci agar layar operasional harian tetap fokus pada angka dan transaksi.

---

## 2. Daftar 4 Aset Editorial Terpasang (`src/assets/images/`)

| Kunci (`EDITORIAL_ASSETS`) | File Lokal | Rasio | Penempatan |
|---|---|---|---|
| `welcomeEditorial` | `img_welcome_editorial.jpg` | `4:3` | `WelcomeScreen` (Onboarding multi-toko & Mode Demo ala Sogee POS) & aksen editorial `ShopSetupScreen` |
| `emptyLedger` | `img_empty_ledger.jpg` | `4:3` | `DebtLedgerScreen`, `FinanceReportScreen`, `PosScreen`, & tampilan kosong toko baru (0 produk / 0 transaksi) |
| `emptySearch` | `img_empty_search.jpg` | `4:3` | Pencarian global `DashboardScreen` & pencarian `PosScreen` saat hasil nihil |
| `partnerHandshake` | `img_partner_handshake.jpg` | `16:9` | `PartnerDirectoryScreen` (header kemitraan) & tampilan kosong `ConsignmentScreen` saat toko baru belum memiliki mitra |

---

## 3. Paket 10 Foto Studio Kuliner (`src/assets/images/` & `src/components/SnackThumbnail.js`)
- Mendukung **foto asli kue** dari galeri HP (`customImageUri`) maupun **10 foto studio kuliner bersih** di atas permukaan netral seragam `#F5F4F1` agar etalase Beranda, Kasir Lapak, Titip Jual Kantin, dan galeri Racik Resep tampil tajam dan menggugah selera ala *Sogee POS*.

| Kunci (`SNACK_ASSETS`) | Nama Pasar | File Lokal |
|---|---|---|
| `risoles_rogout` | Risol Ayam | `img_snack_risoles.jpg` |
| `pastel_sayur` / `pastel_telur` | Pastel Sayur | `img_snack_pastel.jpg` |
| `dadar_gulung` | Dadar Gulung | `img_snack_dadar.jpg` |
| `lemper_ayam` | Lemper Ayam | `img_snack_lemper.jpg` |
| `klepon_pandan` | Klepon | `img_snack_klepon.jpg` |
| `donat_kentang` | Donat Kentang | `img_snack_donat.jpg` |
| `tahu_isi` | Tahu Isi | `img_snack_tahu.jpg` |
| `bolu_kukus` | Bolu Kukus | `img_snack_bolu.jpg` |
| `aneka_gorengan` | Aneka Gorengan | `img_snack_gorengan.jpg` |
| `aneka_kue` | Aneka Kue | `img_snack_kue.jpg` |

---

## 4. Ikon Antarmuka (`src/components/AppIcon.js`)
- Seluruh ikon tombol, Grid Menu 4×2, lembar *Semua Menu*, dan tab **Floating Pill Dock** memakai vektor SVG garis monokrom **Charcoal `#121212`** (`strokeWidth: 1.85–2.0`, `strokeLinecap="round"`), seragam dan tajam di semua kepadatan layar Android.

---

## 5. Identitas Aplikasi v2.0 (`assets/` & `app.json`)
- Monogram geometris komersial **KantinBite 2.0 (`KB`)**: bingkai *squircle* Charcoal `#121212` dengan huruf geometris putih tajam **`KB`**, celah gigitan (*bite notch*) bersih di sudut kanan atas, dan aksen kapsul daun pandan `#115E48` tanpa ilusi wajah pada ukuran kecil:
  - `assets/icon.png` (`1024×1024` PNG32 di atas putih murni `#FFFFFF`)
  - `assets/adaptive-icon.png` (`1024×1024` PNG32 berlatar **transparan penuh `alpha = 0`** dengan *safe zone* 62% untuk mask adaptif Android)
  - `assets/splash.png` (`1284×2778` PNG32 minimalis di atas putih murni `#FFFFFF`, transisi mulus tanpa kedipan)
  - `assets/favicon.png` (`64×64` PNG32)
