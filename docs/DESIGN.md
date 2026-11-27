# Sistem Desain — KantinBite 2.0 (*Clean Commercial POS & Modern Sales Dashboard*)

Sistem desain ini terinspirasi langsung dari dua kompas visual utama di `docs/references/`:
1. **`ref_01_onigakari_pos.png` (*Sogee POS*)** — Layar sambutan editorial putih murni, daftar produk vertikal lega berpemisah garis putus/halus, dan tombol kapsul Charcoal hitam pekat.
2. **`ref_02_sales_tracking.png` (*Sales Management*)** — Kanvas off-white terang (`#F5F5F7`), kartu putih murni tanpa border berat, kartu metrik tonal lembut, grafik batang membulat *soft coral* + *highlight periwinkle* dengan kartu *callout*, dan **Floating Pill Dock** melayang khusus ikon.

---

## 1. Palet Warna & Permukaan

### Permukaan & Kanvas
| Token | Hex | Peran |
|---|---|---|
| `bgPure` | `#FFFFFF` | Latar penuh `WelcomeScreen`, `AuthScreen`, dan seluruh kartu utama |
| `bgCanvas` | `#F5F5F7` | Latar bersih `DashboardScreen` dan layar operasional |
| `bgSurfaceSubtle` | `#F1F1F4` | Kolom pencarian tanpa border, track chip non-aktif, bingkai thumbnail |
| `borderSubtle` | `#EAEAEF` | Garis pemisah super halus (hairline / dashed) |

### Tinta & Aksi Primer
| Token | Hex | Peran |
|---|---|---|
| `inkPrimary` | `#121212` | Tipografi utama, tombol CTA kapsul hitam pekat, ikon aktif |
| `inkSecondary` | `#5F6368` | Subjudul, metadata, label sekunder |
| `inkMuted` | `#8E929B` | Placeholder pencarian, label sumbu grafik, waktu |
| `accentPandan` | `#115E48` | Aksen segar dapur/kuliner yang terukur |
| `accentEmerald` | `#15803D` | Nominal pemasukan, status Lunas, chip pertumbuhan positif |
| `accentDanger` | `#DC2626` | Pengeluaran, piutang tertunda, stok menipis |
| `accentAmber` | `#B45309` | Peringatan ringan & status menunggu |

### Kartu Metrik Tonal Hidup & Grafik (*Sales Management*)
| Token | Hex | Peran |
|---|---|---|
| `tileSage` | `#ECF5EC` | Kartu metrik **Masuk Hari Ini** |
| `tileRose` | `#FBECEB` | Kartu metrik **Belanja Subuh** |
| `tileSand` | `#F7F1E8` | Kartu metrik **Kue Laku Hari Ini** |
| `tileLilac` | `#EFEDF8` | Kartu metrik **Piutang Kantin** |
| `chartCoral` | `#F29C96` | Batang grafik tren harian standar |
| `chartActive` | `#B9B6F8` | Batang grafik hari aktif / puncak terpilih |
| `pillDockBg` | `#ECECE9` | Wadah kapsul melayang *Floating Pill Dock* |

---

## 2. Tipografi Terkunci (*Plus Jakarta Sans*)

Seluruh teks di aplikasi **dikunci** memakai `@expo-google-fonts/plus-jakarta-sans` yang dimuat melalui `useFonts` di `App.js`:

| Token | Font Family | Ukuran | Line Height | Pemakaian |
|---|---|---|---|---|
| `FONT.regular` | `PlusJakartaSans_400Regular` | 13–15px | 20–22px | Paragraf tenang, subteks, keterangan |
| `FONT.medium` | `PlusJakartaSans_500Medium` | 12–14px | 18–20px | Label kolom, chip, input teks |
| `FONT.semiBold` | `PlusJakartaSans_600SemiBold` | 14–16px | 20–22px | Nama kue, nama kantin, tombol sekunder |
| `FONT.bold` | `PlusJakartaSans_700Bold` | 16–24px | 22–30px | Judul seksi, tombol primer, nominal KPI |
| `FONT.extraBold` | `PlusJakartaSans_800ExtraBold` | 28–34px | 34–40px | Headline editorial `WelcomeScreen`, saldo utama |

**Aturan Wajib:**
- Ukuran minimum seluruh teks adalah **`12px`**.
- Semua angka Rupiah, qty, dan persentase memakai `fontVariant: ['tabular-nums']`.
- Jangan mencampur `fontWeight` dengan nama font `PlusJakartaSans_*` di Android agar tidak jatuh ke font sistem HP.

---

## 3. Komponen Baku Utama

1. **`WelcomeScreen` (Onboarding Perdana — *Sogee POS Screen 1*):**
   - Latar `#FFFFFF` murni.
   - Judul editorial besar rata kiri (*"Kelola Kue & Setoran Kantin Jadi Rapi"*) + subjudul abu-abu tenang.
   - Ilustrasi `welcomeEditorial` berukuran lega yang menyatu tanpa bingkai kotak ke `#FFFFFF`.
   - Satu tombol kapsul `#121212` penuh di bawah: `Mulai Sekarang` + ikon panah kanan.
2. **`AuthScreen` (Kunci PIN Modern Tanpa Kotak Border):**
   - Latar `#FFFFFF` murni dengan tombol kembali lembut ke Layar Sambutan.
   - 6 indikator lingkaran halus (terisi `#121212` saat diketik, bergetar/merah halus saat salah).
   - Keypad angka besar `28px` (*Plus Jakarta Sans*) **tanpa 12 border kotak kaku**, dengan efek lingkaran sentuh lembut `#F3F3F5`.
3. **`HeroBalanceCard` (Kartu Saldo Putih Bersih di Atas Beranda):**
   - Kartu putih murni `#FFFFFF` ber-radius `24px`, bayangan sangat halus, menampilkan label `Uang Kas di Laci`, tombol mata (sembunyikan/tampilkan), nominal `32px` `#121212` `tabular-nums`, dan pil aksi `Cek Laci Sore` + status kecocokan uang fisik.
4. **Grid Metrik 2×2 Tonal Hidup + Grafik *Sales Management*:**
   - 4 kartu tonal lembut (`#ECF5EC`, `#FBECEB`, `#F7F1E8`, `#EFEDF8`) tanpa border kasar untuk *Masuk Hari Ini*, *Belanja Subuh*, *Kue Laku*, dan *Piutang Kantin*.
   - Grafik batang membulat *Soft Coral* (`#F29C96`) + batang aktif *Periwinkle* (`#B9B6F8`) dengan kartu *callout* melayang interaktif (bisa diketuk tiap hari!).
5. **Daftar Etalase Jajanan Vertikal (*Sogee POS*):**
   - Kartu putih berisi baris-baris produk vertikal yang bersih berpemisah garis halus putus-putus, thumbnail jajanan besar (`56×56`) yang penuh & menggugah selera, nama kue + kategori, harga jual tegas, dan untung bersih dalam teks tenang tanpa badge pastel pudar.
6. **`BottomDockNav` (*Floating Pill Dock* Melayang — Khusus Ikon):**
   - Melayang di tengah bawah layar (`bottom: insets.bottom + 14`), bentuk kapsul penuh (`height: 64`, `borderRadius: 32`), wadah `#ECECE9` dengan bayangan halus.
   - 5 tombol ikon bersih tanpa teks label: **Beranda**, **Titip Kantin**, **Kasir**, **Resep & HPP**, **Toko**.
   - Tab aktif memakai lingkaran penuh `#FFFFFF` (`48×48`) dengan ikon `#121212` tegas dan elevasi halus.
