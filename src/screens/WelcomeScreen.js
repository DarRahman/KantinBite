import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { EDITORIAL_ASSETS } from '../assets';
import { PrimaryButton } from '../components/UiPrimitives';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';

/**
 * WelcomeScreen — Layar sambutan perdana putih murni (#FFFFFF) terinspirasi Sogee POS.
 * Tipografi editorial besar rata kiri, ilustrasi tinta hitam menyatu tanpa bingkai, dan 1 tombol Charcoal.
 */
export const WelcomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 20) + 14,
          paddingBottom: Math.max(insets.bottom, 20) + 14,
        },
      ]}
    >
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />

      <View style={styles.topBlock}>
        <View style={styles.brandRow}>
          <View style={styles.brandDot} />
          <Text style={styles.brandText}>KantinBite</Text>
        </View>

        <Text style={styles.headline}>
          Kelola Kue &{'\n'}Setoran Kantin{'\n'}Jadi Rapi
        </Text>

        <Text style={styles.subtitle}>
          Catat belanja subuh, titipan pagi, kasir lapak, hingga cek laci sore
          langsung dari HP tanpa ribet.
        </Text>
      </View>

      <View style={styles.illustrationStage}>
        <Image
          source={EDITORIAL_ASSETS.welcomeEditorial}
          style={styles.illustration}
          resizeMode="contain"
          accessibilityLabel="Ilustrasi pedagang jajanan pasar mendorong gerobak kue"
        />
      </View>

      <View style={styles.footerBlock}>
        <PrimaryButton
          label="Mulai Sekarang"
          icon="arrow-right"
          variant="charcoal"
          onPress={() => navigation.navigate('Auth')}
          style={styles.ctaButton}
        />
        <Text style={styles.footerCaption}>
          Tersimpan aman langsung di HP Anda • Tanpa perlu internet
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
  },
  topBlock: {
    marginTop: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
  },
  brandText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.2,
    color: COLORS.inkPrimary,
  },
  headline: {
    fontFamily: FONT.extraBold,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -1.0,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.inkSecondary,
    marginTop: 12,
    maxWidth: 310,
  },
  illustrationStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  illustration: {
    width: '100%',
    height: '100%',
    maxHeight: 280,
  },
  footerBlock: {
    gap: 12,
  },
  ctaButton: {
    minHeight: 58,
  },
  footerCaption: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
});
