# Konteks Riset & Brief Referensi Visual — KantinBite (Untuk AI Studio)

Dokumen ini berisi konteks produk, hasil riset prinsip UI/UX mobile, dan daftar referensi visual yang dilampirkan. **Gunakan riset dan gambar referensi ini sebagai fondasi untuk berimajinasi dan menentukan sendiri arah visual terbaiknya** (palet warna, tipografi, komposisi layar, dan gaya aset) tanpa dibatasi aturan desain yang kaku.

---

## 1. Konteks Produk & Pengguna Nyata
* **Aplikasi:** **KantinBite** — aplikasi mobile Android (React Native / Expo SDK 58, penyimpanan lokal mandiri tanpa backend cloud).
* **Pengguna:** Pembuat jajanan pasar rumahan & pedagang konsinyasi kantin di Indonesia (seperti ibu dapur/UMKM kuliner yang sibuk dari subuh sampai sore, bekerja di bawah cahaya terang, sering mengoperasikan HP dengan satu tangan).
* **Nilai Pembeda Utama:**
  > POS umum hanya mencatat transaksi di meja kasir; **KantinBite** mengawal seluruh putaran uang dan kue pembuat jajanan—mulai dari belanja subuh & stok bahan, hitung modal resep (HPP per butir kue), antar titipan pagi ke beberapa kantin mitra, kasir lapak siang, sampai rekap retur sore, piutang, cek laci, dan kirim nota ke WhatsApp.
* **Fungsi & Fitur PRD yang Wajib Dipertahankan Utuh (Jangan Dihapus):**
  Seluruh 13 layar operasional, perhitungan finansial (`src/utils/calculations.js`), dan penyimpanan lokal (`src/db/storage.js`) sudah bekerja penuh dan wajib tetap dipertahankan:
  1. **Masuk & Kunci PIN (`AuthScreen`):** Layar masuk & kunci PIN 6 digit keamanan toko.
  2. **Beranda Kas (`DashboardScreen`):** Saldo uang kas di laci (+ sembunyikan saldo), ringkasan masuk hari ini & belanja subuh, cek laci sore, pintasan fitur, etalase jajanan, grafik mingguan, & riwayat aktivitas.
  3. **Titip Jual Kantin (`ConsignmentScreen`):** Mode *Nitip Pagi* & *Rekap Retur Sore*, pemilihan mitra kantin, stepper jumlah titip & sisa retur, hitung wajib setor bersih otomatis, catat lunas/piutang, & kirim rekap WA.
  4. **Kasir Lapak POS (`PosScreen`):** Katalog jajanan cepat, filter kategori, keranjang belanja, hitung kembalian tunai otomatis, & lanjut ke nota.
  5. **Katalog Resep & HPP (`HppScreen`):** Daftar resep jajanan dengan rincian modal bahan per adonan, modal HPP per butir, komisi kantin, & untung bersih.
  6. **Racik & Edit Resep (`RecipeEditorScreen`):** Formulasi resep baru/edit bahan, kalkulasi otomatis HPP & margin, galeri pilihan kue + upload foto jajanan sendiri.
  7. **Nota Digital WhatsApp (`ReceiptScreen`):** Pratinjau struk penjualan/konsinyasi & tombol kirim langsung via WhatsApp (`Linking` API).
  8. **Gudang Stok Bahan (`StockScreen`):** Pantau & perbarui stok bahan baku dapur serta penanda stok menipis/habis.
  9. **Belanja Subuh (`MarketShoppingScreen`):** Checklist daftar belanja pasar subuh yang otomatis memotong saldo kas harian.
  10. **Direktori Mitra Kantin (`PartnerDirectoryScreen`):** Daftar gerai kantin mitra, kontak pengurus, & peringkat kantin terlaris.
  11. **Buku Piutang (`DebtLedgerScreen`):** Catatan tagihan kantin yang belum lunas, pelunasan, & tombol pengingat via WhatsApp.
  12. **Laporan Laba (`FinanceReportScreen`):** Ringkasan pemasukan, pengeluaran, perkiraan untung bersih, & porsi sumber pemasukan.
  13. **Akun & Pengaturan Toko (`SettingsScreen`):** Edit profil usaha/pemilik, ubah PIN, serta cadangkan & pulihkan salinan data usaha lokal.
  Bahasa di dalam aplikasi wajib tetap natural menggunakan bahasa pasar/dapur sehari-hari (tanpa jargon teknis/akuntansi/developer).

---

## 2. Diagnosis Masalah Tampilan Sebelumnya
Dari pengujian langsung di layar HP Android, tampilan sebelumnya terasa kurang nyaman dipakai bekerja lama karena:
1. **Color Fatigue:** Hampir seluruh permukaan layar dipenuhi warna jenuh yang serupa sehingga mata tidak punya ruang istirahat (*visual rest*).
2. **Terlalu Gamified / Kartun:** Kesan seperti game simulasi masak mengurangi rasa percaya dan wibawa sebagai alat kasir & pembukuan bisnis sungguhan.
3. **Visual Noise:** Terlalu banyak garis tepi tebal dan efek 3D di setiap kotak sehingga semua elemen berebut perhatian.
4. **Header Menyita Layar:** Spanduk dekorasi besar berulang di tiap halaman menghabiskan ruang kerja berharga di layar HP.

---

## 3. Prinsip Riset UI/UX Mobile yang Menjadi Pegangan
* **Proporsi Visual 60-30-10:** Dominasi ruang netral yang tenang agar mata adem, permukaan wadah yang rapi untuk memisahkan konten secara alami, dan warna aksen yang dihemat khusus untuk aksi terpenting.
* **Refactoring UI (Anti-*"Borderitis"*):** Utamakan ruang napas (*whitespace*), kontras permukaan, dan bobot tipografi daripada membungkus setiap elemen dengan border tebal.
* **Material Design 3 (Android):** Hierarki berbasis lapisan permukaan (*surface*), area sentuh nyaman minimal `48×48dp`, dan navigasi bawah yang kokoh.
* **Nielsen Norman Group (NN/g):** *3-second glanceability*—status keuangan utama harus langsung terbaca dalam 3 detik saat pengguna sibuk; pangkas elemen dekoratif yang menambah beban kognitif (*extraneous cognitive load*).
* **Laws of UX:** *Fitts’s Law* (aksi utama besar & mudah dijangkau ibu jari), *Hick’s Law* (kurangi kebisingan pilihan), *Law of Proximity* (kelompokkan data terkait lewat jarak, bukan kotak bersarang), dan *Aesthetic-Usability Effect* (tampilan komersial yang bersih langsung meningkatkan kepercayaan pengguna).
* **Tipografi Finansial:** Huruf sans-serif modern yang bersih dan tajam dengan dukungan angka tabular (*tabular-nums*) agar deretan nominal Rupiah sejajar rapi dan tidak bergeser saat angka berubah cepat.
* **Pendekatan Ilustrasi & Ikon:** Terinspirasi aplikasi komersial Indonesia (seperti GoFood Merchant / GrabMerchant / Qasir) yang menggabungkan antarmuka super bersih dengan ikon UI vektor modern yang rapi, serta ilustrasi datar editorial yang ramah hanya di titik-titik strategis (tanpa garis tepi hitam kartun yang berat).

---

## 4. Arahan Kreatif Terbuka
Berdasarkan konteks produk, temuan riset di atas, dan **gambar-gambar referensi UI yang saya lampirkan**:
* Silakan **eksplorasi, bayangkan, dan tentukan sendiri** konsep visual terbaik (palet warna, suasana, tipografi, gaya kartu, tata letak header, dan penempatan ilustrasi) yang menurut Anda paling nyaman, modern, terasa seperti aplikasi mobile komersial sungguhan di Play Store, namun tetap punya karakter hangat khas kuliner/dapur Indonesia.
* Pastikan seluruh logika bisnis, alur 13 layar, penyimpanan lokal `AsyncStorage`, dan kompatibilitas **Expo SDK 58** tetap terjaga 100%.
