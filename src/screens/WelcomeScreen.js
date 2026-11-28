import React, { useCallback, useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from '../components/AppIcon';
import { SavedShopsModal } from '../components/SavedShopsModal';
import { PrimaryButton, ScalePressable } from '../components/UiPrimitives';
import { enterDemoShop, getShops, switchActiveShop } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';

/**
 * WelcomeScreen — Layar sambutan perdana putih murni (#FFFFFF) terinspirasi Sogee POS.
 * Menyediakan 2 jalur utama (Buat Toko Baru & Coba Mode Demo) serta pintasan
 * Masuk ke Toko Tersimpan jika pengguna sudah memiliki akun toko di perangkat.
 */
export const WelcomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [savedShops, setSavedShops] = useState([]);
  const [shopPickerVisible, setShopPickerVisible] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      getShops().then((list) => {
        if (mounted) setSavedShops(list || []);
      });
      return () => {
        mounted = false;
      };
    }, [])
  );

  const handleTryDemo = async () => {
    try {
      setLoadingDemo(true);
      await enterDemoShop();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard' }],
      });
    } finally {
      setLoadingDemo(false);
    }
  };

  const handleSelectSavedShop = async (shop) => {
    setShopPickerVisible(false);
    const { profile } = await switchActiveShop(shop.id);
    if (profile?.pinEnabled && profile?.pin) {
      navigation.navigate('Auth');
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard' }],
      });
    }
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 20) + 12,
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
          label="Buat Toko Baru"
          icon="arrow-right"
          variant="charcoal"
          onPress={() => navigation.navigate('ShopSetup')}
          style={styles.ctaButton}
        />

        <ScalePressable
          scaleTo={0.97}
          disabled={loadingDemo}
          onPress={handleTryDemo}
          accessibilityLabel="Coba Mode Demo"
        >
          <View style={styles.demoBtn}>
            <Text style={styles.demoBtnText}>
              {loadingDemo ? 'Membuka Mode Demo...' : 'Coba Mode Demo'}
            </Text>
          </View>
        </ScalePressable>

        {savedShops.length > 0 ? (
          <ScalePressable
            scaleTo={0.97}
            onPress={() => setShopPickerVisible(true)}
            accessibilityLabel="Masuk ke toko tersimpan"
          >
            <View style={styles.savedLinkRow}>
              <AppIcon name="store" size={15} color={COLORS.inkSecondary} />
              <Text style={styles.savedLinkText}>
                Masuk ke Toko Tersimpan ({savedShops.length})
              </Text>
            </View>
          </ScalePressable>
        ) : null}
      </View>

      <SavedShopsModal
        visible={shopPickerVisible}
        shops={savedShops}
        onClose={() => setShopPickerVisible(false)}
        onSelectShop={handleSelectSavedShop}
      />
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
    marginBottom: 16,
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
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.9,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.inkSecondary,
    marginTop: 10,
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
    maxHeight: 260,
  },
  footerBlock: {
    gap: 10,
    paddingTop: 4,
  },
  ctaButton: {
    minHeight: 56,
  },
  demoBtn: {
    minHeight: 50,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoBtnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  savedLinkRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  savedLinkText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
});
