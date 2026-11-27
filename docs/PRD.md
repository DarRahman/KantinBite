# PRD v2.0 — KantinBite

**Nama Produk:** KantinBite  
**Versi Spesifikasi:** 2.0 (*Clean Commercial POS & Modern Sales Dashboard + Feature Expansion*)  
**Platform:** Android (React Native / Expo SDK 58 — 100% Luring Mandiri dengan `AsyncStorage`)  
**Target Pengguna:** Pembuat jajanan pasar rumahan dan pedagang konsinyasi kantin UMKM di Indonesia.

---

## 1. Visi & Pembeda Utama Produk
Aplikasi POS umum hanya mencatat transaksi saat pembeli membayar di kasir. **KantinBite** mengawal **seluruh putaran uang dan kue pembuat jajanan dari subuh sampai sore**:

> *Belanja Subuh & Cek Stok Bahan → Hitung Modal Resep (HPP) & Margin → Antar Titipan Pagi (Multi-Kue) ke Mitra Kantin → Kasir Lapak Eceran Siang → Rekap Sisa Retur Sore & Piutang → Cek Laci Sore & Laporan Laba.*

---

## 2. Profil Pengguna & Kondisi Pemakaian Nyata
- **Persona Utama:** Pembuat jajanan pasar (risoles, pastel, lemper, dadar gulung, klepon, donat) berusia 25–55 tahun yang menjual langsung di lapak/rumah sekaligus menitipkan 2–6 jenis kue ke beberapa kantin sekolah, kampus, atau kantor.
- **Konteks Lapangan:**
  - Sering digunakan **satu tangan** sambil berdiri di dapur, pasar subuh, atau gerai kantin.
  - Pencahayaan terang luar ruangan sehingga membutuhkan latar bersih berkontras tinggi dan tipografi tajam (*Plus Jakarta Sans* terkunci via `expo-font`).
  - Sinyal di pasar/kantin sering tidak stabil → seluruh fitur bekerja **100% tanpa internet**.
  - Memakai bahasa pasar & dapur sehari-hari yang alami tanpa istilah teknis/akuntansi kaku.

---

## 3. Kamus Bahasa Pasar & Dapur (Wajib Konsisten di Seluruh UI)

| Hindari (Kaku / Teknis) | Gunakan di KantinBite (Alami & Ramah) |
|---|---|
| Cash Balance / Liquidity | Uang Kas di Laci |
| COGS / Unit Cost | Modal per Kue (HPP) |
| Capital Expenditure | Belanja Subuh |
| Cash Reconciliation | Cek Laci Sore |
| PIC (Person in Charge) | Pengurus Kantin |
| Account Receivable | Buku Piutang / Tagihan Kantin |
| Export / Import JSON | Simpan / Pulihkan Salinan Data |
| Profit Projection | Perkiraan Untung Bersih |
| Consignment Settlement | Setoran Sore / Wajib Setor Bersih |

---

## 4. Cakupan Lengkap 14 Layar Inti + 4 Peningkatan Fitur v2.0

### Modul A — Sambutan, Keamanan & Beranda Operasional

#### 1. Layar Sambutan (`WelcomeScreen`) *(Baru di v2.0 — Terinspirasi Sogee POS)*
- Tampilan pembuka bersih berlatar putih murni `#FFFFFF` saat pertama kali membuka aplikasi.
- Judul editorial besar rata kiri (*"Kelola Kue & Setoran Kantin Jadi Rapi"*) + subteks tenang.
- Ilustrasi monoline tinta hitam berukuran besar (`welcomeEditorial`) menyatu mulus tanpa kotak bingkai.
- Satu tombol kapsul Charcoal `#121212` (`Mulai Sekarang →`) menuju `AuthScreen`.

#### 2. Masuk & Kunci PIN (`AuthScreen`)
- Latar putih murni `#FFFFFF` ultra-bersih ala aplikasi finansial modern, dengan tombol kembali ke Layar Sambutan.
- Menampilkan nama dapur & sapaan pemilik, 6 titik lingkaran indikator PIN yang halus, dan **keypad angka besar (`28px`) tanpa border kotak kaku**.
- Validasi PIN 6 digit terhadap data tersimpan (bawaan `123456`, dapat diubah di Pengaturan).

#### 3. Beranda Kas (`DashboardScreen`) — *+ Peningkatan v2.0: Pencarian Global*
- **Header Ringkas (*Sales Management*):** Pil profil kompak di kiri (avatar inisial + nama usaha & pemilik) dan 2 tombol bundar putih di kanan (*Kunci Layar* + *Pengaturan*).
- **Sapaan Editorial & Pencarian Global Instan *(Fitur Baru v2.0)*:** Kolom pencarian lembut tanpa border yang langsung memfilter **Kue / Resep** dan **Mitra Kantin** secara instan.
- **Deretan Pil Aksi Cepat Horizontal:** Menggantikan kotak kolam 8 ikon lama — pil gulir horizontal cepat menuju *Kasir Lapak*, *Titip Kantin*, *Belanja Subuh*, *Gudang Stok*, *Hitung HPP*, *Buku Piutang*, *Mitra Kantin*, dan *Laporan Laba*.
- **Kartu Saldo Putih Bersih (`Uang Kas di Laci`):** Kartu putih murni di bagian atas dengan nominal Charcoal `32px` (`tabular-nums`), tombol sembunyikan/tampilkan saldo (`••••••`), dan pil **Cek Laci Sore** (membuka modal hitung uang fisik laci & status selisih real-time).
- **Grid Metrik 2×2 Tonal Hidup:**
  1. **Masuk Hari Ini** (Tonal Sage `#ECF5EC`)
  2. **Belanja Subuh** (Tonal Rose `#FBECEB`)
  3. **Kue Laku Hari Ini** + chip persentase serapan (Tonal Sand `#F7F1E8`)
  4. **Piutang Kantin** + jumlah gerai (Tonal Lilac `#EFEDF8`, ketuk → Buku Piutang)
- **Grafik Penjualan 7 Hari (*Sales Management*):** Kartu putih dengan batang membulat *soft coral* + batang aktif *periwinkle* yang bisa diketuk untuk memindahkan kartu *callout* nominal harian.
- **Etalase Jajanan Pagi Ini (*Sogee POS*):** Daftar vertikal bersih dalam kartu putih berpemisah garis halus, thumbnail kue besar, harga jual, stok, dan untung bersih per kue.
- **Catatan Kas Terbaru:** Daftar 4 transaksi terakhir + tombol *Lihat Semua* menuju Laporan Laba.
- **Navigasi Bawah:** *Floating Pill Dock* melayang ramping (khusus 5 ikon bersih).

---

### Modul B — Konsinyasi Kantin *(Fitur Pembeda Utama)*

#### 4. Titip Jual Kantin (`ConsignmentScreen`) — *+ Peningkatan v2.0: Titip Multi-Kue*
- Mode Switch **06:00 Antar Pagi** | **15:30 Rekap Sore** + tracker siklus harian.
- Kartu pilih mitra kantin lapang + tombol `+ Mitra Baru` & `Direktori`.
- **Titip Multi-Kue Sekaligus:** Tambah 1 hingga beberapa jenis kue dalam satu sesi titipan untuk satu kantin, lengkap dengan stepper ramah jempol (`Titip Pagi` & `Sisa Retur Sore`), kalkulasi otomatis **Total Wajib Setor Bersih**, pilihan **Lunas Tunai** atau **Catat Piutang**, lalu lanjut ke `ReceiptScreen`.

#### 11. Direktori Mitra Kantin (`PartnerDirectoryScreen`)
- Ilustrasi editorial serah-terima tampah (`partnerHandshake`), podium 3 kantin terlaris, daftar lengkap gerai mitra, tombol **Hubungi WA**, dan modal **Tambah Mitra Baru**.

#### 12. Buku Piutang (`DebtLedgerScreen`)
- Total piutang tertunda, daftar tagihan aktif dengan tombol **Ingatkan WA** & **Tandai Lunas** (otomatis menambah Uang Kas di Laci), serta empty state editorial `emptyLedger` saat semua lunas.

---

### Modul C — Kasir Lapak & Nota Digital

#### 5. Kasir Lapak POS (`PosScreen`)
- Pencarian, pil kategori (*Semua, Gorengan Gurih, Kue Basah, Manis*), daftar/grid jajanan dengan stepper `- qty +`, **Floating Dark Checkout Bar (`#121212`)**, dan modal pembayaran cepat (*Uang Pas*, pecahan cepat, kembalian otomatis) → `ReceiptScreen`.

#### 8. Nota Digital WhatsApp (`ReceiptScreen`)
- Struk digital bersih untuk **Kasir Lapak** maupun **Setoran Titip Kantin Multi-Kue**, lengkap dengan tombol **Kirim ke WhatsApp**, **Salin Teks Nota**, dan **Kembali ke Beranda**.

---

### Modul D — Dapur, Resep HPP, Stok & Belanja Subuh

#### 6. Katalog Resep & HPP (`HppScreen`)
- Daftar resep bersih menampilkan visual kue, **Modal HPP**, **Potongan Kantin**, **Harga Jual**, dan **Untung Bersih** sejajar (`tabular-nums`).

#### 7. Racik & Edit Resep (`RecipeEditorScreen`) — *+ Peningkatan v2.0: Simulator Margin 30% / 40% / 50% + Persen Bebas*
- Form nama kue, kategori, porsi, potongan kantin, rincian bahan adonan, pilih dari 10 foto studio seragam (`#F5F4F1`) atau foto asli HP (`expo-document-picker`), serta **Simulator Margin 30% / 40% / 50% + input persen bebas** dengan tombol 1 ketuk **Terapkan Harga**.

#### 9. Gudang Stok Bahan (`StockScreen`)
- Filter *Semua / Menipis*, daftar stok bersih dengan progres kapasitas, update cepat `- / +`, tambah bahan baru, dan pintasan ke Belanja Subuh.

#### 10. Belanja Subuh (`MarketShoppingScreen`)
- Checklist belanja pasar subuh dengan estimasi biaya & tombol **Selesai Belanja & Potong Kas**.

---

### Modul E — Laporan & Pengaturan Toko

#### 13. Laporan Laba (`FinanceReportScreen`) — *+ Peningkatan v2.0: Filter Periode & Kalender Harian Interaktif*
- Filter periode **Hari Ini | 7 Hari | Bulan**, grid KPI 2×2 tonal hidup, grafik batang interaktif, grafik donat porsi **Kasir vs Titip Kantin**, dan riwayat transaksi lengkap.
- **Kalender Harian Interaktif:** Kalender bulanan lengkap dengan penanda tanggal yang memiliki aktivitas transaksi; pengguna dapat mengetuk tanggal mana pun untuk langsung melihat total pemasukan, total pengeluaran, untung bersih, dan rincian transaksi khusus di hari tersebut.

#### 14. Akun & Pengaturan Toko (`SettingsScreen`)
- Profil dapur, ubah profil, kunci layar, ubah PIN 6 digit, simpan/pulihkan salinan data usaha lokal, dan reset data awal.
