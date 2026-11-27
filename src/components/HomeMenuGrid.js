import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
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
 * HomeMenuGrid — Kartu putih bersih grid 4x2 (7 fitur utama + tombol ke-8 "Semua Menu").
 * Terinspirasi kejelasan tata letak DANA namun 100% selaras gaya bersih KantinBite 2.0.
 */
export const HomeMenuGrid = ({ onSelectRoute, onOpenAllMenu }) => {
  return (
    <View style={styles.card}>
      <View style={styles.grid}>
        {MENU_ITEMS.map((item) => (
          <ScalePressable
            key={item.key}
            scaleTo={0.92}
            onPress={() => {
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
                <MenuDuotoneIcon name={item.icon} size={34} />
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
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.base,
    ...SHADOWS.card,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
  },
  cellWrap: {
    width: '25%',
  },
  cellInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 4,
    minHeight: 74,
  },
  iconStage: {
    width: 44,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  cellLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
});
