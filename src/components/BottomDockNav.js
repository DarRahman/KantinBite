import React, { useEffect, useRef } from 'react';
import { View, Animated, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { COLORS, RADIUS } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

export const DOCK_TABS = [
  { key: 'Home', route: 'Dashboard', icon: 'home', label: 'Beranda' },
  { key: 'Consignment', route: 'Consignment', icon: 'store', label: 'Titip Kantin' },
  { key: 'Pos', route: 'Pos', icon: 'cashier', label: 'Kasir Lapak' },
  { key: 'Hpp', route: 'Hpp', icon: 'recipe', label: 'Resep dan HPP' },
  { key: 'Settings', route: 'Settings', icon: 'shop', label: 'Pengaturan Toko' },
];

export const TAB_ROUTE_TO_KEY = {
  Dashboard: 'Home',
  Consignment: 'Consignment',
  Pos: 'Pos',
  Hpp: 'Hpp',
  Settings: 'Settings',
};

const SLOT_SIZE = 50;
const SLOT_GAP = 8;
const SLOT_STRIDE = SLOT_SIZE + SLOT_GAP;

/**
 * BottomDockNav — Floating Pill Dock bergaya frosted glass transparan bersih di Android & iOS.
 * Menghindari elevation gelap di balik lapisan semi-transparan agar kaca tetap cerah & tajam,
 * dengan indikator lingkaran putih meluncur 60fps (useNativeDriver: true).
 */
export const BottomDockNav = ({ activeTab = 'Home', onSelectTab, navigation }) => {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12) + 6;
  const activeIndex = Math.max(
    0,
    DOCK_TABS.findIndex((t) => t.key === activeTab)
  );

  const slideAnim = useRef(new Animated.Value(activeIndex * SLOT_STRIDE)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: activeIndex * SLOT_STRIDE,
      useNativeDriver: true,
      damping: 18,
      stiffness: 220,
      mass: 0.85,
    }).start();
  }, [activeIndex, slideAnim]);

  const handlePress = (tab, targetIndex) => {
    if (targetIndex === activeIndex) return;
    const tabDirection = targetIndex > activeIndex ? 'right' : 'left';
    if (onSelectTab) {
      onSelectTab(tab.route, tabDirection);
    } else if (navigation) {
      navigation.navigate(tab.route, { tabDirection });
    }
  };

  return (
    <View style={[styles.outerWrap, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.pillFrame}>
        {/* Halo tepi luar lembut sebagai pengganti elevation kusam di Android */}
        <View style={styles.pillGlassShell}>
          <Svg
            pointerEvents="none"
            width="100%"
            height="100%"
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient id="dockGlassTop" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <Stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.62" />
                <Stop offset="100%" stopColor="#F1F2F6" stopOpacity="0.72" />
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

          {/* Garis kilau spekular tipis di sisi dalam atas */}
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
                  scaleTo={0.9}
                  onPress={() => handlePress(tab, idx)}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                >
                  <View style={styles.iconButton}>
                    <AppIcon
                      name={tab.icon}
                      size={21}
                      color={isActive ? COLORS.inkPrimary : '#525760'}
                      strokeWidth={isActive ? 2.2 : 1.85}
                      filled={isActive}
                    />
                  </View>
                </ScalePressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
  },
  pillFrame: {
    borderRadius: RADIUS.pill,
    padding: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.06)',
    ...Platform.select({
      ios: {
        shadowColor: '#121212',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 22,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  pillGlassShell: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.96)',
    paddingHorizontal: 8,
    paddingVertical: 7,
    overflow: 'hidden',
  },
  innerSpecHighlight: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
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
    width: SLOT_SIZE,
    height: SLOT_SIZE,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    borderWidth: 1,
    borderColor: 'rgba(18, 18, 18, 0.07)',
    ...Platform.select({
      ios: {
        shadowColor: '#121212',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  iconButton: {
    width: SLOT_SIZE,
    height: SLOT_SIZE,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
