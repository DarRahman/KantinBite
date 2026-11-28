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

## 4. Cakupan Lengkap 15 Layar Inti + Peningkatan Operasional v2.0

### Arsitektur Multi-Akun Toko Lokal & Mode Demo Terpisah
- Mendukung **banyak akun toko lokal terpisah di 1 perangkat** (misalnya 2–3 dapur/lapak berbeda), di mana profil, resep/kue, mitra kantin, titipan, stok, belanja subuh, piutang, cek laci, dan arus kas masing-masing toko **100% terisolasi**.
- **Mode Demo Terpisah (`Dapur Berkah Bunda`):** Tersedia langsung dari Layar Sambutan untuk uji coba dan presentasi tanpa mencampuri buku kas toko asli pengguna.
- **Keamanan PIN Fleksibel (Aktif / Nonaktif):** Pemilik toko bebas memilih apakah ingin mengunci buku kas dengan PIN 6 angka atau langsung masuk ke Beranda tanpa PIN, dan bisa diubah kapan saja di Pengaturan Toko.

---

### Modul A — Sambutan, Daftar Toko Baru, Keamanan & Beranda Operasional

#### 1. Layar Sambutan (`WelcomeScreen`) *(v2.0 — Terinspirasi Sogee POS)*
- Tampilan pembuka bersih berlatar putih murni `#FFFFFF` saat pertama kali membuka aplikasi atau saat beralih toko.
- Judul editorial besar rata kiri (*"Kelola Kue & Setoran Kantin Jadi Rapi"*) + ilustrasi monoline tinta hitam (`welcomeEditorial`) menyatu mulus tanpa bingkai.
- Dua jalur utama yang jelas: tombol kapsul Charcoal `#121212` **Buat Toko Baru** (menuju `ShopSetupScreen`) dan tombol sekunder tenang **Coba Mode Demo** (langsung membuka akun contoh terpisah `Dapur Berkah Bunda`). Jika sudah ada toko tersimpan di HP, tampil pintasan ringkas **Masuk ke Toko Tersimpan** untuk memilih toko secara cepat.

#### 2. Pendaftaran Toko Baru (`ShopSetupScreen`) *(Baru di Tahap 5A-1)*
- Layar bersih putih murni `#FFFFFF` ramah satu tangan untuk memulai usaha nyata dari Rp 0.
- Form ringkas berisi: **Nama Usaha / Dapur**, **Nama Pemilik**, **Uang Kas Awal di Laci** (bawaan `0`, `number-pad`), dan saklar **Kunci dengan PIN 6 Angka** (aktif → muncul kolom PIN 6 angka; nonaktif → keterangan tenang bahwa kasir langsung terbuka tanpa PIN).
- Mengetuk **Buka Buku Kas** membuat akun toko baru yang benar-benar bersih (saldo awal sesuai input, 0 kue, 0 mitra, 0 transaksi) dan langsung masuk ke Beranda.

#### 3. Masuk & Kunci PIN (`AuthScreen`)
- Latar putih murni `#FFFFFF` ultra-bersih dengan logo/identitas toko aktif, 6 titik indikator PIN, pintasan **Ganti Toko**, dan **keypad angka besar (`28px`) tanpa border kotak kaku**.
- Otomatis muncul saat aplikasi dibuka kembali apabila toko aktif menyalakan kunci PIN; jika kunci PIN nonaktif, aplikasi langsung masuk ke `DashboardScreen`.

#### 4. Beranda Kas (`DashboardScreen`) — *+ Pencarian Global, Catat Kas Manual & Grafik 7 Hari Nyata*
- **Header Ringkas (*Sales Management*):** Pil profil kompak di kiri (avatar inisial + nama usaha & pemilik) dan 2 tombol bundar putih di kanan (*Kunci Layar / Ganti Toko* + *Pengaturan*).
- **Sapaan Editorial & Pencarian Global Instan:** Kolom pencarian lembut tanpa border yang langsung memfilter **Kue / Resep** dan **Mitra Kantin** secara instan.
- **Kartu Saldo Putih Bersih (`Uang Kas di Laci`):** Kartu putih murni di bagian atas dengan nominal Charcoal `32px` (`tabular-nums`), tombol sembunyikan/tampilkan saldo (`••••••`), pil **+ Catat Kas** (membuka modal Catat Kas Manual), dan pil **Cek Laci Sore**.
- **Grid Menu 4×2 Ikon Garis Monokrom + Lembar "Semua Menu":** 1 kartu putih berisi 7 fitur utama + tombol ke-8 *Semua Menu* dengan ikon Charcoal `#121212` di atas lingkaran netral `#F3F3F5`.
- **Grid Metrik 2×2 Tonal Hidup:**
  1. **Masuk Hari Ini** (Tonal Sage `#ECF5EC`)
  2. **Pengeluaran Hari Ini** (Tonal Rose `#FBECEB`)
  3. **Kue Laku Hari Ini** + chip persentase serapan (Tonal Sand `#F7F1E8`)
  4. **Piutang Kantin** + jumlah gerai (Tonal Lilac `#EFEDF8`, ketuk → Buku Piutang)
- **Grafik Penjualan 7 Hari Nyata:** Dihitung langsung dari catatan transaksi aktual 7 hari kalender terakhir (bukan angka contoh statis), dengan batang membulat *soft coral* + batang aktif *periwinkle*.
- **Etalase Jajanan Pagi & Catatan Kas Terbaru:** Mendukung tampilan kosong hangat beraksi langsung (*+ Tambah Kue Pertama*, *+ Catat Kas*) untuk toko baru, serta ketuk baris transaksi untuk melihat rincian & **Hapus/Koreksi Transaksi**.
- **Navigasi Bawah:** *Floating Pill Dock* kaca buram (*frosted glass*) melayang ramping khusus 5 ikon bersih.

---

### Modul B — Konsinyasi Kantin *(Fitur Pembeda Utama)*

#### 5. Titip Jual Kantin (`ConsignmentScreen`) — *+ Titip Multi-Kue*
- Mode Switch **Antar Pagi** | **Rekap Sore** berpil aktif Charcoal `#121212`.
- Deretan chip mitra kantin ringkas + tombol `+ Mitra Baru` & `Direktori`, serta tampilan kosong ramah (*Tambah Mitra Pertama*) saat toko baru belum memiliki mitra kantin.
- **Titip Multi-Kue Sekaligus:** Tambah 1 hingga beberapa jenis kue dalam satu sesi titipan untuk satu kantin, lengkap dengan stepper `-1 / +1` & input ketik manual, kalkulasi otomatis **Total Wajib Setor Bersih**, pilihan **Lunas Tunai** atau **Catat Piutang**, lalu lanjut ke `ReceiptScreen`.

#### 12. Direktori Mitra Kantin (`PartnerDirectoryScreen`)
- Ilustrasi editorial serah-terima tampah (`partnerHandshake`), podium 3 kantin terlaris berbasis **data serapan titipan nyata** (jujur menampilkan *"Belum ada setoran"* untuk mitra baru), daftar lengkap gerai mitra, tombol **Hubungi WA**, aksi **Edit & Hapus Mitra**, serta modal **Tambah Mitra Baru** yang otomatis mengikuti aturan komisi & jam antar bawaan toko.

#### 13. Buku Piutang (`DebtLedgerScreen`)
- Total piutang tertunda, tombol **`+ Piutang`** untuk mencatat piutang/kasbon manual (pilih cepat dari mitra kantin atau ketik pelanggan baru), daftar tagihan aktif dengan tombol **Ingatkan WA** & **Tandai Lunas** (otomatis menambah Uang Kas di Laci), serta empty state editorial `emptyLedger` saat semua lunas.

---

### Modul C — Kasir Lapak & Nota Digital

#### 6. Kasir Lapak POS (`PosScreen`)
- Pencarian, pil kategori (*Semua, Gorengan Gurih, Kue Basah, Manis*), daftar jajanan dengan stepper `- qty +`, tampilan kosong ramah untuk toko baru (*Tambah Kue Pertama*), **Floating Dark Checkout Bar (`#121212`)**, dan modal pembayaran cepat → `ReceiptScreen`.

#### 9. Nota Digital WhatsApp (`ReceiptScreen`)
- Struk digital bersih untuk **Kasir Lapak** maupun **Setoran Titip Kantin Multi-Kue**, lengkap dengan tombol **Kirim ke WhatsApp**, **Salin Teks Nota**, dan **Kembali ke Beranda**.

---

### Modul D — Dapur, Resep HPP, Stok & Belanja Subuh

#### 7. Katalog Resep & HPP (`HppScreen`)
- Daftar resep bersih menampilkan visual kue, **Modal HPP**, **Potongan Kantin**, **Harga Jual**, dan **Untung Bersih** sejajar (`tabular-nums`).

#### 8. Racik & Edit Resep (`RecipeEditorScreen`) — *+ Simulator Margin 30% / 40% / 50% + Persen Bebas*
- Form nama kue, kategori, porsi, potongan kantin, rincian bahan adonan, pilih dari 10 foto studio seragam (`#F5F4F1`) atau foto asli HP (`expo-document-picker`), serta **Simulator Margin 30% / 40% / 50% + input persen bebas** dengan tombol 1 ketuk **Terapkan Harga**.

#### 10. Gudang Stok Bahan (`StockScreen`)
- Filter *Semua / Menipis*, daftar stok bersih dengan progres kapasitas, update cepat `- / +` + input ketik manual, tambah bahan baru, dan terhubung dua arah dengan Belanja Subuh.

#### 11. Belanja Subuh (`MarketShoppingScreen`)
- Checklist belanja pasar subuh dengan estimasi biaya & tombol **Selesai Belanja & Potong Kas** yang sekaligus **otomatis menambah stok bahan terkait di Gudang Stok**.

---

### Modul E — Laporan, Catat Kas Manual & Pengaturan Toko

#### 14. Laporan Laba (`FinanceReportScreen`) — *+ Filter Periode, Kalender Harian Interaktif, Catat Kas Manual & Buka Ulang Nota*
- Filter periode **Hari Ini | 7 Hari | Bulan | Kalender**, tombol cepat **`+ Kas`** untuk Catat Kas Manual (`+ Uang Masuk` hijau / `- Uang Keluar` merah lengkap dengan chip kategori cepat). Saldo pembukaan (`Modal Awal Laci`) dikecualikan dari omzet penjualan agar grafik dan KPI selalu akurat.
- Grid KPI 2×2 tonal hidup, grafik batang interaktif nyata, grafik donat porsi **Kasir vs Titip Kantin**, dan riwayat transaksi yang dapat diketuk untuk melihat rincian, **Lihat & Kirim Ulang Nota**, atau **Hapus Transaksi** (otomatis menghitung ulang saldo kas dan tren).
- **Kalender Harian Interaktif:** Kalender bulanan lengkap dengan penanda tanggal yang memiliki aktivitas transaksi; pengguna dapat mengetuk tanggal mana pun untuk langsung melihat ringkasan dan daftar transaksi khusus pada hari tersebut.

#### 15. Akun & Pengaturan Toko (`SettingsScreen`) *(Rombak Komersial 4 Grup di Tahap 5A-2)*
- **Kartu Profil Toko:** Mendukung logo foto toko dari HP (atau monogram Charcoal), badge *Mode Demo*, dan tombol **Ubah** profil usaha.
- **Grup 1 — Kelola Toko & Akun:** **Ganti & Kelola Toko** (`ShopManagerModal`: pindah buku kas, buat toko baru, hapus toko) + pintasan **Mulai Toko Pribadi Sendiri** saat berada di Mode Demo.
- **Grup 2 — Preferensi Kasir & Nota:** **Pengaturan Nota & Struk WA** (catatan penutup, saklar alamat/WA & pratinjau nota langsung), **Aturan Bawaan Titip Kantin** (komisi & jam antar bawaan), dan saklar **Sembunyikan Saldo Otomatis**.
- **Grup 3 — Keamanan Aplikasi:** Saklar langsung **Kunci PIN 6 Angka** (buat PIN / verifikasi PIN sebelum mematikan), **Ubah PIN Keamanan**, dan tombol adaptif **Kunci Layar Sekarang / Keluar ke Layar Awal**.
- **Grup 4 — Data & Bantuan:** **Cadangan & Data Lokal** (`LocalDataModal`: 1 ketuk simpan berkas cadangan, 1 ketuk pulihkan dari berkas HP, dan kosongkan/muat ulang data), **Panduan Singkat Penggunaan**, dan **Tentang KantinBite**.
