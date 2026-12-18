# Sistem Desain — KantinBite 2.0 (*Clean Commercial POS & Modern Sales Dashboard*)

Sistem desain ini memadukan ketajaman editorial **`ref_01_onigakari_pos.png` (*Sogee POS*)**, keseimbangan warna 60-30-10 **`ref_05_finora_fintech.png` (*Finora*)**, dan kemudahan pindai ikon fitur **`ref_04_gofood_merchant.png` (*GoFood Merchant*)** yang 100% diselaraskan untuk **KantinBite 2.0**.

---

## 1. Palet Warna 60-30-10 & Semantik Finansial

### Permukaan & Kanvas (~90% Layar)
| Token | Hex | Peran |
|---|---|---|
| `bgPure` | `#FFFFFF` | Kanvas utama layar (`Welcome`, `Dashboard`, `Pos`, `Consignment`, `Hpp`, `FinanceReport`, `Settings`) agar daftar mengalir lega tanpa kesan "kartu bertumpuk" |
| `bgCanvas` | `#F7F7F9` | Permukaan halus untuk input pencarian, kartu sekunder, dan track tab |
| `bgSurfaceSubtle` | `#F1F2F4` | Tombol bulat ringan, tag netral |
| `borderSubtle` | `#EBECEF` | Garis pemisah tipis (*hairline divider*) antar baris daftar & kartu ringan |

### Kontras Charcoal Utama, Merek Deep Pandan (<= 10%) & Semantik Arus Kas
| Token | Hex | Peran |
|---|---|---|
| `charcoal` | `#121212` | **Kontras aksi utama**: tombol CTA primer, bar checkout Kasir, pil filter & tab aktif, tanggal terpilih kalender, dan stepper utama ala *Onigakari POS* |
| `accentPandan` | `#115E48` | **Identitas merek hemat (<= 10%)**: monogram/avatar toko, indikator aktif `BottomDockNav`, saklar aktif, lencana `QRIS`, dan 1 aksen kecil pada kartu saldo |
| `accentPandanSoft` | `#E8F3EF` | Latar lembut aksen pandan (badge QRIS, sorotan status ringan) |
| `inkPrimary` | `#121212` | Tipografi utama, ilustrasi editorial tinta hitam |
| `inkSecondary` | `#5F6368` | Subjudul, metadata, label sekunder |
| `inkMuted` | `#8E929B` | Placeholder pencarian, sumbu grafik, jam transaksi |
| `accentEmerald` | `#15803D` | **WAJIB** untuk seluruh angka pemasukan positif (`+Rp ...`), untung, dan status Lunas |
| `accentDanger` | `#DC2626` | **WAJIB** untuk seluruh angka pengeluaran negatif (`-Rp ...`), piutang tertunda, dan stok menipis |

### Kartu Metrik Tonal Hidup (50:50 Sejajar) & Grafik
| Token | Hex | Peran |
|---|---|---|
| `badgeMint` | `#86EFAC` | **Pil lencana solid positif** (`90%`, `+20%`, `Aktif`, `Kasir`, `LUNAS`) dengan tinta Charcoal `#121212` |
| `badgeCoral` | `#F29C96` | **Pil lencana solid negatif/peringatan** (`-5%`, `Belum Lunas`, `Menipis`) dengan tinta Charcoal `#121212` |
| `badgeNeutral` | `#EFEFF3` | **Pil lencana solid netral/channel** (`Titip`, `Toko Contoh`, `QRIS`) dengan tinta Charcoal `#121212` |
| `tileSage` | `#ECF5EC` | Kartu metrik **Masuk Hari Ini** / **Pemasukan** |
| `tileRose` | `#FBECEB` | Kartu metrik **Belanja Subuh** / **Pengeluaran** |
| `tileSand` | `#F7F1E8` | Kartu metrik **Kue Laku** / **Untung Bersih** |
| `tileLilac` | `#EFEDF8` | Kartu metrik **Piutang Kantin** / **Transaksi** |
| `chartBar` | `#F29C96` | Batang grafik harian (**Soft Coral** ala *Sales Management*) |
| `chartActive` | `#B9B6F8` | Batang grafik hari aktif terpilih (**Periwinkle** dengan titik puncak Charcoal `#121212`) |
| `heat0`–`heat4` | `#F4F4F7`→`#9590F4` | Skala intensitas 5 tingkat **Peta Ramai Jualan** 28 hari (4×7 kotak membulat Periwinkle) |

---

## 2. Tipografi Terkunci (*Plus Jakarta Sans*) & Anti-Terpotong

Seluruh teks dikunci menggunakan `@expo-google-fonts/plus-jakarta-sans` yang dimuat di `App.js`:
- `FONT.regular`, `FONT.medium`, `FONT.semiBold`, `FONT.bold`, `FONT.extraBold`.
- **Aturan Wajib Android:** Jangan pernah menambahkan `fontWeight` bersama `PlusJakartaSans_*`.
- Ukuran minimum seluruh teks **`12px`**, semua nominal memakai `tabular-nums`.
- **Anti-Terpotong (`...`):** Nominal besar pada kartu KPI 2 kolom (`HomeKpiGrid`, `FinanceKpiGrid`) memakai `formatRupiahCompact` (`Rp 12,5 jt`, `Rp 1,11 M`) + `adjustsFontSizeToFit` dengan nominal penuh tampil saat kartu diketuk. Daftar transaksi (`RecentCashflowSection`, `FinanceTransactionList`) dikelompokkan berdasarkan header tanggal (*Hari Ini*, *Kemarin*, *27 Nov*) dengan judul terbaca utuh.

---

## 3. Rasa Native Mobile: Haptics, Motion & Navigasi (60fps)

Seluruh animasi memakai `Animated` bawaan React Native (`useNativeDriver: true`) dan `PanResponder` agar 100% stabil di Android dan Expo Web:
1. **Branded Animated Loading Screen (`App.js`):** Latar putih bersih dengan monogram `KB` Deep Pandan memantul lembut (*spring pulse*) dan transisi fade halus menuju layar awal.
2. **Floating Pill Dock Berlabel (`BottomDockNav`):** 5 tab utama (`Beranda`, `Titip`, `Kasir`, `Resep`, `Toko`) dengan indikator pil aktif meluncur (*spring*) dan warna aktif **Deep Pandan (`#115E48`)**.
3. **Cross-Platform Haptics (`src/utils/haptics.js`):** Membungkus `expo-haptics` aman di Android & Expo Web (`Platform.OS !== 'web'`) untuk stepper `-1/+1`, pindah tab, keypad PIN, dan konfirmasi sukses/error.
4. **Micro-Interactions:**
   - **SuccessCheckOverlay (`SuccessFeedbackOverlay.js`):** Animasi centang SVG *spring pop* singkat saat checkout Kasir atau pelunasan Piutang selesai.
   - **Cart Badge Bounce (`PosScreen.js`):** Pantulan pegas pada badge jumlah kue di bar checkout saat menambah pesanan.
   - **Wrong PIN Shake (`AuthScreen.js`):** Efek getar goyang horizontal + error haptic saat PIN salah.
   - **Swipe-Down Sheets (`useSwipeDismiss.js`):** Grab handle tarik turun untuk menutup `AllMenuSheet`, `CashEntryModal`, `DrawerCheckModal`, `TransactionDetailModal`, `PosCheckoutModal`, `SavedShopsModal`, `LocalDataModal`, dan `ShopManagerModal`.

---

## 4. Komponen Utama

1. **`WelcomeScreen`:** Putih murni `#FFFFFF`, ilustrasi 2D datar tampak samping tinta hitam (`welcome_editorial_flat_1797593046672.jpg`), animasi masuk bertahap (*staggered fade-up*), 1 tombol CTA utama **Charcoal `#121212`** (`Mulai Usaha Baru`), serta tautan teks bersih (`Lihat Contoh Toko`, `Toko Tersimpan`).
2. **`HomeMenuGrid` & `AllMenuSheet`:** Grid 4×2 memakai **ikon garis monokrom Charcoal `#121212` seragam di atas lingkaran netral `#F3F3F5`**; `AllMenuSheet` berjudul ringkas `Semua Menu` dengan baris mengalir bersih. Header atas Beranda memakai pil profil usaha kiri + 2 utilitas kanan (**Kunci / Ganti Toko** dan tombol cepat **`+` Catat Kas**).
3. **`PosScreen` & `PosCheckoutModal`:** Katalog kasir dengan tombol `+` / stepper blush-netral tenang (`#F5EFEF`), floating Checkout Bar **Charcoal `#121212`**, pilihan pembayaran **Tunai** atau **QRIS**, serta chip kategori/mitra bebas terpotong di layar `390dp`.
4. **`SalesHeatmapCard`, `DateSelectorField` & `DailySnackBreakdownCard`:** Kartu **Peta Ramai Jualan** 28 hari (4×7 kotak membulat Periwinkle interaktif) di Laporan Laba, pilih tanggal mundur (*backdate*) di Catat Kas, Belanja Subuh, & Titip Kantin, serta rincian kue terjual harian (*Kasir* vs *Titip*) di Kalender Laporan Laba.
