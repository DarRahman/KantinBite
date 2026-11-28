import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  Share,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { AppIcon } from '../components/AppIcon';
import { BackupRestoreModal } from '../components/BackupRestoreModal';
import { PinChangeModal } from '../components/PinChangeModal';
import { ProfileEditModal } from '../components/ProfileEditModal';
import {
  SettingsMenuRow,
  SettingsProfileCard,
} from '../components/SettingsProfileCard';
import {
  exportBackupJSON,
  getProfile,
  resetAllData,
  restoreBackupJSON,
  saveProfile,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';

export const SettingsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState({
    businessName: 'Dapur Berkah Bunda',
    ownerName: 'Bunda Sumiati',
    pin: '123456',
    phone: '081234567890',
    address: 'Jl. Kartini No. 18, Kejaksan',
  });
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');

  const loadProfile = useCallback(async () => {
    const p = await getProfile();
    if (p) setProfile(p);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const handleSaveProfile = useCallback(async (payload) => {
    const updated = await saveProfile(payload);
    setProfile(updated);
    setBannerMsg('Profil dapur berhasil diperbarui.');
  }, []);

  const handleSavePin = useCallback(async (newPin) => {
    const updated = await saveProfile({ pin: newPin });
    setProfile(updated);
    setBannerMsg('PIN keamanan 6 angka berhasil diperbarui.');
  }, []);

  const handleLockApp = useCallback(() => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Auth' }],
    });
  }, [navigation]);

  const handleCopyBackup = useCallback(async () => {
    try {
      const raw = await exportBackupJSON();
      await Clipboard.setStringAsync(raw);
      setBannerMsg('Salinan data usaha berhasil disalin ke papan klip.');
    } catch {
      Alert.alert('Gagal menyalin', 'Coba ulangi penyimpanan salinan data.');
    }
  }, []);

  const handleShareBackup = useCallback(async () => {
    try {
      const raw = await exportBackupJSON();
      const canShareFile = await Sharing.isAvailableAsync();
      let fileUri = null;

      if (canShareFile) {
        if (FileSystem.Paths && FileSystem.File) {
          const target = new FileSystem.File(
            FileSystem.Paths.cache,
            'salinan-usaha-kantinbite.txt'
          );
          target.write(raw);
          fileUri = target.uri;
        } else if (FileSystem.cacheDirectory && FileSystem.writeAsStringAsync) {
          fileUri = FileSystem.cacheDirectory + 'salinan-usaha-kantinbite.txt';
          await FileSystem.writeAsStringAsync(fileUri, raw);
        }
      }

      if (fileUri && canShareFile) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/plain',
          dialogTitle: 'Simpan Salinan Data Usaha',
        });
        setBannerMsg('Berkas salinan data siap dibagikan atau disimpan.');
      } else {
        await Share.share({
          title: 'Salinan Data Usaha KantinBite',
          message: raw,
        });
        setBannerMsg('Salinan data usaha berhasil dibagikan.');
      }
    } catch {
      Alert.alert(
        'Gagal membagikan',
        'Gunakan menu Salin Salinan Data untuk menyalin cadangan ke papan klip.'
      );
    }
  }, []);

  const handleRestoreBackup = useCallback(
    async (rawText) => {
      const ok = await restoreBackupJSON(rawText);
      if (ok) {
        await loadProfile();
        setBannerMsg('Seluruh catatan usaha berhasil dipulihkan.');
      }
      return ok;
    },
    [loadProfile]
  );

  const handleResetData = useCallback(() => {
    Alert.alert(
      'Reset Data Awal?',
      'Seluruh catatan transaksi, resep baru, stok, dan piutang akan dikembalikan ke data contoh bawaan. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reset Sekarang',
          style: 'destructive',
          onPress: async () => {
            const ok = await resetAllData();
            if (ok) {
              await loadProfile();
              setBannerMsg('Data usaha dikembalikan ke pengaturan awal.');
            }
          },
        },
      ]
    );
  }, [loadProfile]);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 124,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.screenTitle}>Akun Toko</Text>
          <Text style={styles.screenSub}>Profil dapur, keamanan & salinan data</Text>
        </View>

        {bannerMsg ? (
          <View style={styles.successBanner}>
            <AppIcon name="check-circle" size={17} color={COLORS.accentEmerald} />
            <Text style={styles.successText}>{bannerMsg}</Text>
          </View>
        ) : null}

        <SettingsProfileCard
          profile={profile}
          onEdit={() => setProfileModalVisible(true)}
        />

        <View style={styles.groupCard}>
          <Text style={styles.groupTitle}>Keamanan & Laporan</Text>
          <SettingsMenuRow
            icon="bar-chart"
            title="Laporan Laba & Kalender"
            subtitle="Lihat arus kas, grafik & kalender harian"
            onPress={() => navigation.navigate('FinanceReport')}
          />
          <SettingsMenuRow
            icon="lock"
            title="Ubah PIN Keamanan"
            subtitle="Ganti kode kunci 6 angka toko"
            onPress={() => setPinModalVisible(true)}
          />
          <SettingsMenuRow
            icon="lock"
            title="Kunci Layar Sekarang"
            subtitle="Tutup sesi & kembali ke layar PIN"
            onPress={handleLockApp}
            isLast
          />
        </View>

        <View style={styles.groupCard}>
          <Text style={styles.groupTitle}>Salinan Data Usaha</Text>
          <SettingsMenuRow
            icon="copy"
            title="Salin Salinan Data"
            subtitle="Simpan cadangan ke papan klip HP"
            onPress={handleCopyBackup}
          />
          <SettingsMenuRow
            icon="share"
            title="Bagikan Berkas Cadangan"
            subtitle="Kirim salinan data ke WhatsApp atau berkas"
            onPress={handleShareBackup}
          />
          <SettingsMenuRow
            icon="file-text"
            title="Pulihkan Salinan Data"
            subtitle="Kembalikan catatan dari teks cadangan"
            onPress={() => setRestoreModalVisible(true)}
          />
          <SettingsMenuRow
            icon="trash"
            title="Reset Data Awal"
            subtitle="Hapus catatan & muat ulang data awal"
            onPress={handleResetData}
            danger
            isLast
          />
        </View>
      </ScrollView>

      <ProfileEditModal
        visible={profileModalVisible}
        profile={profile}
        onClose={() => setProfileModalVisible(false)}
        onSave={handleSaveProfile}
      />

      <PinChangeModal
        visible={pinModalVisible}
        currentPin={profile.pin}
        onClose={() => setPinModalVisible(false)}
        onSavePin={handleSavePin}
      />

      <BackupRestoreModal
        visible={restoreModalVisible}
        onClose={() => setRestoreModalVisible(false)}
        onRestore={handleRestoreBackup}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  content: {
    paddingHorizontal: SPACING.base,
    gap: 14,
  },
  headerRow: {
    marginBottom: 2,
  },
  screenTitle: {
    fontFamily: FONT.extraBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: COLORS.inkPrimary,
  },
  screenSub: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  successBanner: {
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  successText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.accentEmerald,
  },
  groupCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 6,
    ...SHADOWS.card,
  },
  groupTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    marginBottom: 4,
  },
});
