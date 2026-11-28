# Workflow & Flowchart — KantinBite 2.0

Dokumen ini memetakan **alur masuk multi-toko**, **alur kerja harian pengguna (Subuh → Sore)**, **peta navigasi 15 layar**, serta **diagram alur (*flowchart*) input–proses–penyimpanan** untuk setiap fitur utama **KantinBite 2.0**.

---

## 1. Alur Buka Aplikasi & Sesi Multi-Toko (*Startup & Session Recall*)

```
                   [Pengguna Buka Aplikasi KantinBite 2.0]
                                     │
                                     ▼
                    Muat font Plus Jakarta Sans + cek
                    getBootSession() (@kantinbite_active_shop_id)
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
      [Belum Ada Toko Aktif]                   [Sudah Ada Toko Aktif]
                 │                                       │
                 ▼                            Cek profile.pinEnabled
         ┌──────────────┐                        ┌───────┴───────┐
         │ WelcomeScreen│                        ▼               ▼
         └──────┬───────┘                 [PIN Aktif]     [PIN Nonaktif]
       ┌────────┼────────┐                       │               │
       ▼        ▼        ▼                       ▼               ▼
  [Buat Toko] [Demo]  [Toko Tersimpan]      ┌────────┐     ┌───────────┐
       │        │        │                  │AuthScr.│────▶│ Dashboard │
       ▼        │        ▼                  └────────┘     └───────────┘
  ┌──────────┐  │   [Pilih Toko]                 ▲
  │ShopSetup │  │        │                       │
  │(Rp0/PIN) │  │        └─── PIN aktif? ────────┘
  └────┬─────┘  │                 │ Tidak
       │        │                 ▼
       └────────┴───────────▶ [DashboardScreen]
```

---

## 2. Siklus Harian Pedagang (*Daily Kitchen-to-Canteen Loop*)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                   SIKLUS OPERASIONAL HARIAN KANTINBITE                     │
└────────────────────────────────────────────────────────────────────────────┘

  [04:30 SUBUH]               [06:00 PAGI]                [09:00–14:00 SIANG]
  Belanja & Dapur             Antar Titipan               Jualan Eceran
 ┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
 │ 1. Belanja Subuh │───────▶│ 4. Titip Kantin  │───────▶│ 5. Kasir Lapak   │
 │ (Potong Kas +    │        │    Mode Pagi     │        │    (POS Cepat)   │
 │  Auto-Isi Stok)  │        │    (Multi-Kue)   │        │    + Kembalian   │
 │ 2. Gudang Stok   │        └────────┬─────────┘        └────────┬─────────┘
 │ 3. Hitung HPP &  │                 │                           │
 │    Sim. Margin   │                 │                           ▼
 └──────────────────┘                 │                  ┌──────────────────┐
                                      │                  │ 6. Nota Digital  │
  [16:00–18:00 SORE]                  │                  │ (Simpan & WA)    │
  Rekonsiliasi & Tutup Buku           │                  └──────────────────┘
 ┌──────────────────┐                 │
 │ 7. Titip Kantin  │◀────────────────┘
 │    Mode Sore     │────┬──▶ [Lunas Tunai] ──▶ Tambah Kas di Laci ──▶ Nota WA
 │    (Input Retur) │    └──▶ [Belum Bayar] ──▶ Masuk Buku Piutang ──▶ Tagih WA
 └────────┬─────────┘
          ▼
 ┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
 │ 8. Cek Laci Sore │───────▶│ 9. Catat/Koreksi │───────▶│ 10. Laporan Laba │
 │  (Cocok/Selisih) │        │ & Buka Ulang Nota│        │ (+Kalender Hari) │
 └──────────────────┘        └──────────────────┘        └──────────────────┘
```

---

## 3. Peta Navigasi 5 Tab Bawah & 15 Layar

```
               ┌─────────────────┐      ┌─────────────────────┐
               │  WelcomeScreen  │─────▶│   ShopSetupScreen   │
               └────────┬────────┘      │  (Daftar Toko Baru) │
                        │               └──────────┬──────────┘
                        ▼                          │
                 ┌─────────────┐                   │
                 │ AuthScreen  │ (jika PIN aktif)  │
                 └──────┬──────┘                   │
                        └────────────┬─────────────┘
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                FLOATING PILL DOCK FROSTED GLASS (5 TAB UTAMA)              │
├─────────────┬──────────────┬──────────────┬──────────────┬─────────────────┤
│  1. BERANDA │  2. TITIP    │  3. KASIR    │  4. RESEP    │   5. TOKO       │
│  Dashboard  │ Consignment  │     Pos      │     Hpp      │   Settings      │
└──────┬──────┴──────┬───────┴──────┬───────┴──────┬───────┴────────┬────────┘
       │             │              │              │                │
       ├─▶ Stock     ├─▶ Partner    ├─▶ Receipt    ├─▶ RecipeEditor ├─▶ Finance
       ├─▶ Market    │   Directory  │   (Nota WA)  │   (+Margin)    │   Report
       ├─▶ Catat Kas ├─▶ DebtLedger │              │                │   (+Kalender)
       ├─▶ Detail Tx └─▶ Receipt    │              │                └─▶ Auth /
       └─▶ Cek Laci      (Nota WA)  │              │                    Ganti Toko
```

### Sinkronisasi `activeTab` di Seluruh 15 Layar
| Tab Aktif | Layar yang Mengaktifkan Tab Ini |
|---|---|
| `Home` (Beranda) | `DashboardScreen` |
| `Consignment` (Titip) | `ConsignmentScreen` |
| `Pos` (Kasir) | `PosScreen` |
| `Hpp` (Resep) | `HppScreen` |
| `Settings` (Toko) | `SettingsScreen` |
| *(Layar Penuh Tanpa Dock)* | `WelcomeScreen`, `ShopSetupScreen`, `AuthScreen`, `RecipeEditorScreen`, `ReceiptScreen`, `StockScreen`, `MarketShoppingScreen`, `PartnerDirectoryScreen`, `DebtLedgerScreen`, `FinanceReportScreen` |

---

## 4. Flowchart Detail Fitur Utama

### A. Pencarian Global di Beranda
```
[Pengguna ketik di kolom cari Beranda]
           │
           ▼
   Query kosong? ──Ya──▶ Tampilkan Beranda normal (Saldo, Grid 4x2, KPI, Grafik, Etalase, Kas)
           │
         Tidak
           ▼
   Filter paralel (case-insensitive):
   ├─▶ Katalog Kue/Resep (nama, kategori)
   └─▶ Daftar Mitra Kantin (nama gerai, pengurus)
           │
           ▼
   Ada hasil? ──Tidak──▶ Tampilkan EmptyStateView ("Belum ditemukan")
           │
          Ya
           ▼
   ├─▶ Seksi "Kue & Resep"  ──▶ Ketuk ──▶ Buka RecipeEditor
   └─▶ Seksi "Mitra Kantin" ──▶ Ketuk ──▶ Buka Consignment (terpilih mitra tsb)
```

### B. Titip Jual Kantin Multi-Kue
```
[Belum ada mitra?] ──Ya──▶ Tampilkan EmptyStateView ("Tambah Mitra Pertama" → PartnerDirectory)
        │ Tidak
        ▼
[Pilih Mode: Antar Pagi / Rekap Sore] → [Pilih Chip Mitra Kantin]
        │
        ▼
[Daftar Kue Titipan Multi-Kue] (-1 / +1 / ketik manual)
  • Mode Pagi: hanya hitung Total Titip & Perkiraan Nilai Titipan (tanpa retur lama)
  • Mode Sore: input Sisa Retur Sore → laku = titip - retur → subtotal = laku × hargaBersih
        │
   ┌────┴──────────────────────┐
   ▼                           ▼
[Mode Pagi]               [Mode Sore]
Simpan sesi aktif         ├─▶ Lunas Tunai  ──▶ addIncomeTransaction() + Nota WA
                          └─▶ Catat Piutang ──▶ addDebtRecord() + updateCanteenDebt() + Nota WA
```

### C. Kasir Lapak POS & Pembayaran Cepat
```
[Toko baru 0 produk?] ──Ya──▶ EmptyStateView ("Tambah Kue Pertama" → RecipeEditor)
        │ Tidak
        ▼
[Cari / Filter Kategori] ──▶ [Ketuk + / - pada kartu jajanan]
        │ Keranjang > 0
        ▼
[Floating Dark Checkout Bar] ──▶ [Modal Pembayaran Cepat: Uang Pas / pecahan / manual]
        │ uangDiterima >= total
        ▼
[Selesaikan & Buat Nota]
├─▶ addPosTransaction() (tambah kas + kurangi stok)
└─▶ Navigasi ke ReceiptScreen (Struk Kasir + Kirim WA)
```

### D. Catat Kas Manual (`+ Uang Masuk` / `- Uang Keluar`) *(Baru di Tahap 5A-1)*
```
[Ketuk "+ Catat Kas" di Beranda atau "+ Kas" di Laporan Laba]
                           │
                           ▼
             [Buka CashEntryModal (Slide-up 60fps)]
             ├─▶ Pilih Jenis: [Uang Masuk (#15803D)] atau [Uang Keluar (#DC2626)]
             ├─▶ Pilih Chip Kategori Cepat:
             │     • Keluar: Gas & Minyak, Listrik & Air, Sewa Lapak, Tarik Pribadi, Lainnya
             │     • Masuk : Modal Tambahan, Pesanan Khusus, Lainnya
             ├─▶ Masukkan Nominal Rupiah (number-pad) & Catatan Singkat
             └─▶ Ketuk [Simpan Catatan Kas]
                           │
                           ▼
             addManualCashTransaction() pada toko aktif:
             ├─▶ Tambah entri ke activities toko aktif (dateISO sekarang)
             ├─▶ Update walletBalance (+/- nominal)
             ├─▶ Hitung ulang totalIncomeToday, totalExpenseToday & weeklyTrend (7 hari nyata)
             └─▶ Refresh Beranda / Laporan Laba secara real-time
```

### E. Hapus / Koreksi Transaksi *(Baru di Tahap 5A-1)*
```
[Ketuk baris transaksi di Catatan Kas Beranda atau Riwayat Laporan Laba]
                           │
                           ▼
         [Buka TransactionDetailModal (Rincian Transaksi)]
         • Menampilkan judul, catatan, kategori, tanggal/jam, & nominal hijau/merah
                           │
                           ▼
             [Ketuk "Hapus Transaksi" → Alert Konfirmasi]
                           │ Konfirmasi Hapus
                           ▼
            deleteCashflowActivity(activityId) pada toko aktif:
            ├─▶ Hapus entri dari activities toko aktif
            ├─▶ Kembalikan dampak saldo walletBalance (hapus masuk → kurangi; hapus keluar → tambah)
            ├─▶ Hitung ulang totalIncomeToday, totalExpenseToday & weeklyTrend (7 hari nyata)
            └─▶ Refresh Beranda / Laporan Laba secara real-time
```

### F. Racik Resep, Simulator Margin & Laporan Kalender
- **Racik Resep & Simulator Margin:** Input bahan → hitung HPP real-time → pilih `30% | 40% | 50%` atau ketik persen bebas → 1 ketuk *Terapkan Harga* → simpan ke katalog produk toko aktif.
- **Laporan Laba & Kalender Harian:** Filter `Hari Ini | 7 Hari | Bulan | Kalender` menyaring `activities` nyata toko aktif, merender KPI 2×2, grafik batang dinamis, grafik donat, serta kalender bulanan interaktif.
- **Belanja Subuh, Piutang & Cadangan Data:** Seluruh operasi berjalan terisolasi pada `activeShopId` yang sedang dibuka.
