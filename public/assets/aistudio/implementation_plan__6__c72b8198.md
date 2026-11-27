# KantinBite — Polish Menyeluruh UI/UX, Konsistensi Container & Aset Kuliner di 13 Layar

Penyempurnaan visual dan ergonomi menyeluruh untuk seluruh **13 layar**, komponen antarmuka, aset ilustrasi, dan bahasa harian **KantinBite** (React Native / Expo Go) agar terasa seperti aplikasi kuliner komersial yang solid, hangat, bebas warna pudar (*zero faded AI slop*), bebas teks terpotong, dan 100% konsisten dari Beranda hingga Pengaturan.

### User Review & Critical Decisions

> [!IMPORTANT]
> Seluruh keputusan desain di bawah ini telah dikonfirmasi dan akan diterapkan serentak di seluruh aplikasi:

- **Confirmed Decision 1 — Badge Status Solid Kontras Tinggi Teks Putih**:
  - Mengganti seluruh badge pastel pucat (`#ECFDF5`, `#FEF2F2`, `#EFF6FF`) seperti *"Lancar"*, *"Piutang Rp 35.000"*, *"Menipis"*, dan *"Terlambat"* menjadi **badge warna solid kontras tinggi dengan teks putih** (`#059669` Crisp Emerald untuk status aman/lunas, `#DC2626` Bata Tegas untuk piutang/kritis, `#EA580C` Terakota untuk aktif/proses, `#B45309` Madu Tua untuk info).
- **Confirmed Decision 2 — Navigasi Bawah Dock Penuh Menempel Bawah Berlatar Putih Solid**:
  - Mengubah `ModernBottomNav` dari bar melayang bercelahan menjadi **dock penuh menempel dasar layar berlatar putih solid (`#FFFFFF`)** dengan garis tepi atas hangat (`#FDE68A`), tombol **KASIR** oranye menonjol di tengah, serta *safe area inset* bawah otomatis sehingga **tidak ada konten yang mengintip di balik bar navigasi**.
  - Memperbaiki bug sinkronisasi `activeTab` di seluruh layar sehingga indikator tab aktif (*Beranda, Titip Kantin, KASIR, Resep HPP, Akun Toko*) selalu menyala akurat.
- **Confirmed Decision 3 — Penyeragaman Total 13 Layar, Aset Visual & Bahasa Sehari-Hari**:
  - Membasmi seluruh sisa warna abu-abu/biru/pink dingin (`#F8FAFC`, `#F1F5F9`, `#E2E8F0`, `#CBD5E1`, `#E0F2FE`, `#FEF2F2`, `#ECFDF5`) dan kotak bersarang berlapis (*nested boxes*) di semua layar, menyelaraskan ilustrasi karakter & podium ke palet kuliner hangat, serta membersihkan seluruh istilah kantor/teknis (`PIC`, `JSON`, `Proyeksi`, `Rekapitulasi`).

---

### 1. Overview & Core Concept

- **What It Does**: Menyatukan bahasa visual seluruh 13 layar operasional **KantinBite**—mulai dari Beranda, Titip Kantin, Kasir Lapak, Hitung HPP, Racik Resep (Galeri 26+ Jajanan + Upload Foto), Gudang Stok, Belanja Subuh, Mitra Kantin, Buku Piutang, Laporan Laba, Nota Digital WhatsApp, Akun Toko, hingga Layar PIN—agar tiap halaman terasa dirancang dari satu sistem desain kuliner hangat yang padu.
- **Target Audience / Persona**: Pembuat jajanan pasar rumahan dan pedagang konsinyasi kantin yang membutuhkan tampilan tajam, mudah dibaca sekilas di bawah cahaya dapur/pasar, dengan tombol ramah jempol.
- **Key Value**: Menghilangkan inkonsistensi antar-halaman, menghilangkan tampilan pudar/kaku, mencegah teks terpotong di layar HP Android, serta memastikan setiap interaksi dan tab navigasi terasa langsung, jelas, dan memuaskan.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  - **Beranda → Cek Laci & Pintasan**: Header dapur hangat bersih tanpa tombol menimpa jendela, kartu kas utama menampilkan saldo + 2 kartu 50-50 (*Masuk Hari Ini* & *Belanja Subuh*) + baris *"Cek Laci Sore: Rp 850.000 • Cocok"* tanpa terpotong, disambung grafik mingguan dan kartu *Porsi Sumber Pemasukan* yang kini ikut berseragam krem-madu tanpa titik bulat status.
  - **Titip Kantin (Pagi & Sore)**: Kartu mitra kantin cukup lebar sehingga nama kantin tampil utuh (*Kantin Fakultas Teknik*, *Kantin Gedung Utama*) dengan badge solid (*Lancar* hijau solid / *Piutang* merah bata solid) dan label `"Pengurus: Pak Joko"`. Kontrol **Titip Pagi** & **Sisa Retur Sore** ditata sejajar dalam panel krem hangat seragam tanpa kotak bersarang abu-abu/pink pudar.
  - **Kasir, Resep HPP, Stok, Belanja, Mitra, Piutang, Laporan, Nota & Pengaturan**: Seluruh layar memakai standar container, warna status bar (`#FFF7ED`), jarak bawah lega di atas dock navigasi solid, serta bahasa pasar sehari-hari.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Hangat, taktil, penuh ilustrasi kuliner (*Warm Indonesian Bakery & Canteen Craft*) dengan kontras tegas dan aksen kedalaman tekan bawah (*tactile bottom ledge*).
  - *Color Palette & Mood*:
    - Permukaan Latar Layar: `#FFFFFF` & `#FFFDF9`
    - Kartu Utama (Hero / Aktif): Latar `#FFFBEB`, tepi `#FDE68A`, aksen bawah `#F59E0B`
    - Kartu Daftar / Sekunder: Latar `#FFFDF9` / `#FFF7ED`, tepi `#FED7AA`, aksen bawah `#FDBA74`
    - Aksen Utama & Aksi: Roasted Terracotta `#EA580C` (tekan `#9A3412`), Honey Gold `#F59E0B`, Crisp Emerald `#059669`, Bata Peringatan `#DC2626`
    - Tipografi & Garis Ilustrasi: Deep Espresso `#431407` (utama), Roasted Brown `#78350F` (sekunder), Warm Cinnamon `#9A3412` (aksen label) — **nol abu-abu/slate dingin (`#E2E8F0`, `#64748B`, `#0F172A`)**.
  - *Typography & Hierarchy*: Judul tebal berkarakter (`fontWeight: 900`) untuk angka Rupiah dan judul bagian, label ringkas tidak terpotong (`adjustsFontSizeToFit` pada nominal, layout 2 baris rapi untuk nama kantin/menu panjang), angka Rupiah bulat murni.
  - *Component Styling & Layout*:
    - **Zero Nested Boxes**: Menggunakan garis pemisah tipis krem (`#FEF3C7`) atau blok latar lembut tunggal dibanding menumpuk 3 lapis kotak berbingkai.
    - **Solid Status Badges**: Pill tajam berwarna solid + teks putih tebal (`#FFFFFF`) tanpa pastel pucat.
    - **ScenicBanner Anti-Overlap**: Menggeser dekorasi jendela dapur & rak stoples ke posisi seimbang agar tidak tertimpa tombol kanan atas (`Profil Toko ›`, `+ Mitra Baru`, `+ Resep Baru`, dll.) dan membersihkan sisa prop `badgeText` yang tidak terpakai.
    - **Aset Visual Seragam**: Menyelaraskan warna latar & outline `PartnerAvatar` dan `CanteenPodiumScene` ke palet krem-madu-terakota-espresso, memperbaiki `AuthScreen` agar 100% solid tanpa `opacity` pudar, serta menambahkan tampilan kosong (*empty state*) ramah dengan Chef Bitey saat pencarian tidak ditemukan.
- **Interactive Feedback & Motion**:
  - Semua tombol dan kartu memakai `AnimatedPressable` (*spring scale bounce*) yang aman di Yoga Flexbox Android, progress bar beranimasi pada trek krem hangat (`#FFEDD5` / `#FEF3C7`), dan tab navigasi bawah langsung menyorot halaman aktif dengan latar hangat `#FFF7ED`.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Dock Navigasi Bawah Penuh Solid vs Floating Pill**:
  - *Chosen Approach*: Dock penuh menempel bawah berlatar `#FFFFFF` solid, border atas `#FDE68A` `1.8px`, dan tombol tengah **KASIR** menonjol ke atas (`marginTop: -22`).
  - *Why*: Menghilangkan sepenuhnya masalah teks/angka yang mengintip di celah bawah pada layar Android ber-tombol navigasi 3-tombol, sekaligus memberi rasa kokoh layaknya aplikasi kasir komersial.
  - *Alternatives Considered*: Floating bar dengan alas krem — tetap menyisakan sudut yang rawan terpotong konten saat scroll.
- **Decision 2 — Penyatuan Sistem Container & Penghapusan Kotak Bersarang**:
  - *Chosen Approach*: Membakukan 2 tingkat kartu (Hero Krem Mentega `#FFFBEB` dan Item Putih Hangat `#FFFDF9` bertopi border `#FED7AA`) serta mengganti kotak bersarang di *Titip Kantin* menjadi 2 kolom stepper bersih berbatas garis hangat.
  - *Why*: Membuat mata pengguna langsung fokus pada angka titip, retur, dan wajib setor tanpa gangguan visual dari warna abu-abu atau pink pudar.
- **Decision 3 — Bahasa Pasar & Dapur Alami di Seluruh UI**:
  - *Chosen Approach*: Mengganti `"PIC"` → `"Pengurus"`, `"JSON"` → `"Salinan Data Usaha"`, `"Pusat Rekapitulasi"` → `"Catatan & Mitra Kantin"`, `"Proyeksi Laba Bersih"` → `"Perkiraan Untung Bersih"`, serta memendekkan teks yang terpotong di layar sempit.
  - *Why*: Menjadikan aplikasi benar-benar terasa dibuat untuk pedagang jajanan & ibu-ibu dapur, bebas istilah kantor/developer.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

```
┌────────────────────────────────────────────────────────────────────────────┐
│                   SISTEM DESAIN TERPADU KANTINBITE (EXPO)                  │
│  Token Warna Hangat (Warm Cream • Honey Gold • Terracotta • Deep Espresso) │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │
      ┌───────────────────────────────┼───────────────────────────────┐
      ▼                               ▼                               ▼
┌─────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────┐
│  Header & Aset SVG  │  │  Komponen UI & Grafik   │  │  Dock Navigasi Solid │
│ • ScenicBanner:     │  │ • PlayfulComponents:    │  │ • ModernBottomNav:   │
│   Jendela & rak     │  │   Bento, Pill, Button   │  │   Full-width solid   │
│   bebas overlap CTA │  │   berbasis krem-madu    │  │   white + SafeArea   │
│ • Mascot:           │  │ • DonutIncomeRatio &    │  │ • Perbaikan activeTab│
│   PartnerAvatar &   │  │   WeeklyBarChart seragam│  │   akurat di 13 layar │
│   Podium hangat     │  │ • EmptyState Chef Bitey │  │                      │
└─────────────────────┘  └─────────────────────────┘  └──────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│            PENYERAGAMAN 13 LAYAR OPERASIONAL (ZERO COLD GRAY)              │
│ • Utama   : Beranda, Titip Kantin, Kasir Lapak, Hitung HPP, Akun Toko      │
│ • Dapur   : Racik Resep (Galeri 26+ Kue + Upload), Gudang Stok, Belanja    │
│ • Mitra   : Direktori Mitra, Buku Piutang, Laporan Laba, Nota WA, PIN      │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**: Seluruh logika penyimpanan lokal `AsyncStorage` (`initStorage`, kas harian, katalog resep & foto kustom, stok, belanja subuh, konsinyasi, piutang, dan cadangan/pulihkan data) dipertahankan 100% utuh dan kompatibel dengan Expo Go.
- **Interactive Component & State Mapping**:
  - Pemetaan `activeTab` diselaraskan penuh: `Dashboard`/`Stock`/`MarketShopping` → `'Home'`, `Consignment`/`PartnerDirectory`/`DebtLedger` → `'Consignment'`, `Pos` → `'Pos'`, `Hpp`/`RecipeEditor` → `'Hpp'`, `Settings`/`FinanceReport` → `'Settings'`.
  - Seluruh stepper, filter pill, modal tambah mitra/edit profil/pulihkan data, dan tombol bagikan WhatsApp menggunakan komponen solid tanpa warna pudar dan dengan ruang scroll bawah yang konsisten (`116dp`–`128dp`, serta `250dp` untuk Kasir POS dengan dock keranjang).
