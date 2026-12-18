import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from '../components/AppIcon';
import { SavedShopsModal } from '../components/SavedShopsModal';
import { PrimaryButton, ScalePressable } from '../components/UiPrimitives';
import { enterDemoShop, getShops, switchActiveShop } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';

/**
 * WelcomeScreen — Layar sambutan putih murni (#FFFFFF) lega bergaya Onigakari POS.
 * Memadukan ilustrasi 2D datar tinta hitam, 1 CTA utama Deep Pandan, tautan teks bersih,
 * serta animasi masuk bertahap (staggered fade-up) yang halus.
 */
export const WelcomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [savedShops, setSavedShops] = useState([]);
  const [shopPickerVisible, setShopPickerVisible] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);

  const topOpacity = useRef(new Animated.Value(0)).current;
  const topY = useRef(new Animated.Value(16)).current;
  const artOpacity = useRef(new Animated.Value(0)).current;
  const artY = useRef(new Animated.Value(18)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const footerY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.stagger(90, [
      Animated.parallel([
        Animated.timing(topOpacity, {
          toValue: 1,
          duration: 360,
          useNativeDriver: true,
        }),
        Animated.timing(topY, {
          toValue: 0,
          duration: 360,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(artOpacity, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.timing(artY, {
          toValue: 0,
          duration: 420,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.timing(footerY, {
          toValue: 0,
          duration: 380,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [artOpacity, artY, footerOpacity, footerY, topOpacity, topY]);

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
      triggerLightHaptic();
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
    triggerLightHaptic();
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
          paddingTop: Math.max(insets.top, 20) + 14,
          paddingBottom: Math.max(insets.bottom, 20) + 18,
        },
      ]}
    >
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />

      <Animated.View
        style={[
          styles.topBlock,
          { opacity: topOpacity, transform: [{ translateY: topY }] },
        ]}
      >
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>KB</Text>
          </View>
          <Text style={styles.brandText}>KantinBite</Text>
        </View>

        <Text style={styles.headline}>
          Kelola Kue &{'\n'}Setoran Kantin{'\n'}Jadi Rapi
        </Text>

        <Text style={styles.subtitle}>
          Catat belanja subuh, titipan kantin, kasir lapak, sampai cek laci sore
          dalam satu buku kas.
        </Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.illustrationStage,
          { opacity: artOpacity, transform: [{ translateY: artY }] },
        ]}
      >
        <Image
          source={EDITORIAL_ASSETS.welcomeEditorial}
          style={styles.illustration}
          resizeMode="contain"
          accessibilityLabel="Ilustrasi editorial pedagang mendorong troli jajanan pasar"
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.footerBlock,
          { opacity: footerOpacity, transform: [{ translateY: footerY }] },
        ]}
      >
        <PrimaryButton
          label="Mulai Usaha Baru"
          icon="arrow-right"
          variant="pandan"
          onPress={() => {
            triggerLightHaptic();
            navigation.navigate('ShopSetup');
          }}
          style={styles.ctaButton}
        />

        <View style={styles.linksRow}>
          <ScalePressable
            scaleTo={0.96}
            disabled={loadingDemo}
            onPress={handleTryDemo}
            accessibilityLabel="Lihat Contoh Toko"
          >
            <View style={styles.textLinkTouch}>
              <Text style={styles.demoLinkText}>
                {loadingDemo ? 'Membuka Contoh...' : 'Lihat Contoh Toko'}
              </Text>
            </View>
          </ScalePressable>

          {savedShops.length > 0 ? (
            <>
              <View style={styles.linkDivider} />
              <ScalePressable
                scaleTo={0.96}
                onPress={() => {
                  triggerLightHaptic();
                  setShopPickerVisible(true);
                }}
                accessibilityLabel={`Toko Tersimpan (${savedShops.length})`}
              >
                <View style={styles.textLinkTouch}>
                  <AppIcon name="store" size={14} color={COLORS.inkSecondary} />
                  <Text style={styles.savedLinkText}>
                    Toko Tersimpan ({savedShops.length})
                  </Text>
                </View>
              </ScalePressable>
            </>
          ) : null}
        </View>
      </Animated.View>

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
    marginTop: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  brandMark: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: {
    fontFamily: FONT.extraBold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkInverse,
    letterSpacing: -0.4,
  },
  brandText: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.25,
    color: COLORS.inkPrimary,
  },
  headline: {
    fontFamily: FONT.extraBold,
    fontSize: 33,
    lineHeight: 41,
    letterSpacing: -1,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.inkSecondary,
    marginTop: 12,
    maxWidth: 300,
  },
  illustrationStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  illustration: {
    width: '100%',
    height: '100%',
    maxHeight: 280,
  },
  footerBlock: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 6,
  },
  ctaButton: {
    minHeight: 54,
    minWidth: 248,
    paddingHorizontal: 28,
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  textLinkTouch: {
    minHeight: 44,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  demoLinkText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.accentPandan,
  },
  linkDivider: {
    width: 1,
    height: 14,
    backgroundColor: COLORS.borderStrong,
  },
  savedLinkText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
});
