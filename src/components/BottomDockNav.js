import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
 * BottomDockNav — Floating Pill Dock melayang khusus ikon dengan animasi spring sliding indicator 60fps.
 * Dirancang tetap terpasang (persistent) di tingkat root navigator agar lingkaran putih aktif
 * meluncur mulus kiri/kanan saat berpindah antar 5 tab utama.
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
      <View style={styles.pillContainer}>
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
                    color={isActive ? COLORS.inkPrimary : COLORS.inkSecondary}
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
  pillContainer: {
    backgroundColor: COLORS.pillDockBg,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 7,
    ...SHADOWS.floating,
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
