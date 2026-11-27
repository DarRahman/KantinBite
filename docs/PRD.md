# PRD v2.0 — KantinBite

**Nama Produk:** KantinBite  
**Versi Spesifikasi:** 2.0 (*Warm Commercial Fintech-POS Redesign + Feature Expansion*)  
**Platform:** Android (React Native / Expo SDK 58 — 100% Luring Mandiri dengan `AsyncStorage`)  
**Target Pengguna:** Pembuat jajanan pasar rumahan dan pedagang konsinyasi kantin UMKM di Indonesia.

---

## 1. Visi & Pembeda Utama Produk
Aplikasi POS umum hanya mencatat transaksi saat pembeli membayar di kasir. **KantinBite** dirancang khusus untuk mengawal **seluruh putaran uang dan kue pembuat jajanan dari subuh sampai sore**:

> *Belanja Subuh & Cek Stok Bahan → Hitung Modal Resep (HPP) & Margin → Antar Titipan Pagi (Multi-Kue) ke Mitra Kantin → Kasir Lapak Eceran Siang → Rekap Sisa Retur Sore & Piutang → Cek Laci Sore & Laporan Laba.*

---

## 2. Profil Pengguna & Kondisi Pemakaian Nyata
- **Persona Utama:** Ibu/Bapak pembuat jajanan pasar (risoles, pastel, lemper, dadar gulung, gorengan) berusia 25–55 tahun yang menjual langsung di lapak/rumah sekaligus menitipkan 2–6 jenis kue ke beberapa kantin sekolah, kampus, atau kantor.
- **Konteks Lapangan:**
  - Sering digunakan dengan **satu tangan** sambil berdiri di dapur, pasar subuh, atau gerai kantin.
  - Pencahayaan terang/luar ruangan sehingga butuh kontras tinggi dan permukaan layar tenang.
  - Sinyal internet di pasar/lorong kantin tidak selalu stabil → seluruh fitur wajib bekerja **100% tanpa internet**.
  - Menghindari istilah akuntansi/teknis yang membingungkan; memakai bahasa sehari-hari pasar dan dapur.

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

## 4. Cakupan Lengkap 13 Layar Inti + 4 Peningkatan Fitur v2.0

### Modul A — Keamanan & Beranda Operasional

#### 1. Masuk & Kunci PIN (`AuthScreen`)
- Layar masuk bersih dengan ilustrasi editorial pedagang jajanan + sapaan nama dapur.
- Keypad PIN 6 digit berukuran besar (`>= 56dp`) dengan indikator titik tegas, tombol hapus, dan validasi terhadap PIN tersimpan (bawaan `123456`, dapat diubah di Pengaturan).
- Akses cepat masuk/kunci ulang dari Pengaturan untuk menjaga privasi kas usaha.

#### 2. Beranda Kas (`DashboardScreen`) — *+ Peningkatan v2.0: Pencarian Global*
- **Header Ringkas:** Avatar/inisial dapur, nama usaha & pemilik (*Dapur Berkah Bunda • Bunda Sumiati*), serta tombol pintasan ke Pengaturan/Profil.
- **Pencarian Global Instan *(Fitur Baru v2.0)*:** Kolom pencarian bersih di Beranda yang langsung memfilter dan menampilkan hasil terkelompok untuk **Kue / Resep** (ketuk → buka detail/editor HPP atau Kasir) dan **Mitra Kantin** (ketuk → langsung buka Titip Kantin / Direktori Mitra).
- **Hero Card Uang Kas di Laci (*Deep Pandan Forest*):**
  - Nominal saldo utama besar (`tabular-nums`) dengan tombol sembunyikan/tampilkan saldo (`••••••`).
  - Ringkasan 2 kolom sejajar: **Masuk Hari Ini** (`+Rp ...`) dan **Belanja Subuh** (`-Rp ...`).
  - Baris **Cek Laci Sore**: menampilkan status kecocokan uang fisik dan membuka modal cepat verifikasi uang tunai di laci (menghitung selisih lebih/kurang secara instan).
- **Strip Serapan Kue Hari Ini (Terinspirasi GoFood Merchant):** Ringkasan progres kue terjual hari ini (mis. `86% • 103 dari 120 kue laku`) dan pintasan cepat jika ada tagihan kantin yang belum setor.
- **Grid 8 Pintasan Operasional (2×4 Bersih):** Kasir Lapak, Titip Kantin, Hitung HPP, Gudang Stok, Belanja Subuh, Buku Piutang, Mitra Kantin, Laporan Laba.
- **Etalase Jajanan Pagi Ini:** Kartu gulir horizontal ringkas menampilkan produk unggulan, harga jual, dan untung per kue.
- **Catatan Kas Terbaru:** Daftar 4–5 transaksi terakhir dengan pemisah garis tipis + tombol *Lihat Semua* menuju Laporan Laba.

---

### Modul B — Konsinyasi Kantin *(Fitur Pembeda Utama)*

#### 3. Titip Jual Kantin (`ConsignmentScreen`) — *+ Peningkatan v2.0: Titip Multi-Kue*
- **Mode Switch:** Segmented toggle bersih **06:00 Antar Pagi** | **15:30 Rekap Sore**.
- **Tracker Alur Siklus Harian:** Indikator visual ringkas (*Dapur → Antar Pagi → Rekap Sore → Setor*).
- **Pemilihan Mitra Kantin:** Kartu gulir horizontal lebar & lapang menampilkan nama gerai utuh, nama pengurus, dan badge status kontras tinggi (**Lancar** atau **Piutang Rp ...**), plus tombol cepat **+ Mitra Baru** dan **Direktori & Podium**.
- **Kartu Info Mitra Aktif:** Nama gerai, pengurus, jadwal antar, nomor telepon (tidak terpotong), dan tombol **Hubungi WA**.
- **Titip Multi-Kue Sekaligus *(Fitur Baru v2.0)*:**
  - Pedagang dapat menambah **1 hingga beberapa jenis kue sekaligus** dari katalog resep ke dalam satu sesi titipan untuk kantin terpilih (misal: *Risoles 30 pcs + Pastel 20 pcs + Lemper 15 pcs* dalam 1 nota!).
  - Tiap baris kue memiliki harga setor bersih (Harga Jual − Potongan Kantin), stepper ramah jempol untuk **Titip Pagi** (`-5 / +5`) dan **Sisa Retur Sore** (`-1 / +1`), serta sub-total laku otomatis.
  - Ringkasan bawah menghitung total seluruh kue laku dan **Total Wajib Setor Bersih** untuk kantin tersebut.
- **Penyelesaian & Nota:**
  - Mode *Antar Pagi*: simpan catatan titipan aktif untuk direkap sore hari.
  - Mode *Rekap Sore*: pilih status **Lunas Tunai** (otomatis menambah Uang Kas di Laci + catat transaksi kas) atau **Catat Piutang** (otomatis menambah tagihan di Buku Piutang & saldo piutang mitra), lalu langsung membuka **Nota Digital WhatsApp**.

#### 10. Direktori Mitra Kantin (`PartnerDirectoryScreen`)
- **Peringkat 3 Kantin Terlaris (Podium Modern):** Menampilkan 3 gerai dengan serapan tertinggi secara bersih dan informatif.
- **Daftar Lengkap Gerai Mitra:** Nama kantin, pengurus, alamat/lokasi, jadwal antar pagi, persentase serapan, status piutang, tombol **Hubungi WA**, serta modal **Tambah Mitra Baru**.

#### 11. Buku Piutang (`DebtLedgerScreen`)
- **Ringkasan Total Piutang Tertunda:** Nominal total tagihan seluruh kantin yang belum setor.
- **Daftar Tagihan Aktif:** Nama kantin, pengurus, rincian kue, tanggal jatuh tempo, status tegas (**Terlambat** / **Hari Ini** / **Menunggu**), tombol **Ingatkan WA** (langsung membuka WhatsApp dengan teks tagihan sopan), dan tombol **Tandai Lunas** (otomatis menambah Uang Kas di Laci & menandai lunas).
- **Empty State Hangat:** Ketika seluruh tagihan lunas, tampilkan ilustrasi editorial tenang bertema "Semua Setoran Kantin Sudah Lunas".

---

### Modul C — Kasir Lapak & Nota Digital

#### 4. Kasir Lapak POS (`PosScreen`)
- **Pencarian & Filter Kategori:** Search bar instan + pil kategori (*Semua, Gorengan Gurih, Kue Basah, Manis*).
- **Katalog Jajanan Cepat:** Grid 2 kolom / daftar bersih dengan thumbnail kue (ilustrasi bersih atau foto asli pedagang), nama kue, harga jual, dan tombol cepat `- qty +` langsung di tiap kartu.
- **Floating Dark Checkout Bar (`Charcoal #181512`):** Muncul tegas di atas navigasi bawah saat keranjang terisi (`3 Kue • Rp 18.000  |  Bayar →`).
- **Panel Pembayaran Cepat (Bottom Sheet / Modal):**
  - Rincian item keranjang & tombol reset.
  - Input uang tunai diterima + tombol nominal cepat (**Uang Pas**, `Rp 5.000`, `Rp 10.000`, `Rp 20.000`, `Rp 50.000`).
  - Kalkulasi **Kembalian Tunai** otomatis (*real-time*, bulat bersih).
  - Tombol **Selesaikan & Buat Nota** → menyimpan pemasukan kas + mengurangi stok display → berpindah ke `ReceiptScreen`.

#### 7. Nota Digital WhatsApp (`ReceiptScreen`)
- Mendukung 2 jenis struk secara penuh: **Nota Kasir Lapak** dan **Nota Setoran Titip Kantin (Multi-Kue)**.
- Tampilan menyerupai struk resi modern bersih (*clean receipt card*): nama dapur, alamat, tanggal/jam, rincian item & kuantitas (termasuk rincian titip/retur/laku untuk konsinyasi), total bersih, status (**LUNAS** atau **PIUTANG**), serta nominal bayar & kembalian.
- Aksi: **Kirim ke WhatsApp** (melalui React Native `Linking` API dengan format pesan rapi), **Salin Teks Nota** (`expo-clipboard`), dan **Kembali ke Beranda**.

---

### Modul D — Dapur, Resep HPP, Stok & Belanja Subuh

#### 5. Katalog Resep & HPP (`HppScreen`)
- Ringkasan jumlah resep aktif dan rata-rata untung bersih per kue.
- Daftar resep bersih menampilkan visual kue, kategori, **Modal HPP / butir**, **Potongan Kantin**, **Harga Jual**, dan **Untung Bersih** dalam tata letak sejajar mudah dipindai (`tabular-nums`).
- Tombol **+ Racik Resep Baru** dan ketuk kartu resep untuk menyunting di `RecipeEditorScreen`.

#### 6. Racik & Edit Resep (`RecipeEditorScreen`) — *+ Peningkatan v2.0: Simulator Margin 30% / 40% / 50%*
- Form bersih ber-seksi: nama kue, kategori, jumlah hasil per adonan (*porsi*), potongan/komisi kantin, dan harga jual eceran.
- **Pilih Visual Kue:** Pilih dari galeri katalog visual jajanan baru **atau unggah foto asli kue** dari galeri HP (`expo-document-picker`).
- **Rincian Bahan Adonan:** Tambah/ubah/hapus item bahan beserta takaran & biayanya; total modal adonan & **Modal HPP per Kue** dihitung otomatis secara *real-time*.
- **Simulator Margin Harga Cepat *(Fitur Baru v2.0)*:**
  - 3 tombol pil interaktif (**Untung 30%**, **Untung 40%**, **Untung 50%**) memanfaatkan `calculateSuggestedPrices(hpp, margin)`.
  - Menampilkan rekomendasi **Harga Jual Eceran** dan **Harga Setor Kantin**, dengan 1 ketukan tombol **Terapkan Harga** agar otomatis mengisi harga jual & menghitung ulang perkiraan untung bersih.
- Aksi **Simpan Resep** dan **Hapus Resep** (untuk mode edit).

#### 8. Gudang Stok Bahan (`StockScreen`)
- Ringkasan jumlah bahan aman vs menipis.
- Filter cepat (*Semua* / *Menipis*).
- Daftar bahan baku bersih berpemisah garis halus: nama bahan, sisa stok & satuan, indikator progres kapasitas, badge status tegas (**Menipis** merah/amber vs **Aman** hijau pandan), tombol cepat `- / +` untuk pembaruan stok, tombol **+ Bahan Baru**, serta pintasan ke **Belanja Subuh**.

#### 9. Belanja Subuh (`MarketShoppingScreen`)
- Daftar belanja pasar subuh berbasis checklist (otomatis menyarankan/memungkinkan tambah bahan dari stok menipis atau tambah manual beserta perkiraan harga).
- Centang item yang sudah dibeli → total pengeluaran terpilih dihitung langsung di bar bawah.
- Tombol **Selesai Belanja & Potong Kas** → otomatis mencatat pengeluaran *Belanja Subuh* di arus kas, memotong saldo kas di laci, dan memperbarui status belanja.

---

### Modul E — Laporan & Pengaturan Toko

#### 12. Laporan Laba (`FinanceReportScreen`) — *+ Peningkatan v2.0: Filter Periode*
- **Filter Periode *(Fitur Baru v2.0)*:** Segmented control bersih **Hari Ini** | **7 Hari** | **Bulan**.
- **Grid KPI 2×2 Tonal Lembut:** Total Pemasukan, Total Pengeluaran (*Belanja Subuh*), Perkiraan Untung Bersih, dan Total Transaksi/Kue Terjual (berubah dinamis mengikuti filter periode!).
- **Grafik Batang Tren Omzet:** Visualisasi batang membulat bersih dengan penyorotan batang aktif + *callout pill* nominal (mengikuti periode terpilih).
- **Grafik Donat Porsi Pemasukan:** Perbandingan persentase dan nominal **Kasir Lapak** vs **Titip Kantin** berdampingan rapi dengan legenda.
- **Riwayat Transaksi Lengkap:** Daftar arus kas sesuai filter periode (terhubung dari *Lihat Semua* di Beranda).

#### 13. Akun & Pengaturan Toko (`SettingsScreen`)
- Kartu profil dapur bersih: avatar/inisial, nama usaha, nama pemilik, nomor HP, alamat dapur, dan tombol **Ubah Profil**.
- Daftar pengaturan bergaya baris bersih (ala Finora):
  - **Ubah Profil Dapur** (modal edit nama usaha, pemilik, HP, alamat).
  - **Kunci Layar Sekarang** (kembali ke `AuthScreen` PIN).
  - **Ubah PIN Keamanan 6 Digit** (modal verifikasi PIN lama & pasang PIN baru).
  - **Simpan Salinan Data Usaha** (ekspor cadangan lokal ke papan klip / bagikan lewat `expo-sharing`).
  - **Pulihkan Salinan Data Usaha** (modal tempel salinan cadangan untuk memulihkan seluruh data).
  - **Reset Data Awal** (dengan dialog konfirmasi aman).

---

## 5. Penyesuaian Model Data Lokal (`src/db/storage.js`) untuk v2.0
Seluruh entitas `AsyncStorage` yang sudah ada dipertahankan dan diperluas secara *backward-compatible*:
1. **Sesi Konsinyasi Multi-Kue (`@kantinbite_consignment`):** Setiap catatan sesi mendukung array `items: [{ productId, name, unitNetPrice, initialQty, returnQty, soldQty, subtotal }]` ditambah `totalSoldQty`, `totalDue`, `mode`, `status`, `dateISO`.
2. **Arus Kas Bertanggal (`@kantinbite_cashflow`):** Setiap entri menyimpan `dateISO` (ISO timestamp) dan `source` (`'pos' | 'consignment' | 'debt_payment' | 'market_shopping' | 'adjustment'`) agar filter periode **Hari Ini / 7 Hari / Bulan** dan porsi pemasukan **Kasir vs Kantin** di Laporan Laba terhitung 100% akurat dari data nyata.
3. **Log Cek Laci Sore (`@kantinbite_drawer_check`):** Menyimpan waktu pengecekan terakhir, saldo sistem, uang fisik dihitung, dan status (*Cocok* / *Selisih*).
