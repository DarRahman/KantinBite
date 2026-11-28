import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { ConsignmentDefaultsModal } from '../components/ConsignmentDefaultsModal';
import { LocalDataModal } from '../components/LocalDataModal';
import { PinChangeModal } from '../components/PinChangeModal';
import { ProfileEditModal } from '../components/ProfileEditModal';
import { ReceiptSettingsModal } from '../components/ReceiptSettingsModal';
import { AboutAppModal, QuickGuideModal } from '../components/SettingsInfoModals';
import {
  SettingsMenuRow,
  SettingsProfileCard,
  SettingsSwitchRow,
} from '../components/SettingsProfileCard';
import { ShopManagerModal } from '../components/ShopManagerModal';
import {
  clearActiveShopSession,
  deleteShop,
  exportBackupJSON,
  getActiveShopId,
  getProfile,
  getShops,
  resetAllData,
  restoreBackupJSON,
  saveProfile,
  switchActiveShop,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

/**
 * SettingsScreen — Pengaturan Toko Komersial 4 Grup:
 * 1. Kelola Toko & Akun (Multi-Toko)
 * 2. Preferensi Kasir & Nota
 * 3. Keamanan Aplikasi (PIN Fleksibel)
 * 4. Data & Bantuan
 */
export const SettingsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState(null);
  const [shops, setShops] = useState([]);
  const [activeShopId, setActiveShopId] = useState('');
  const [bannerMsg, setBannerMsg] = useState('');

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [shopManagerOpen, setShopManagerOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [consignmentModalOpen, setConsignmentModalOpen] = useState(false);
  const [pinModalMode, setPinModalMode] = useState('');
  const [localDataOpen, setLocalDataOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const loadData = useCallback(async () => {
    const [p, shopList, currentId] = await Promise.all([
      getProfile(),
      getShops(),
      getActiveShopId(),
    ]);
    setProfile(p);
    setShops(shopList || []);
    setActiveShopId(currentId || p?.id || '');
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const updateProfilePrefs = async (updates, toastMessage) => {
    const updated = await saveProfile(updates);
    setProfile(updated);
    const shopList = await getShops();
    setShops(shopList || []);
    if (toastMessage) setBannerMsg(toastMessage);
  };

  const handleTogglePin = (nextValue) => {
    if (nextValue) {
      setPinModalMode('setup');
    } else if (profile?.pin) {
      setPinModalMode('disable');
    } else {
      updateProfilePrefs({ pinEnabled: false, pin: '' }, 'Kunci PIN dinonaktifkan.');
    }
  };

  const handleSavePin = async (newPin) => {
    await updateProfilePrefs(
      { pin: newPin, pinEnabled: true },
      pinModalMode === 'setup'
        ? 'Kunci PIN 6 angka berhasil diaktifkan.'
        : 'PIN keamanan berhasil diperbarui.'
    );
  };

  const handleDisablePin = async () => {
    await updateProfilePrefs(
      { pinEnabled: false, pin: '' },
      'Kunci PIN toko dimatikan.'
    );
  };

  const handleSwitchShop = async (shop) => {
    setShopManagerOpen(false);
    const { profile: nextProfile } = await switchActiveShop(shop.id);
    if (nextProfile?.pinEnabled && nextProfile?.pin) {
      navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
    } else {
      navigation.reset({ index: 0, routes: [{ name: 'Dashboard' }] });
    }
  };

  const handleDeleteShop = async (shop) => {
    const wasActive = shop.id === activeShopId;
    const remaining = await deleteShop(shop.id);
    setShops(remaining || []);
    if (wasActive) {
      setShopManagerOpen(false);
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    } else {
      setBannerMsg(`Toko "${shop.businessName}" dihapus dari HP ini.`);
    }
  };

  const handleLockOrExit = async () => {
    if (profile?.pinEnabled && profile?.pin) {
      navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
    } else {
      await clearActiveShopSession();
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    }
  };

  const handleRestoreData = async (rawText) => {
    await restoreBackupJSON(rawText);
    await loadData();
    setBannerMsg('Data usaha berhasil dipulihkan dari berkas cadangan.');
  };

  const handleResetShopData = async () => {
    await resetAllData();
    await loadData();
    setBannerMsg(
      profile?.isDemoMode
        ? 'Data contoh Mode Demo berhasil dimuat ulang.'
        : 'Catatan toko berhasil dikosongkan ke Rp 0.'
    );
  };

  const isPinActive = Boolean(profile?.pinEnabled && profile?.pin);
  const shopCountBadge = `${Math.max(1, shops.length)} toko`;
  const defaultCutText = `${formatRupiah(
    profile?.defaultCanteenCut ?? 300
  )}/pcs • ${profile?.defaultDropSchedule || '06:30 Pagi'}`;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 124,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.headerBlock}>
          <Text style={styles.title}>Pengaturan</Text>
          <Text style={styles.subtitle}>
            Kelola toko, preferensi nota, keamanan PIN & data lokal
          </Text>
        </View>

        {bannerMsg ? (
          <View style={styles.banner}>
            <AppIcon name="check-circle" size={16} color={COLORS.accentEmerald} />
            <Text style={styles.bannerText}>{bannerMsg}</Text>
          </View>
        ) : null}

        {/* Kartu Profil Toko */}
        <SettingsProfileCard
          profile={profile}
          onEditProfile={() => setProfileModalOpen(true)}
        />

        {/* Grup 1 — Kelola Toko & Akun */}
        <Text style={styles.groupTitle}>Kelola Toko & Akun</Text>
        <View style={styles.groupCard}>
          <SettingsMenuRow
            icon="store"
            title="Ganti & Kelola Toko"
            subtitle="Pindah buku kas, tambah toko baru, atau hapus toko"
            rightBadgeText={shopCountBadge}
            onPress={() => setShopManagerOpen(true)}
            showDivider={Boolean(profile?.isDemoMode)}
          />
          {profile?.isDemoMode ? (
            <SettingsMenuRow
              icon="plus"
              title="Mulai Toko Pribadi Sendiri"
              subtitle="Buat buku kas bersih Rp 0 untuk usaha Anda"
              onPress={() => navigation.navigate('ShopSetup')}
              showDivider={false}
            />
          ) : null}
        </View>

        {/* Grup 2 — Preferensi Kasir & Nota */}
        <Text style={styles.groupTitle}>Preferensi Kasir & Nota</Text>
        <View style={styles.groupCard}>
          <SettingsMenuRow
            icon="file-text"
            title="Pengaturan Nota & Struk WA"
            subtitle="Ucapan penutup, alamat, nomor WA & pratinjau nota"
            onPress={() => setReceiptModalOpen(true)}
          />
          <SettingsMenuRow
            icon="cashier"
            title="Aturan Bawaan Titip Kantin"
            subtitle={defaultCutText}
            onPress={() => setConsignmentModalOpen(true)}
          />
          <SettingsSwitchRow
            icon="eye-off"
            title="Sembunyikan Saldo Otomatis"
            subtitle="Samarkan nominal laci saat Beranda dibuka"
            value={Boolean(profile?.hideBalanceOnLaunch)}
            onValueChange={(val) =>
              updateProfilePrefs(
                { hideBalanceOnLaunch: val },
                val
                  ? 'Saldo laci akan otomatis disamarkan di Beranda.'
                  : 'Saldo laci tampil normal di Beranda.'
              )
            }
            showDivider={false}
          />
        </View>

        {/* Grup 3 — Keamanan Aplikasi */}
        <Text style={styles.groupTitle}>Keamanan Aplikasi</Text>
        <View style={styles.groupCard}>
          <SettingsSwitchRow
            icon="lock"
            title="Kunci PIN 6 Angka"
            subtitle={
              isPinActive
                ? 'Buku kas terkunci saat membuka toko ini'
                : 'Masuk langsung tanpa layar PIN'
            }
            value={isPinActive}
            onValueChange={handleTogglePin}
          />
          {isPinActive ? (
            <SettingsMenuRow
              icon="settings"
              title="Ubah PIN Keamanan"
              subtitle="Ganti 6 angka kunci buku kas toko ini"
              onPress={() => setPinModalMode('change')}
            />
          ) : null}
          <SettingsMenuRow
            icon={isPinActive ? 'lock' : 'arrow-left'}
            title={isPinActive ? 'Kunci Layar Sekarang' : 'Keluar ke Layar Awal'}
            subtitle={
              isPinActive
                ? 'Kembali ke layar PIN saat kasir ditinggal'
                : 'Kembali ke halaman awal untuk pilih atau buat toko'
            }
            onPress={handleLockOrExit}
            showDivider={false}
          />
        </View>

        {/* Grup 4 — Data & Bantuan */}
        <Text style={styles.groupTitle}>Data & Bantuan</Text>
        <View style={styles.groupCard}>
          <SettingsMenuRow
            icon="share"
            title="Cadangan & Data Lokal"
            subtitle="Simpan berkas cadangan, pulihkan data, atau bersihkan"
            onPress={() => setLocalDataOpen(true)}
          />
          <SettingsMenuRow
            icon="calendar"
            title="Panduan Singkat Penggunaan"
            subtitle="Alur praktis dari belanja subuh hingga cek laci sore"
            onPress={() => setGuideOpen(true)}
          />
          <SettingsMenuRow
            icon="alert-circle"
            title="Tentang KantinBite"
            subtitle="Versi 2.0.0 • Penyimpanan mandiri di HP"
            onPress={() => setAboutOpen(true)}
            showDivider={false}
          />
        </View>

        <Text style={styles.versionFoot}>KantinBite v2.0.0</Text>
      </ScrollView>

      {/* Modals */}
      <ProfileEditModal
        visible={profileModalOpen}
        profile={profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={(updates) =>
          updateProfilePrefs(updates, 'Profil toko berhasil diperbarui.')
        }
      />

      <ShopManagerModal
        visible={shopManagerOpen}
        shops={shops}
        activeShopId={activeShopId}
        onClose={() => setShopManagerOpen(false)}
        onSwitchShop={handleSwitchShop}
        onCreateShop={() => navigation.navigate('ShopSetup')}
        onDeleteShop={handleDeleteShop}
      />

      <ReceiptSettingsModal
        visible={receiptModalOpen}
        profile={profile}
        onClose={() => setReceiptModalOpen(false)}
        onSave={(updates) =>
          updateProfilePrefs(updates, 'Pengaturan Nota & Struk WA tersimpan.')
        }
      />

      <ConsignmentDefaultsModal
        visible={consignmentModalOpen}
        profile={profile}
        onClose={() => setConsignmentModalOpen(false)}
        onSave={(updates) =>
          updateProfilePrefs(updates, 'Aturan bawaan titip kantin diperbarui.')
        }
      />

      <PinChangeModal
        visible={Boolean(pinModalMode)}
        mode={pinModalMode || 'change'}
        currentPin={profile?.pin || ''}
        onClose={() => setPinModalMode('')}
        onSavePin={handleSavePin}
        onDisablePin={handleDisablePin}
      />

      <LocalDataModal
        visible={localDataOpen}
        isDemoMode={Boolean(profile?.isDemoMode)}
        businessName={profile?.businessName || 'Toko'}
        onClose={() => setLocalDataOpen(false)}
        onExportText={exportBackupJSON}
        onRestoreText={handleRestoreData}
        onResetShopData={handleResetShopData}
      />

      <QuickGuideModal visible={guideOpen} onClose={() => setGuideOpen(false)} />
      <AboutAppModal visible={aboutOpen} onClose={() => setAboutOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  scrollContent: {
    paddingHorizontal: SPACING.base,
  },
  headerBlock: {
    marginBottom: 14,
  },
  title: {
    fontFamily: FONT.extraBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
  },
  bannerText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentEmerald,
  },
  groupTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 4,
  },
  groupCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    ...SHADOWS.card,
  },
  versionFoot: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkMuted,
    textAlign: 'center',
    marginTop: 20,
    fontVariant: ['tabular-nums'],
  },
});
