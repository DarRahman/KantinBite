# Workflow & Flowchart — KantinBite 2.0

Dokumen ini memetakan **alur kerja harian pengguna (Subuh → Sore)**, **peta navigasi 13 layar**, serta **diagram alur (*flowchart*) input–proses–penyimpanan** untuk setiap fitur utama **KantinBite 2.0**.

---

## 1. Siklus Harian Pedagang (*Daily Kitchen-to-Canteen Loop*)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                   SIKLUS OPERASIONAL HARIAN KANTINBITE                     │
└────────────────────────────────────────────────────────────────────────────┘

  [04:30 SUBUH]               [06:00 PAGI]                [09:00–14:00 SIANG]
  Belanja & Dapur             Antar Titipan               Jualan Eceran
 ┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
 │ 1. Belanja Subuh │───────▶│ 4. Titip Kantin  │───────▶│ 5. Kasir Lapak   │
 │    (Potong Kas)  │        │    Mode Pagi     │        │    (POS Cepat)   │
 │ 2. Gudang Stok   │        │    (Multi-Kue)   │        │    + Kembalian   │
 │ 3. Hitung HPP &  │        └────────┬─────────┘        └────────┬─────────┘
 │    Sim. Margin   │                 │                           │
 └──────────────────┘                 │                           ▼
                                      │                  ┌──────────────────┐
  [16:00–18:00 SORE]                  │                  │ 6. Nota Digital  │
  Rekonsiliasi & Tutup Buku           │                  │    Kirim via WA  │
 ┌──────────────────┐                 │                  └──────────────────┘
 │ 7. Titip Kantin  │◀────────────────┘
 │    Mode Sore     │────┬──▶ [Lunas Tunai] ──▶ Tambah Kas di Laci ──▶ Nota WA
 │    (Input Retur) │    └──▶ [Belum Bayar] ──▶ Masuk Buku Piutang ──▶ Tagih WA
 └────────┬─────────┘
          ▼
 ┌──────────────────┐        ┌──────────────────┐
 │ 8. Cek Laci Sore │───────▶│ 9. Laporan Laba  │
 │  (Cocok/Selisih) │        │ (Hari/7Hr/Bulan) │
 └──────────────────┘        └──────────────────┘
```

---

## 2. Peta Navigasi 5 Tab Bawah & 13 Layar

```
                          ┌───────────────────────┐
                          │   AuthScreen (PIN)    │
                          │   Kunci 6 Digit Toko  │
                          └───────────┬───────────┘
                                      │ PIN Benar
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                      BOTTOM DOCK NAV (5 TAB UTAMA)                         │
├─────────────┬──────────────┬──────────────┬──────────────┬─────────────────┤
│  1. BERANDA │  2. TITIP    │  3. KASIR    │  4. RESEP    │   5. TOKO       │
│  Dashboard  │ Consignment  │     Pos      │     Hpp      │   Settings      │
└──────┬──────┴──────┬───────┴──────┬───────┴──────┬───────┴────────┬────────┘
       │             │              │              │                │
       ├─▶ Stock     ├─▶ Partner    ├─▶ Receipt    ├─▶ RecipeEditor ├─▶ Finance
       │   (Gudang)  │   Directory  │   (Nota WA)  │   (+Margin)    │   Report
       ├─▶ Market    │   (+Podium)  │              │                │   (Hari/
       │   Shopping  ├─▶ DebtLedger │              │                │    7Hr/
       ├─▶ Global    │   (Piutang)  │              │                │    Bln)
       │   Search    └─▶ Receipt    │              │                └─▶ Auth
       │   (Kue &        (Nota WA)  │              │                    (Kunci)
       │    Mitra)                  │              │
       └─▶ Cek Laci                 │              │
           (Modal)                  │              │
```

### Sinkronisasi `activeTab` di Seluruh 13 Layar
| Tab Aktif | Layar yang Mengaktifkan Tab Ini |
|---|---|
| `Home` (Beranda) | `DashboardScreen`, `StockScreen`, `MarketShoppingScreen` |
| `Consignment` (Titip) | `ConsignmentScreen`, `PartnerDirectoryScreen`, `DebtLedgerScreen` |
| `Pos` (Kasir) | `PosScreen` |
| `Hpp` (Resep) | `HppScreen`, `RecipeEditorScreen` |
| `Settings` (Toko) | `SettingsScreen`, `FinanceReportScreen` |
| *(Tanpa Dock Bawah)* | `AuthScreen`, `ReceiptScreen` |

---

## 3. Flowchart Detail Fitur Utama

### A. Pencarian Global di Beranda (*Fitur Baru v2.0*)
```
[Pengguna ketik di kolom cari Beranda]
           │
           ▼
   Query kosong? ──Ya──▶ Tampilkan Beranda normal (Hero, Grid, Etalase, Kas)
           │
         Tidak
           ▼
   Filter paralel (case-insensitive):
   ├─▶ Katalog Kue/Resep (nama, kategori, bahan)
   └─▶ Daftar Mitra Kantin (nama gerai, pengurus, lokasi)
           │
           ▼
   Ada hasil? ──Tidak──▶ Tampilkan EmptyStateView ("Belum ditemukan")
           │
          Ya
           ▼
   Tampilkan hasil terkelompok:
   ├─▶ Seksi "Kue & Resep"  ──▶ Ketuk ──▶ Buka RecipeEditor / Kasir
   └─▶ Seksi "Mitra Kantin" ──▶ Ketuk ──▶ Buka Consignment (terpilih mitra tsb)
```

### B. Titip Jual Kantin Multi-Kue (*Fitur Baru v2.0*)
```
[Pilih Mode: 06:00 Antar Pagi / 15:30 Rekap Sore]
                      │
                      ▼
       [Pilih Mitra Kantin dari kartu gulir]
                      │
                      ▼
       [Daftar Kue Titipan untuk Mitra Ini]
       ├─▶ Tambah jenis kue dari katalog resep (+ Tambah Kue)
       ├─▶ Atur jumlah Titip Pagi (-5 / +5) tiap baris kue
       ├─▶ (Mode Sore) Atur Sisa Retur Sore (-1 / +1, maks = titip)
       └─▶ Hitung otomatis per baris:
           laku = titip - retur
           subtotal = laku × (hargaJual - potonganKantin)
                      │
                      ▼
       [Ringkasan Total: Total Kue Laku & Total Wajib Setor Bersih]
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
    [Mode Pagi]             [Mode Sore]
          │                       │
          ▼                       ├─▶ Pilih Status: [Lunas Tunai] atau [Catat Piutang]
   Simpan sesi aktif              │
   ke @kantinbite_consignment     ├─▶ Jika LUNAS:
   (Status: 'active')             │     • Tambah catatan masuk ke @kantinbite_cashflow
          │                       │     • Update saldo Kas di Laci
          ▼                       ├─▶ Jika PIUTANG:
   Toast konfirmasi               │     • Tambah tagihan ke @kantinbite_debts
   "Titipan Pagi Tersimpan"       │     • Tambah nominal piutang pada mitra kantin
                                  │
                                  ▼
                         Simpan sesi selesai
                         ──▶ Navigasi ke ReceiptScreen (Nota Multi-Kue + Kirim WA)
```

### C. Kasir Lapak POS & Pembayaran Cepat
```
[Cari / Filter Kategori] ──▶ [Ketuk + / - pada kartu jajanan]
                                        │
                                        ▼
                         Keranjang terisi (>0 item)?
                                        │ Ya
                                        ▼
               [Floating Dark Checkout Bar: "X Kue • Rp Y | Bayar →"]
                                        │ Ketuk Bayar
                                        ▼
               [Modal Pembayaran Cepat]
               ├─▶ Pilih nominal cepat: [Uang Pas] [5rb] [10rb] [20rb] [50rb]
               │   atau ketik uang diterima manual
               ├─▶ Hitung otomatis: kembalian = uangDiterima - total
               └─▶ Validasi: uangDiterima >= total?
                         │ Ya
                         ▼
               [Selesaikan & Buat Nota]
               ├─▶ Tambah pemasukan source='pos' ke @kantinbite_cashflow
               ├─▶ Kurangi stok display produk terjual
               ├─▶ Kosongkan keranjang
               └─▶ Navigasi ke ReceiptScreen (Struk Kasir + Kirim WA)
```

### D. Racik Resep & Simulator Margin 30% / 40% / 50% (*Fitur Baru v2.0*)
```
[Input Nama Kue, Kategori, Hasil Porsi Adonan, Potongan Kantin]
                      │
                      ▼
[Tambah / Edit / Hapus Bahan Adonan & Biaya]
                      │
                      ▼
[Hitung Otomatis Real-Time]
  totalModalAdonan = Σ biayaBahan
  modalPerKue (HPP) = Math.round(totalModalAdonan / porsi)
                      │
                      ▼
[Simulator Margin Cepat: Pil 30% | 40% | 50%]
  • Panggil calculateSuggestedPrices(modalPerKue, marginTerpilih)
  • Tampilkan pratinjau: Rekomendasi Harga Jual & Harga Setor Kantin
  • Ketuk "Terapkan Harga" ──▶ Isi kolom Harga Jual otomatis
                      │
                      ▼
[Hitung Perkiraan Untung Bersih = hargaJual - modalPerKue - potonganKantin]
                      │
                      ▼
[Pilih Gambar Kue (Galeri Katalog / Unggah Foto HP)] ──▶ [Simpan Resep]
```

### E. Laporan Laba dengan Filter Periode (*Fitur Baru v2.0*)
```
[Pilih Segmented Filter: Hari Ini | 7 Hari | Bulan]
                      │
                      ▼
[Filter entri @kantinbite_cashflow berdasarkan dateISO dalam rentang aktif]
                      │
                      ▼
[Agregasi Otomatis]
  ├─▶ KPI 1: Total Pemasukan
  ├─▶ KPI 2: Total Pengeluaran (Belanja Subuh)
  ├─▶ KPI 3: Perkiraan Untung Bersih (Pemasukan - Pengeluaran)
  ├─▶ KPI 4: Jumlah Transaksi
  ├─▶ Grafik Batang: Agregasi per jam/hari/minggu + sorot puncak dengan callout pill
  ├─▶ Grafik Donat: Porsi Kasir Lapak (source='pos') vs Titip Kantin (consignment/debt)
  └─▶ Daftar Riwayat Arus Kas sesuai periode terpilih
```

### F. Belanja Subuh, Stok, Piutang & Cadangan Data
- **Belanja Subuh → Kas:** Centang item belanja → ketuk *Selesai Belanja & Potong Kas* → tambahkan entri pengeluaran `source: 'market_shopping'` ke `@kantinbite_cashflow` → saldo Beranda berkurang otomatis.
- **Pelunasan Buku Piutang → Kas:** Ketuk *Tandai Lunas* pada tagihan mitra → status utang berubah `'paid'`, saldo `debt` mitra dikurangi, dan entri pemasukan `source: 'debt_payment'` masuk ke `@kantinbite_cashflow`.
- **Cadangan & Pulihkan Data:** Ekspor seluruh kunci `@kantinbite_*` sebagai teks cadangan (salin ke papan klip / bagikan file), dan pulihkan kembali dengan validasi struktur sebelum menimpa penyimpanan lokal.
