import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { COLORS, RADIUS, SHADOWS } from '../theme/tokens';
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
 * BottomDockNav — Floating Pill Dock bergaya frosted glass transparan halus dengan
 * indikator lingkaran putih meluncur 60fps (useNativeDriver: true) untuk 5 tab utama.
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
      <View style={styles.pillShadowWrap}>
        <View style={styles.pillGlassShell}>
          {/* Lapisan kilau kaca buram (frosted glass) ringan & stabil di Android */}
          <Svg
            pointerEvents="none"
            width="100%"
            height="100%"
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient id="dockGlassSheen" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <Stop offset="48%" stopColor="#F5F5F8" stopOpacity="0.24" />
                <Stop offset="100%" stopColor="#E4E4EC" stopOpacity="0.32" />
              </LinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#dockGlassSheen)"
            />
          </Svg>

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
                      color={isActive ? COLORS.inkPrimary : '#4B4F56'}
                      strokeWidth={isActive ? 2.15 : 1.85}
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
  pillShadowWrap: {
    borderRadius: RADIUS.pill,
    shadowColor: '#121212',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.11,
    shadowRadius: 24,
    elevation: 8,
  },
  pillGlassShell: {
    backgroundColor: 'rgba(245, 245, 249, 0.78)',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 8,
    paddingVertical: 7,
    overflow: 'hidden',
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
    backgroundColor: COLORS.pillActiveBg,
    borderWidth: 0.75,
    borderColor: 'rgba(18, 18, 18, 0.05)',
    ...SHADOWS.pillActive,
  },
  iconButton: {
    width: SLOT_SIZE,
    height: SLOT_SIZE,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
