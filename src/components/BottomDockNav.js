import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { COLORS, FONT } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

export const DOCK_TABS = [
  { key: 'Home', route: 'Dashboard', icon: 'home', label: 'Beranda' },
  { key: 'Consignment', route: 'Consignment', icon: 'store', label: 'Titip' },
  { key: 'Pos', route: 'Pos', icon: 'cashier', label: 'Kasir' },
  { key: 'Hpp', route: 'Hpp', icon: 'recipe', label: 'Resep' },
  { key: 'Settings', route: 'Settings', icon: 'shop', label: 'Toko' },
];

export const TAB_ROUTE_TO_KEY = {
  Dashboard: 'Home',
  Consignment: 'Consignment',
  Pos: 'Pos',
  Hpp: 'Hpp',
  Settings: 'Settings',
};

const SLOT_WIDTH = 62;
const SLOT_HEIGHT = 50;
const SLOT_GAP = 2;
const SLOT_STRIDE = SLOT_WIDTH + SLOT_GAP;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * BottomDockNav — Floating Pill Dock mengambang ramping dengan jarak tepi lega di 360dp,
 * indikator tint Deep Pandan (#115E48), siluet ikon aktif terisi, serta animasi pegas halus.
 */
export const BottomDockNav = ({ activeTab = 'Home', onSelectTab, navigation }) => {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 10) + 8;
  const activeIndex = Math.max(
    0,
    DOCK_TABS.findIndex((t) => t.key === activeTab)
  );

  const slideAnim = useRef(new Animated.Value(activeIndex * SLOT_STRIDE)).current;
  const iconPopAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const targetX = activeIndex * SLOT_STRIDE;
    Animated.spring(slideAnim, {
      toValue: targetX,
      tension: 120,
      friction: 14,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();

    iconPopAnim.setValue(0.86);
    Animated.spring(iconPopAnim, {
      toValue: 1,
      tension: 170,
      friction: 10,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [activeIndex, slideAnim, iconPopAnim]);

  const handlePress = (tab, targetIndex) => {
    if (targetIndex === activeIndex) return;
    triggerLightHaptic();
    Animated.spring(slideAnim, {
      toValue: targetIndex * SLOT_STRIDE,
      tension: 120,
      friction: 14,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
    const tabDirection = targetIndex > activeIndex ? 'right' : 'left';
    if (onSelectTab) {
      onSelectTab(tab.route, tabDirection);
    } else if (navigation) {
      navigation.navigate(tab.route, { tabDirection });
    }
  };

  const backdropHeight = bottomOffset + 76;

  return (
    <>
      <View
        pointerEvents="none"
        style={[styles.bottomBackdrop, { height: backdropHeight }]}
      >
        <Svg width="100%" height="100%" pointerEvents="none">
          <Defs>
            <LinearGradient id="dockScreenFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={COLORS.bgCanvas} stopOpacity="0" />
              <Stop offset="40%" stopColor={COLORS.bgCanvas} stopOpacity="0.76" />
              <Stop offset="76%" stopColor={COLORS.bgCanvas} stopOpacity="0.96" />
              <Stop offset="100%" stopColor={COLORS.bgCanvas} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#dockScreenFade)" />
        </Svg>
      </View>

      <View style={[styles.outerWrap, { bottom: bottomOffset }]} pointerEvents="box-none">
        <View style={styles.pillFrame}>
          <View style={styles.pillGlassShell}>
            <Svg
              pointerEvents="none"
              width="100%"
              height="100%"
              style={StyleSheet.absoluteFill}
            >
              <Defs>
                <LinearGradient id="dockGlassTop" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                  <Stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.94" />
                  <Stop offset="100%" stopColor="#F5F7F6" stopOpacity="0.96" />
                </LinearGradient>
              </Defs>
              <Rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="url(#dockGlassTop)"
              />
            </Svg>

            <View pointerEvents="none" style={styles.innerSpecHighlight} />

            <View style={styles.trackRow}>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.slidingIndicator,
                  { transform: [{ translateX: slideAnim }] },
                ]}
              />

              {DOCK_TABS.map((tab, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <ScalePressable
                    key={tab.key}
                    scaleTo={0.92}
                    onPress={() => handlePress(tab, idx)}
                    accessibilityRole="tab"
                    accessibilityLabel={tab.label}
                  >
                    <View style={styles.tabSlot}>
                      <Animated.View
                        style={
                          isActive
                            ? { transform: [{ scale: iconPopAnim }] }
                            : undefined
                        }
                      >
                        <AppIcon
                          name={tab.icon}
                          size={19}
                          color={isActive ? COLORS.accentPandan : '#666B74'}
                          strokeWidth={isActive ? 2.15 : 1.8}
                          filled={isActive}
                        />
                      </Animated.View>
                      <Text
                        style={[
                          styles.tabLabel,
                          isActive && styles.tabLabelActive,
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.85}
                      >
                        {tab.label}
                      </Text>
                    </View>
                  </ScalePressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  bottomBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 45,
  },
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
  },
  pillFrame: {
    borderRadius: 30,
    padding: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.06)',
    ...Platform.select({
      ios: {
        shadowColor: '#121212',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.13,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
      web: {
        boxShadow: '0px 10px 26px rgba(18, 18, 18, 0.12)',
      },
    }),
  },
  pillGlassShell: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 29,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.99)',
    paddingHorizontal: 5,
    paddingVertical: 5,
    overflow: 'hidden',
  },
  innerSpecHighlight: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SLOT_GAP,
    position: 'relative',
  },
  slidingIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SLOT_WIDTH,
    height: SLOT_HEIGHT,
    borderRadius: 22,
    backgroundColor: 'rgba(17, 94, 72, 0.12)',
  },
  tabSlot: {
    width: SLOT_WIDTH,
    height: SLOT_HEIGHT,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: -0.3,
    paddingHorizontal: 2,
    textAlign: 'center',
    color: '#666B74',
  },
  tabLabelActive: {
    fontFamily: FONT.bold,
    color: COLORS.accentPandan,
  },
});
