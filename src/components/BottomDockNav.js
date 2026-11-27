import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOWS, TYPOGRAPHY } from '../theme/tokens';
import { AppIcon } from './AppIcon';

const TABS = [
  { key: 'Home', label: 'Beranda', icon: 'home', route: 'Dashboard' },
  { key: 'Consignment', label: 'Titip', icon: 'store', route: 'Consignment' },
  { key: 'Pos', label: 'Kasir', icon: 'cashier', route: 'Pos', isCenter: true },
  { key: 'Hpp', label: 'Resep', icon: 'recipe', route: 'Hpp' },
  { key: 'Settings', label: 'Toko', icon: 'shop', route: 'Settings' },
];

/**
 * BottomDockNav — Dock Navigasi Bawah 5 Tab Solid Putih (#FFFFFF)
 * - Menempel penuh di dasar layar dengan useSafeAreaInsets().bottom
 * - Palet tunggal Deep Pandan Forest (#115E48) + Warm Stone (#625C54)
 * - Tombol Kasir tengah menonjol bersih tanpa efek 3D kartun
 */
export const BottomDockNav = ({ activeTab = 'Home', navigation }) => {
  const insets = useSafeAreaInsets();

  const handlePress = (tab) => {
    if (!navigation || tab.key === activeTab) return;
    navigation.navigate(tab.route);
  };

  return (
    <View
      style={[
        styles.dock,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;

        if (tab.isCenter) {
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.85}
              onPress={() => handlePress(tab)}
              style={styles.centerSlot}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <View style={[styles.centerPill, isActive && styles.centerPillActive]}>
                <AppIcon name={tab.icon} size={20} color={COLORS.white} strokeWidth={2} />
                <Text style={styles.centerLabel}>{tab.label}</Text>
              </View>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.75}
            onPress={() => handlePress(tab)}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
          >
            <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
              <AppIcon
                name={tab.icon}
                size={20}
                color={isActive ? COLORS.brandPrimary : COLORS.inkSecondary}
                filled={isActive}
              />
            </View>
            <Text
              style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderHairline,
    paddingTop: 8,
    paddingHorizontal: 8,
    ...SHADOWS.dock,
  },
  tabItem: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconPill: {
    width: 44,
    height: 28,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: COLORS.surfacePandanSoft,
  },
  tabLabel: {
    ...TYPOGRAPHY.label,
    fontWeight: '500',
    color: COLORS.inkSecondary,
  },
  tabLabelActive: {
    color: COLORS.brandPrimary,
    fontWeight: '700',
  },
  centerSlot: {
    flex: 1.15,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brandPrimary,
  },
  centerPillActive: {
    backgroundColor: COLORS.inkPrimary,
  },
  centerLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.white,
    fontWeight: '700',
  },
});
