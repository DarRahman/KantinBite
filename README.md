# KantinBite

Aplikasi mobile Android (Expo / React Native) untuk membantu pembuat jajanan pasar dan pedagang titip kantin mengelola operasional dapur harian, perhitungan modal resep (HPP), kasir lapak cepat (POS), serta pencatatan konsinyasi titip pagi dan retur sore secara mandiri di perangkat.

---

## Pilar Fitur Utama (PRD)

1. **Masuk & Kunci PIN:** Keamanan akses 6 digit untuk melindungi catatan usaha.
2. **Beranda Kas:** Ringkasan uang kas di laci, pemasukan harian, belanja subuh, dan pengecekan kecocokan kas sore.
3. **Titip Jual Kantin:** Pencatatan antar pagi dan rekap retur sore per mitra kantin, hitung wajib setor bersih otomatis, status lunas/piutang, serta kirim rekap WhatsApp.
4. **Kasir Lapak (POS):** Katalog jajanan cepat, keranjang belanja, hitung kembalian tunai instan, dan lanjut ke nota.
5. **Katalog Resep & HPP:** Rincian modal bahan per adonan, modal HPP per potong, potongan kantin, dan perkiraan untung bersih.
6. **Racik & Edit Resep:** Formulasi resep baru atau ubah bahan, kalkulasi margin otomatis, serta pilihan gambar/foto jajanan sendiri.
7. **Nota Digital WhatsApp:** Pratinjau struk penjualan maupun setoran kantin yang siap dikirim langsung lewat WhatsApp.
8. **Gudang Stok Bahan:** Pemantauan dan pembaruan stok bahan dapur beserta penanda stok menipis.
9. **Belanja Subuh:** Daftar belanja pasar subuh yang terhubung ke pencatatan pengeluaran kas harian.
10. **Direktori Mitra Kantin:** Daftar gerai kantin mitra, kontak pengurus, jadwal antar, dan peringkat serapan terlaris.
11. **Buku Piutang:** Catatan tagihan kantin yang belum lunas, pelunasan, dan tombol pengingat lewat WhatsApp.
12. **Laporan Laba:** Ringkasan pemasukan, pengeluaran, perkiraan untung bersih, dan porsi sumber pemasukan.
13. **Akun & Pengaturan Toko:** Ubah profil usaha/pemilik, ganti PIN, serta cadangkan dan pulihkan salinan data usaha lokal.

---

## Teknologi Inti

- **Framework:** React Native (Expo SDK 58)
- **Navigasi:** React Navigation (Native Stack)
- **Penyimpanan Lokal:** AsyncStorage (mandiri tanpa wajib internet)
- **Integrasi Eksternal:** React Native Linking API (WhatsApp), Clipboard, Document Picker, Sharing

---

## Menjalankan Aplikasi

```bash
npm install --legacy-peer-deps
npx expo start
```

Buka **Expo Go** pada perangkat Android lalu pindai kode QR yang muncul di terminal.
