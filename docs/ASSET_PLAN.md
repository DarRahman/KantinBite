# Rencana Paket Aset Visual — KantinBite 2.0

Seluruh aset lama (stiker kartun bergaris tebal, spanduk kanopi 220px, dan maskot lama) telah dibersihkan. Dokumen ini menetapkan **paket aset baru yang ringkas, seragam, ringan, dan selaras penuh dengan sistem desain Deep Pandan Forest (`#115E48`) + Charcoal (`#181512`) di atas kanvas Warm Porcelain (`#F7F6F2`)**.

---

## 1. Lapisan 1 — Ilustrasi *Modern Flat Editorial* (Maksimal 4 Aset Kunci)
Akan dibuat seragam menggunakan generator gambar pada fase pembuatan aset berikutnya (dengan gambar pertama sebagai *style anchor*), **latar solid `#F7F6F2` agar menyatu mulus ke kanvas UI**, tanpa teks, tanpa efek 3D, tanpa garis tepi kartun berat.

| Nama Aset | Rasio | Lokasi Penggunaan | Deskripsi Art Direction |
|---|---|---|---|
| `img_auth_vendor` | `4:3` | `AuthScreen` (Layar PIN) | Pedagang jajanan pasar Indonesia ramah memakai celemek hijau pandan (`#115E48`) di atas kaus krem/putih membawa nampan kue pasar rapi & catatan usaha. Aksen garis tinta `#181512` halus, latar `#F7F6F2`. |
| `img_empty_ledger` | `4:3` | `DebtLedgerScreen` (Semua Lunas) & Empty State umum | Meja dapur bersih dengan nampan kosong rapi, cangkir teh hangat, dan buku catatan tercentang hijau pandan (`#115E48`). Memberi rasa lega & rapi. |
| `img_empty_search` | `4:3` | Pencarian Global Beranda / Katalog kosong | Ilustrasi editorial kaca pembesar lembut di atas piring jajanan minimalis, warna Charcoal `#181512` & Deep Pandan `#115E48` di latar `#F7F6F2`. |
| `img_partner_handshake` | `16:9` | `PartnerDirectoryScreen` (Header Podium Mitra) | Ilustrasi editorial hangat serah terima nampan jajanan antara pembuat kue dan pengurus kantin, palet seragam `#115E48` + `#181512` + aksen krem/emas lembut di latar `#F7F6F2`. |

---

## 2. Lapisan 2 — Visual Katalog Jajanan Pasar (`SnackThumbnail`)
Agar katalog di **Kasir Lapak**, **Beranda**, **Resep HPP**, dan **Titip Kantin** tampak menggugah selera sekaligus ringan:
- **Gaya Visual:** Kartu bingkai kotak membulat (`borderRadius: 12–14`, latar `#F4EFE6` *Warm Sand*) berisi **ilustrasi flat-culinary modern yang bersih** (tanpa garis outline cokelat tebal bergaya kartun lama) untuk kategori jajanan populer Indonesia:
  - *Gorengan Gurih:* Risoles Rogout, Pastel Sayur Telur, Tahu Isi, Bakwan Sayur, Kroket Kentang, Martabak Mini.
  - *Kue Basah & Pandan:* Dadar Gulung Pandan, Klepon, Kue Lumpur, Lemper Ayam, Lapis Legit/Pepe, Nagasari.
  - *Manis & Roti:* Donat Kentang, Brownies Potong, Bolu Kukus, Pukis.
- **Foto Asli Pedagang (Prioritas Utama):** Ketika pedagang mengunggah foto kue asli dari HP lewat `RecipeEditorScreen` (`customImageUri`), seluruh layar (Kasir, Beranda, HPP, Titip Kantin) langsung menampilkan foto asli tersebut dalam bingkai `resizeMode="cover"` yang rapi seperti Ref 3 (*Culinary POS*).

---

## 3. Lapisan 3 — Ikon Antarmuka (*Clean Minimalist Vector Icons*)
- Seluruh ikon UI menggunakan **ikon vektor garis tipis presisi** (`strokeWidth: 1.8`, ujung membulat *round cap/join*) melalui komponen terpusat `src/components/AppIcon.js` (memanfaatkan `react-native-svg` sehingga 100% ringan, tajam di semua kepadatan layar Android, dan tidak tergantung font ikon eksternal).
- **Inventaris Ikon Baku:**
  - *Navigasi Bawah (5):* `home`, `store` (Titip Kantin), `cashier` (Kasir), `recipe` (Resep HPP), `shop` (Toko).
  - *Operasional & Aksi:* `search`, `eye`, `eye-off`, `wallet`, `arrow-up-right`, `arrow-down-left`, `check-circle`, `plus`, `minus`, `chevron-right`, `chevron-left`, `package` (Stok), `shopping-basket` (Belanja), `users` (Mitra), `file-text` (Piutang/Nota), `bar-chart` (Laporan), `lock` (PIN), `share`, `copy`, `download`, `upload`, `trash`, `camera`, `whatsapp`.
- **Aturan Pewarnaan Ikon:**
  - Aktif / Aksi Utama: `#115E48` (Deep Pandan) atau `#FFFFFF` di atas tombol gelap.
  - Tidak Aktif / Netral: `#625C54` (Warm Stone).
  - Pintasan 2×4 di Beranda: Ditaruh di dalam wadah lembut `44×44px` radius `14px` berlatar `#F1EFE9` atau `#E8F3EE` (tanpa border tebal dan tanpa 3D bottom ledge).

---

## 4. Aset Bawaan Expo (`assets/`)
Keempat file wajib Expo (`assets/icon.png`, `assets/adaptive-icon.png`, `assets/splash.png`, `assets/favicon.png`) tetap dipertahankan agar `app.json` dan proses build APK/Expo Go selalu valid.
