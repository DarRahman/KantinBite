# Sistem Desain — KantinBite 2.0 (*Clean Commercial POS & Modern Sales Dashboard*)

Sistem desain ini memadukan ketajaman komersial **`ref_01_onigakari_pos.png` (*Sogee POS*)**, kesegaran **`ref_02_sales_tracking.png` (*Sales Management*)**, dan kejelasan akses fitur grid 4×2 + lembar *Semua Menu* yang 100% diselaraskan ke palet tonal **KantinBite 2.0**.

---

## 1. Palet Warna & Semantik Finansial

### Permukaan & Kanvas
| Token | Hex | Peran |
|---|---|---|
| `bgPure` | `#FFFFFF` | Latar penuh `WelcomeScreen`, `AuthScreen`, dan seluruh kartu utama |
| `bgCanvas` | `#F5F5F7` | Latar bersih `DashboardScreen`, `AllMenuSheet`, dan layar operasional |
| `bgSurfaceSubtle` | `#EFEFF3` | Track chip, tombol bulat sekunder, input modal |
| `borderSubtle` | `#EAEAEF` | Garis pemisah super halus antar baris daftar |

### Tinta, Aksi Primer & Semantik Arus Kas
| Token | Hex | Peran |
|---|---|---|
| `inkPrimary` | `#121212` | Tipografi utama, tombol CTA kapsul hitam pekat, ikon tab aktif |
| `inkSecondary` | `#5F6368` | Subjudul, metadata, label sekunder |
| `inkMuted` | `#8E929B` | Placeholder pencarian, sumbu grafik, waktu |
| `accentPandan` | `#115E48` | Aksen segar dapur/kuliner yang terukur |
| `accentEmerald` | `#15803D` | **WAJIB** untuk seluruh angka pemasukan positif (`+Rp ...`), untung, dan status Lunas |
| `accentDanger` | `#DC2626` | **WAJIB** untuk seluruh angka pengeluaran negatif (`-Rp ...`), piutang tertunda, dan stok menipis |
| `accentAmber` | `#B45309` | Peringatan ringan & status selisih lebih |

### Kartu Metrik Tonal Hidup & Grafik
| Token | Hex | Peran |
|---|---|---|
| `tileSage` | `#ECF5EC` | Kartu metrik **Masuk Hari Ini** |
| `tileRose` | `#FBECEB` | Kartu metrik **Belanja Subuh** |
| `tileSand` | `#F7F1E8` | Kartu metrik **Kue Laku** |
| `tileLilac` | `#EFEDF8` | Kartu metrik **Piutang Kantin** |
| `chartCoral` | `#F29C96` | Batang grafik harian standar |
| `chartActive` | `#B9B6F8` | Batang grafik hari aktif terpilih |
| `pillDockBg` | `#EBEAE6` | Wadah melayang *Floating Pill Dock* |

---

## 2. Tipografi Terkunci (*Plus Jakarta Sans*)

Seluruh teks dikunci menggunakan `@expo-google-fonts/plus-jakarta-sans` yang dimuat di `App.js`:
- `FONT.regular` (`PlusJakartaSans_400Regular`), `FONT.medium` (`500Medium`), `FONT.semiBold` (`600SemiBold`), `FONT.bold` (`700Bold`), `FONT.extraBold` (`800ExtraBold`).
- **Aturan Wajib Android:** Jangan pernah menambahkan properti `fontWeight` bersama `PlusJakartaSans_*` agar Android tidak kembali ke font sistem HP.
- Ukuran minimum seluruh teks **`12px`**, semua nominal memakai `tabular-nums`, dan teks pendukung wajib ringkas tanpa simbol titik yang tidak perlu agar **nol teks terpotong (`...`)** di layar 360dp (mis. sapaan `Selamat pagi, Bunda`, status `Laci cocok (16.15)`, untung `+Rp 400/pcs`).

---

## 3. Sistem Animasi & Umpan Balik Sentuh (60fps)

Seluruh animasi wajib memakai `useNativeDriver: true` agar mulus 60fps di Android:
1. **Frosted Glass Floating Pill Dock (`BottomDockNav`):**
   - `BottomDockNav` dipasang persisten di tingkat root `App.js` untuk 5 tab utama (`Dashboard`, `Consignment`, `Pos`, `Hpp`, `Settings`) dengan wadah kaca buram transparan cerah (*luminous frosted glass* `rgba(255,255,255,0.78)` + kilau spekular SVG atas + tepi putih halus, tanpa `elevation` gelap di balik kaca Android agar tidak tampak abu-abu kusam).
   - Lingkaran putih aktif (`50×50`, `#FFFFFF`) meluncur mulus kiri/kanan memakai `Animated.spring` (`damping: 18`, `stiffness: 220`, `mass: 0.85`).
2. **Transisi Layar Kontekstual (`App.js`):**
   - **Antar 5 Tab Utama:** `slide_from_right` saat menuju tab di sebelah kanan, `slide_from_left` saat kembali ke tab di sebelah kiri.
   - **Layar Detail & Operasional Sekunder:** `slide_from_bottom` (meluncur naik halus dari bawah).
   - **Bottom Sheet & Modal (`AllMenuSheet`, `DrawerCheckModal`):** `Animated.parallel` antara `opacity` latar belakang + `spring translateY` meluncur naik dari bawah.
3. **Umpan Balik Sentuh `ScalePressable`:**
   - Kartu interaktif, tombol CTA, item menu 4×2, dan ikon dock memakai `ScalePressable` (`scaleTo: 0.92–0.98`, spring responsif).

---

## 4. Komponen Baku & Struktur Modular

1. **`WelcomeScreen`:** Putih murni `#FFFFFF`, headline editorial rata kiri, ilustrasi tinta hitam `welcomeEditorial` menyatu penuh, dan bagian bawah bersih hanya berisi 1 tombol kapsul Charcoal `Mulai Sekarang →` (tanpa teks tambahan di bawah tombol).
2. **`AuthScreen`:** Putih murni `#FFFFFF`, 6 titik lingkaran minimal, dan keypad angka `28px` tanpa 12 border kotak kaku.
3. **`HeroBalanceCard`:** Kartu putih bersih di atas Beranda dengan nominal `32px`, tombol mata, status ringkas tanpa titik online (`Laci cocok (16.15)`), dan pil `Cek Laci Sore` (membuka `DrawerCheckModal`).
4. **`HomeMenuGrid` + `MenuLineIcon` + `AllMenuSheet`:**
   - 1 kartu putih bersih berformat **grid 4×2** (7 fitur utama + tombol ke-8 **Semua Menu** berikon 4 titik bersih).
   - Ikon garis hitam monokrom **Charcoal `#121212`** (`strokeWidth: 1.85`) di atas lingkaran netral tipis **`#F3F3F5`** (`46×46`) agar menyatu seragam dengan estetika minimalis *Sogee POS*.
   - `AllMenuSheet` mengelompokkan fitur dalam 3 kartu putih di atas `#F5F5F7`: **Jualan & Konsinyasi**, **Dapur & Modal HPP**, dan **Keuangan & Toko** (dengan label ringkas seperti `Akun Toko`).
5. **`SnackThumbnail`:** Foto studio kuliner bersih di atas `#F5F4F1` untuk 4 jajanan utama (*Risol Ayam*, *Pastel Sayur*, *Dadar Gulung*, *Lemper Ayam*) + dukungan foto asli pedagang & vektor fallback.
6. **`DrawerCheckModal` & `AllMenuSheet`:** Dipisah ke `src/components/` agar `DashboardScreen.js` tetap ramping dan modular.
