# Rencana Aset Visual — KantinBite 2.0 (*Black-Ink Monoline Editorial*)

Seluruh aset ilustrasi **KantinBite 2.0** dirancang seragam dengan kompas visual layar pembuka **`ref_01_onigakari_pos.png` (*Sogee POS*)** agar tampak mahal, ringan, dan **100% menyatu ke permukaan layar putih `#FFFFFF` tanpa kotak belang**.

---

## 1. Spesifikasi Gaya Ilustrasi Editorial
- **Gaya:** *Strict Flat 2D Side-Profile Black-Ink Editorial Illustration* (mengacu persis pada referensi `ref_01_onigakari_pos.png`).
- **Garis & Isi:** Garis tangan tipis bersih tinta hitam `#121212`, 1–2 blok isian hitam pekat untuk kontras, garis lantai datar, tanpa perspektif 3/4 atau 3D isometrik, tanpa warna kartun, serta aksen 1 bintang 4-sudut abu lembut di latar.
- **Latar Wajib:** **Putih murni solid `#FFFFFF` penuh hingga tepi** (*edge-to-edge*), nol bingkai, nol teks, nol bayangan kotak.
- **Pemakaian Strategis:** Hanya ditempatkan di 4 titik kunci agar layar operasional harian tetap fokus pada angka dan transaksi.

---

## 2. Daftar 4 Aset Editorial Terpasang (`src/assets/images/`)

| Kunci (`EDITORIAL_ASSETS`) | File Lokal | Rasio | Penempatan |
|---|---|---|---|
| `welcomeEditorial` | `welcome_editorial_flat_1797593046672.jpg` | `4:3` | `WelcomeScreen` (ilustrasi 2D datar tampak samping tinta hitam murni ala Onigakari POS) |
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

## 4. Ikon Antarmuka, BrandMark & Avatar Default (`src/components/`)
- Ikon Grid Menu 4×2 memakai vektor SVG garis Charcoal `#121212` monokrom seragam di lingkaran `#F3F3F5` (`HomeMenuGrid`) agar bersih dan tajam seperti referensi *Onigakari* & *Sales Management*.
- Ikon tab aktif **Floating Pill Dock** memakai aksen **Deep Pandan (`#115E48`)**.
- **`BrandMark.js`:** Simbol vektor monogram **`KB`** bold dengan lekuk gigitan (*bite notch*) serasi dengan ikon APK, adaptive icon, splash screen, dan favicon.
- **`DefaultAvatar.js`:** Avatar default bergaya WhatsApp / toko modern (siluet toko bersih untuk profil dapur saat belum unggah logo & siluet kontak hangat untuk mitra kantin). Jika pemilik toko mengunggah foto asli, foto tersebut tampil menggantikan avatar default.
- **Ikon Logo WhatsApp Asli (`AppIcon` `name="whatsapp"`):** Siluet gelembung chat + gagang telepon resmi WhatsApp dengan warna hijau WhatsApp kontras tinggi (`#1FAF53` / `#107A3D` / `#118341`) pada seluruh tombol WA (`Titip Kantin`, `Buku Piutang`, `Daftar Mitra`, dan `Nota Digital`).

---

## 5. Identitas Aplikasi v2.0 (`assets/` & `app.json`) — Tahap 5A-7
- Monogram geometris komersial **KantinBite (`KB`)** standar Play Store (terinspirasi ketegasan GoBiz, Grab, Wise, dan Cash App): latar solid **Deep Pandan `#115E48`** penuh dengan simbol putih murni tebal **`KB`** dan celah gigitan (*bite notch*) bersih di sudut kanan atas `B` tanpa teks kecil maupun ilusi wajah:
  - `assets/icon.png` (`1024×1024` PNG *full-bleed* `#115E48`)
  - `assets/adaptive-icon.png` (`1024×1024` PNG32 RGBA berlatar **transparan penuh `alpha = 0`** dengan *safe zone* < 62% dan warna latar `#115E48` di `app.json`)
  - `assets/splash.png` (`1284×2778` PNG minimalis di atas putih murni `#FFFFFF` dengan lencana *squircle* `#115E48` selaras `BrandedBootSplash`)
  - `assets/favicon.png` (`64×64` PNG32 RGBA)
