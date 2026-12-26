import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { MenuDuotoneIcon } from './MenuDuotoneIcon';
import { ScalePressable } from './UiPrimitives';

const MENU_ITEMS = [
  { key: 'Pos', label: 'Kasir\nLapak', icon: 'kasir' },
  { key: 'Consignment', label: 'Titip\nKantin', icon: 'titip' },
  { key: 'MarketShopping', label: 'Belanja\nSubuh', icon: 'belanja' },
  { key: 'Hpp', label: 'Hitung\nHPP', icon: 'hpp' },
  { key: 'Stock', label: 'Gudang\nStok', icon: 'stok' },
  { key: 'DebtLedger', label: 'Buku\nPiutang', icon: 'piutang' },
  { key: 'FinanceReport', label: 'Laporan\nLaba', icon: 'laporan' },
  { key: 'ALL_MENU', label: 'Semua\nMenu', icon: 'semua' },
];

/**
 * HomeMenuGrid — Grid 4x2 bersih di atas kartu putih tipis agar kontras lega
 * di atas kanvas #F7F7F9, tetap memakai ikon garis monokrom Charcoal (#121212).
 */
export const HomeMenuGrid = ({ onSelectRoute, onOpenAllMenu }) => {
  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {MENU_ITEMS.map((item) => (
          <ScalePressable
            key={item.key}
            scaleTo={0.92}
            onPress={() => {
              triggerLightHaptic();
              if (item.key === 'ALL_MENU') {
                onOpenAllMenu && onOpenAllMenu();
              } else {
                onSelectRoute && onSelectRoute(item.key);
              }
            }}
            style={styles.cellWrap}
            accessibilityLabel={item.label.replace('\n', ' ')}
          >
            <View style={styles.cellInner}>
              <View style={styles.iconStage}>
                <MenuDuotoneIcon name={item.icon} size={22} containerSize={48} />
              </View>
              <Text style={styles.cellLabel} numberOfLines={2}>
                {item.label}
              </Text>
            </View>
          </ScalePressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xs,
    ...SHADOWS.card,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  cellWrap: {
    width: '25%',
  },
  cellInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 4,
    minHeight: 82,
  },
  iconStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  cellLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
});
