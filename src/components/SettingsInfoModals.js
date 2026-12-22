import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const DAILY_STEPS = [
  {
    time: 'Subuh',
    icon: 'shopping-basket',
    title: 'Belanja Bahan & Cek Stok',
    desc: 'Centang belanjaan di Belanja Subuh lalu tekan Selesai & Potong Kas agar stok gudang langsung terisi.',
  },
  {
    time: 'Pagi',
    icon: 'store',
    title: 'Antar Titipan ke Kantin',
    desc: 'Pilih mitra di Titip Kantin pada Antar Pagi, masukkan jumlah kue yang dititipkan, lalu simpan.',
  },
  {
    time: 'Siang',
    icon: 'cashier',
    title: 'Jual Eceran di Kasir Lapak',
    desc: 'Ketuk kue yang dibeli pelanggan, pilih Tunai atau QRIS, lalu kirim Nota WA.',
  },
  {
    time: 'Sore',
    icon: 'check-circle',
    title: 'Rekap Retur & Cek Laci',
    desc: 'Catat sisa retur di Rekap Sore untuk terima setoran tunai atau piutang, lalu cocokkan uang fisik di Cek Laci.',
  },
];

const useSlideSheet = (visible) => {
  const slideY = useRef(new Animated.Value(300)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      slideY.setValue(300);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 190,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible, fade, slideY]);

  return { slideY, fade };
};

/**
 * QuickGuideModal — Panduan singkat alur harian Subuh hingga Sore.
 */
export const QuickGuideModal = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  const { slideY, fade } = useSlideSheet(visible);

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
              transform: [{ translateY: slideY }],
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Panduan Singkat Harian</Text>
              <Text style={styles.subtitle}>
                Alur harian dapur dari Subuh sampai Sore
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup panduan"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.guideList}>
            {DAILY_STEPS.map((step) => (
              <View key={step.time} style={styles.stepCard}>
                <View style={styles.stepIcon}>
                  <AppIcon name={step.icon} size={18} color={COLORS.inkPrimary} />
                </View>
                <View style={styles.stepBody}>
                  <View style={styles.stepTop}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <View style={styles.timePill}>
                      <Text style={styles.timePillText}>{step.time}</Text>
                    </View>
                  </View>
                  <Text style={styles.stepDesc}>{step.desc}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <ScalePressable scaleTo={0.97} onPress={onClose}>
            <View style={styles.closeCta}>
              <Text style={styles.closeCtaText}>Siap Dipakai</Text>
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
    paddingTop: 10,
    maxHeight: '84%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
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
  guideList: {
    gap: 10,
    paddingBottom: 14,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    padding: 13,
    gap: 12,
  },
  stepIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBody: {
    flex: 1,
  },
  stepTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepTitle: {
    flex: 1,
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  timePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
  },
  timePillText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  stepDesc: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginTop: 4,
  },
  closeCta: {
    minHeight: 50,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeCtaText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkInverse,
  },
});
