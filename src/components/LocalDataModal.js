import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Platform,
  StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { showConfirm, showToast } from './AppFeedback';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const writeTextFileSafe = async (filename, content) => {
  if (typeof FileSystem.File === 'function' && FileSystem.Paths?.cache) {
    const file = new FileSystem.File(FileSystem.Paths.cache, filename);
    file.write(content);
    return file.uri;
  }
  const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory || '';
  const path = `${dir}${filename}`;
  await FileSystem.writeAsStringAsync(path, content);
  return path;
};

const readTextFileSafe = async (uri) => {
  if (typeof FileSystem.File === 'function') {
    try {
      const file = new FileSystem.File(uri);
      return await file.text();
    } catch {
      // fallback to legacy API below
    }
  }
  return await FileSystem.readAsStringAsync(uri);
};

/**
 * LocalDataModal — Pusat Simpan & Pindah Data dalam 1 lembar bersih
 * dengan swipe-down grab handle dan bahasa sehari-hari.
 */
export const LocalDataModal = ({
  visible,
  isDemoMode = false,
  businessName = 'Toko',
  onClose,
  onExportText,
  onRestoreText,
  onResetShopData,
}) => {
  const insets = useSafeAreaInsets();
  const [busyAction, setBusyAction] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusError, setStatusError] = useState(false);

  const slideY = useRef(new Animated.Value(300)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { dragY, panHandlers, resetDrag } = useSwipeDismiss(visible, onClose);

  useEffect(() => {
    if (visible) {
      setBusyAction('');
      setStatusMsg('');
      setStatusError(false);
      resetDrag();
      slideY.setValue(300);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 190,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    }
  }, [visible, fade, slideY, resetDrag]);

  const handleExportFile = async () => {
    triggerLightHaptic();
    try {
      setBusyAction('export');
      setStatusMsg('');
      setStatusError(false);
      const rawText = await onExportText();
      const safeSlug = String(businessName || 'toko')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .slice(0, 24);
      const filename = `salinan_${safeSlug}_${new Date().toISOString().slice(0, 10)}.txt`;
      const uri = await writeTextFileSafe(filename, rawText);
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          dialogTitle: 'Simpan Salinan Data KantinBite',
        });
        setStatusMsg('Salinan data siap disimpan ke HP atau WhatsApp.');
      } else {
        setStatusMsg('Salinan data berhasil dibuat di penyimpanan HP.');
      }
    } catch {
      setStatusError(true);
      setStatusMsg('Gagal membuat salinan data. Silakan coba lagi.');
    } finally {
      setBusyAction('');
    }
  };

  const handlePickRestoreFile = async () => {
    triggerLightHaptic();
    try {
      setBusyAction('restore');
      setStatusMsg('');
      setStatusError(false);
      const picked = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets || picked.assets.length === 0) {
        setBusyAction('');
        return;
      }
      const uri = picked.assets[0].uri;
      const content = await readTextFileSafe(uri);
      await onRestoreText(content);
      setStatusMsg('Data toko berhasil diambil dari file data pilihan.');
    } catch {
      setStatusError(true);
      setStatusMsg('File salinan data tidak dikenali atau rusak.');
    } finally {
      setBusyAction('');
    }
  };

  const confirmReset = () => {
    triggerLightHaptic();
    const title = isDemoMode ? 'Muat Ulang Toko Contoh?' : 'Kosongkan Catatan Toko Ini?';
    const message = isDemoMode
      ? 'Seluruh contoh transaksi, mitra, dan resep akan dikembalikan seperti semula.'
      : `Seluruh catatan kas, resep, stok, dan piutang di "${businessName}" akan dikosongkan ke Rp 0. Profil toko tetap tersimpan.`;
    showConfirm({
      title,
      message,
      confirmLabel: isDemoMode ? 'Muat Ulang' : 'Kosongkan',
      cancelLabel: 'Batal',
      destructive: true,
      icon: isDemoMode ? 'refresh' : 'trash',
      onConfirm: async () => {
        await onResetShopData();
        onClose();
        showToast({
          title: isDemoMode ? 'Toko contoh dimuat ulang' : 'Catatan toko dikosongkan',
          message: isDemoMode
            ? 'Data contoh kembali segar seperti semula.'
            : `Buku kas "${businessName}" dimulai ulang dari Rp 0.`,
          tone: 'success',
        });
      },
    });
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlayWrap}>
        <Animated.View style={[styles.backdrop, { opacity: fade }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 12,
              transform: [{ translateY: Animated.add(slideY, dragY) }],
            },
          ]}
        >
          <View {...panHandlers} style={styles.handleZone}>
            <View style={styles.handle} />
          </View>

          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Simpan & Pindah Data</Text>
              <Text style={styles.subtitle}>
                Seluruh catatan usaha tersimpan aman di HP ini
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup menu data"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          {statusMsg ? (
            <View
              style={[
                styles.statusBanner,
                statusError && styles.statusBannerError,
              ]}
            >
              <AppIcon
                name={statusError ? 'alert-circle' : 'check-circle'}
                size={16}
                color={statusError ? COLORS.accentDanger : COLORS.accentEmerald}
              />
              <Text
                style={[
                  styles.statusText,
                  statusError && styles.statusTextError,
                ]}
              >
                {statusMsg}
              </Text>
            </View>
          ) : null}

          <View style={styles.actionGroup}>
            <ScalePressable
              scaleTo={0.98}
              disabled={Boolean(busyAction)}
              onPress={handleExportFile}
            >
              <View style={styles.primaryAction}>
                <View style={styles.actionIconDark}>
                  <AppIcon name="share" size={18} color={COLORS.inkInverse} />
                </View>
                <View style={styles.actionBody}>
                  <Text style={styles.primaryTitle}>
                    {busyAction === 'export'
                      ? 'Menyiapkan Salinan...'
                      : 'Simpan Salinan Data'}
                  </Text>
                  <Text style={styles.primarySub}>
                    Kirim salinan data ke WhatsApp, Drive, atau HP
                  </Text>
                </View>
                <AppIcon name="chevron-right" size={18} color={COLORS.inkInverse} />
              </View>
            </ScalePressable>

            <ScalePressable
              scaleTo={0.98}
              disabled={Boolean(busyAction)}
              onPress={handlePickRestoreFile}
            >
              <View style={styles.secondaryAction}>
                <View style={styles.actionIconLight}>
                  <AppIcon name="file-text" size={18} color={COLORS.inkPrimary} />
                </View>
                <View style={styles.actionBody}>
                  <Text style={styles.secondaryTitle}>
                    {busyAction === 'restore'
                      ? 'Mengambil Data...'
                      : 'Ambil Data dari HP'}
                  </Text>
                  <Text style={styles.secondarySub}>
                    Pilih salinan data yang pernah disimpan
                  </Text>
                </View>
                <AppIcon name="chevron-right" size={18} color={COLORS.inkMuted} />
              </View>
            </ScalePressable>
          </View>

          <View style={styles.dangerDivider} />

          <ScalePressable scaleTo={0.98} onPress={confirmReset}>
            <View style={styles.dangerBtn}>
              <AppIcon name="trash" size={17} color={COLORS.accentDanger} />
              <Text style={styles.dangerBtnText}>
                {isDemoMode ? 'Muat Ulang Toko Contoh' : 'Kosongkan Catatan Toko Ini'}
              </Text>
            </View>
          </ScalePressable>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  sheet: {
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    maxHeight: '85%',
  },
  handleZone: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 12,
  },
  statusBannerError: {
    backgroundColor: COLORS.tileRose,
  },
  statusText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentEmerald,
  },
  statusTextError: {
    color: COLORS.accentDanger,
  },
  actionGroup: {
    gap: 10,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accentPandan,
    borderRadius: RADIUS.xl,
    padding: 14,
    gap: 12,
  },
  actionIconDark: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBody: {
    flex: 1,
  },
  primaryTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkInverse,
  },
  primarySub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    padding: 14,
    gap: 12,
  },
  actionIconLight: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  secondarySub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  dangerDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 16,
  },
  dangerBtn: {
    minHeight: 50,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerBtnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.accentDanger,
  },
});
