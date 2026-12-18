import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const APP_ICON = require('../../assets/icon.png');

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
    desc: 'Pilih mitra di Titip Kantin mode Antar Pagi, masukkan jumlah kue yang dititipkan, lalu simpan.',
  },
  {
    time: 'Siang',
    icon: 'cashier',
    title: 'Jual Eceran di Kasir Lapak',
    desc: 'Ketuk kue yang dibeli pelanggan, hitung kembalian otomatis, dan kirim Nota WA dalam satu ketuk.',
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
        Animated.timing(fade, { toValue: 1, duration: 190, useNativeDriver: true }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver: true,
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
                Alur praktis mengelola dapur dari Subuh sampai Sore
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
                  <AppIcon name={step.icon} size={18} color={COLORS.accentPandan} />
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

/**
 * AboutAppModal — Informasi identitas aplikasi KantinBite 2.0.
 */
export const AboutAppModal = ({ visible, onClose }) => {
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
          <View style={styles.aboutHero}>
            <Image source={APP_ICON} style={styles.appLogo} resizeMode="contain" />
            <Text style={styles.aboutName}>KantinBite</Text>
            <View style={styles.versionPill}>
              <Text style={styles.versionText}>Versi 2.0.0</Text>
            </View>
            <Text style={styles.aboutDesc}>
              Buku kas, kasir lapak, hitung modal kue, dan catatan titip jual kantin yang rapi dan ringan untuk pedagang kue harian.
            </Text>
          </View>

          <View style={styles.infoBox}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Penyimpanan Data</Text>
              <Text style={styles.infoValue}>Tersimpan aman di HP ini</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Koneksi Internet</Text>
              <Text style={styles.infoValue}>Tetap jalan tanpa kuota</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Dukungan Multi-Toko</Text>
              <Text style={styles.infoValue}>Buku kas terpisah per toko</Text>
            </View>
          </View>

          <ScalePressable scaleTo={0.97} onPress={onClose}>
            <View style={styles.closeCta}>
              <Text style={styles.closeCtaText}>Tutup</Text>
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
  aboutHero: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  appLogo: {
    width: 72,
    height: 72,
    borderRadius: 18,
    marginBottom: 12,
  },
  aboutName: {
    fontFamily: FONT.extraBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.inkPrimary,
  },
  versionPill: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
  },
  versionText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  aboutDesc: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 8,
  },
  infoBox: {
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    marginTop: 14,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 10,
  },
  infoLabel: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  infoValue: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  infoDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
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
