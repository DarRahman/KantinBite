import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOWS } from '../theme/tokens';
import { AppIcon } from './AppIcon';

const DOCK_TABS = [
  { key: 'Home', route: 'Dashboard', icon: 'home', label: 'Beranda' },
  { key: 'Consignment', route: 'Consignment', icon: 'store', label: 'Titip Kantin' },
  { key: 'Pos', route: 'Pos', icon: 'cashier', label: 'Kasir Lapak' },
  { key: 'Hpp', route: 'Hpp', icon: 'recipe', label: 'Resep dan HPP' },
  { key: 'Settings', route: 'Settings', icon: 'shop', label: 'Pengaturan Toko' },
];

/**
 * BottomDockNav — Floating Pill Dock melayang khusus ikon (terinspirasi Sales Management)
 * Ramping, proporsional, tanpa teks label dan tanpa tombol tengah lonjong gendut.
 */
export const BottomDockNav = ({ activeTab = 'Home', navigation }) => {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12) + 6;

  return (
    <View style={[styles.outerWrap, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.pillContainer}>
        {DOCK_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => {
                if (!isActive && navigation) {
                  navigation.navigate(tab.route);
                }
              }}
              activeOpacity={0.8}
              style={[styles.iconButton, isActive && styles.iconButtonActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <AppIcon
                name={tab.icon}
                size={21}
                color={isActive ? COLORS.inkPrimary : COLORS.inkSecondary}
                strokeWidth={isActive ? 2.15 : 1.85}
                filled={isActive}
              />
            </TouchableOpacity>
          );
        })}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.pillDockBg,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 7,
    gap: 8,
    ...SHADOWS.floating,
  },
  iconButton: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: {
    backgroundColor: COLORS.pillActiveBg,
    ...SHADOWS.pillActive,
  },
});
