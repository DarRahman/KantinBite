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
| `welcomeEditorial` | `img_welcome_editorial.jpg` | `4:3` | `WelcomeScreen` (Onboarding perdana ala Sogee POS) |
| `emptyLedger` | `img_empty_ledger.jpg` | `4:3` | `DebtLedgerScreen` saat semua piutang lunas & state kosong tenang |
| `emptySearch` | `img_empty_search.jpg` | `4:3` | Pencarian global `DashboardScreen` / `PosScreen` saat hasil nihil |
| `partnerHandshake` | `img_partner_handshake.jpg` | `16:9` | `PartnerDirectoryScreen` (header kemitraan kantin) |

---

## 3. Visual Katalog Jajanan (`src/components/SnackThumbnail.js`)
- Mendukung **foto asli kue** dari galeri HP (`customImageUri`) maupun **ilustrasi vektor kuliner penuh & menggugah selera** yang mengisi proporsional kotak `56×56` / `64×64` (bukan ikon kecil di pojok dengan ruang kosong besar).
- Mencakup: *Risoles Rogout*, *Pastel Sayur Telur*, *Dadar Gulung Pandan*, *Lemper Ayam Ketan*, *Klepon Gula Aren*, *Donat Kentang Gula*, serta bahan dapur utama.

---

## 4. Ikon Antarmuka (`src/components/AppIcon.js`)
- Seluruh ikon tombol, tab **Floating Pill Dock**, dan indikator memakai vektor SVG garis bersih (`strokeWidth: 1.85–2.0`, `strokeLinecap="round"`), seragam dan tajam di semua kepadatan layar Android.
