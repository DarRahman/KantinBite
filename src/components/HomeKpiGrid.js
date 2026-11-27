import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * HomeKpiGrid — Grid Metrik 2x2 tonal hidup ala Sales Management.
 */
export const HomeKpiGrid = ({
  incomeToday = 0,
  expenseToday = 0,
  totalSold = 0,
  totalDropped = 0,
  sellThroughPct = 0,
  totalDebt = 0,
  debtCount = 0,
  onSelectRoute,
}) => (
  <View style={styles.grid}>
    <ScalePressable
      onPress={() => onSelectRoute('FinanceReport')}
      scaleTo={0.96}
      style={styles.cellWrap}
      accessibilityLabel="Masuk hari ini"
    >
      <View style={[styles.tile, { backgroundColor: COLORS.tileSage }]}>
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <AppIcon name="arrow-down-left" size={16} color={COLORS.accentEmerald} />
          </View>
          <Text style={styles.label}>Masuk Hari Ini</Text>
        </View>
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {formatRupiah(incomeToday)}
        </Text>
        <Text style={styles.sub}>Kasir & setoran</Text>
      </View>
    </ScalePressable>

    <ScalePressable
      onPress={() => onSelectRoute('MarketShopping')}
      scaleTo={0.96}
      style={styles.cellWrap}
      accessibilityLabel="Belanja subuh"
    >
      <View style={[styles.tile, { backgroundColor: COLORS.tileRose }]}>
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <AppIcon name="shopping-basket" size={16} color={COLORS.accentDanger} />
          </View>
          <Text style={styles.label}>Belanja Subuh</Text>
        </View>
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {formatRupiah(expenseToday)}
        </Text>
        <Text style={styles.sub}>Modal pasar pagi</Text>
      </View>
    </ScalePressable>

    <ScalePressable
      onPress={() => onSelectRoute('Consignment')}
      scaleTo={0.96}
      style={styles.cellWrap}
      accessibilityLabel="Kue laku hari ini"
    >
      <View style={[styles.tile, { backgroundColor: COLORS.tileSand }]}>
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <AppIcon name="trending-up" size={16} color={COLORS.accentPandan} />
          </View>
          <Text style={styles.label}>Kue Laku</Text>
        </View>
        <View style={styles.inlineRow}>
          <Text style={styles.value}>{totalSold} pcs</Text>
          <View style={styles.pctChip}>
            <Text style={styles.pctText}>{sellThroughPct}%</Text>
          </View>
        </View>
        <Text style={styles.sub}>Dari {totalDropped} titip pagi</Text>
      </View>
    </ScalePressable>

    <ScalePressable
      onPress={() => onSelectRoute('DebtLedger')}
      scaleTo={0.96}
      style={styles.cellWrap}
      accessibilityLabel="Piutang kantin"
    >
      <View style={[styles.tile, { backgroundColor: COLORS.tileLilac }]}>
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <AppIcon name="file-text" size={16} color={COLORS.inkPrimary} />
          </View>
          <Text style={styles.label}>Piutang Kantin</Text>
        </View>
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {formatRupiah(totalDebt)}
        </Text>
        <Text style={styles.sub}>
          {debtCount > 0 ? `${debtCount} gerai belum setor` : 'Semua sudah lunas'}
        </Text>
      </View>
    </ScalePressable>
  </View>
);

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 14,
  },
  cellWrap: {
    width: '48%',
  },
  tile: {
    borderRadius: RADIUS.xl,
    padding: 15,
    justifyContent: 'space-between',
    minHeight: 116,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  value: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.4,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  pctChip: {
    backgroundColor: COLORS.accentEmeraldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  pctText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
  },
  sub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
  },
});
