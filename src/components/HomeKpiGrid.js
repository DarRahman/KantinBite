import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import {
  formatRupiah,
  formatRupiahCompact,
  isCompactedRupiah,
} from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * HomeKpiGrid — Grid Metrik 2x2 tonal lembut anti-terpotong (...).
 * Nominal besar diringkas rapi (Rp 12,5 jt / Rp 1,11 M) dengan detail nominal penuh saat diketuk.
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
}) => {
  const [expandedDetail, setExpandedDetail] = useState(null);

  const handleTilePress = ({ key, label, amount, route }) => {
    triggerLightHaptic();
    if (isCompactedRupiah(amount)) {
      if (expandedDetail?.key === key) {
        setExpandedDetail(null);
        onSelectRoute(route);
      } else {
        setExpandedDetail({ key, label, amount, route });
      }
      return;
    }
    setExpandedDetail(null);
    onSelectRoute(route);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        <View style={styles.row}>
          <View style={styles.cellCol}>
            <ScalePressable
              onPress={() =>
                handleTilePress({
                  key: 'income',
                  label: 'Masuk Hari Ini',
                  amount: incomeToday,
                  route: 'FinanceReport',
                })
              }
              scaleTo={0.96}
              style={styles.cellPress}
              accessibilityLabel="Masuk hari ini"
            >
              <View style={[styles.tile, { backgroundColor: COLORS.tileSage }]}>
                <View style={styles.topRow}>
                  <View style={styles.iconCircle}>
                    <AppIcon name="arrow-down-left" size={16} color={COLORS.accentEmerald} />
                  </View>
                  <Text style={styles.label} numberOfLines={2}>
                    Masuk Hari Ini
                  </Text>
                </View>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.72}
                >
                  {formatRupiahCompact(incomeToday)}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  Kasir & setoran
                </Text>
              </View>
            </ScalePressable>
          </View>

          <View style={styles.cellCol}>
            <ScalePressable
              onPress={() =>
                handleTilePress({
                  key: 'expense',
                  label: 'Belanja Subuh',
                  amount: expenseToday,
                  route: 'MarketShopping',
                })
              }
              scaleTo={0.96}
              style={styles.cellPress}
              accessibilityLabel="Belanja subuh"
            >
              <View style={[styles.tile, { backgroundColor: COLORS.tileRose }]}>
                <View style={styles.topRow}>
                  <View style={styles.iconCircle}>
                    <AppIcon name="shopping-basket" size={16} color={COLORS.accentDanger} />
                  </View>
                  <Text style={styles.label} numberOfLines={2}>
                    Belanja Subuh
                  </Text>
                </View>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.72}
                >
                  {formatRupiahCompact(expenseToday)}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  Modal pasar pagi
                </Text>
              </View>
            </ScalePressable>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.cellCol}>
            <ScalePressable
              onPress={() => {
                triggerLightHaptic();
                setExpandedDetail(null);
                onSelectRoute('Consignment');
              }}
              scaleTo={0.96}
              style={styles.cellPress}
              accessibilityLabel="Kue laku hari ini"
            >
              <View style={[styles.tile, { backgroundColor: COLORS.tileSand }]}>
                <View style={styles.topRow}>
                  <View style={styles.iconCircle}>
                    <AppIcon name="trending-up" size={16} color={COLORS.inkPrimary} />
                  </View>
                  <Text style={styles.label} numberOfLines={2}>
                    Kue Laku
                  </Text>
                </View>
                <View style={styles.inlineRow}>
                  <Text
                    style={styles.value}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.78}
                  >
                    {totalSold} pcs
                  </Text>
                  <View style={styles.pctChip}>
                    <Text style={styles.pctText}>{sellThroughPct}%</Text>
                  </View>
                </View>
                <Text style={styles.sub} numberOfLines={1}>
                  Dari {totalDropped} titip pagi
                </Text>
              </View>
            </ScalePressable>
          </View>

          <View style={styles.cellCol}>
            <ScalePressable
              onPress={() =>
                handleTilePress({
                  key: 'debt',
                  label: 'Piutang Kantin',
                  amount: totalDebt,
                  route: 'DebtLedger',
                })
              }
              scaleTo={0.96}
              style={styles.cellPress}
              accessibilityLabel="Piutang kantin"
            >
              <View style={[styles.tile, { backgroundColor: COLORS.tileLilac }]}>
                <View style={styles.topRow}>
                  <View style={styles.iconCircle}>
                    <AppIcon name="file-text" size={16} color={COLORS.inkPrimary} />
                  </View>
                  <Text style={styles.label} numberOfLines={2}>
                    Piutang Kantin
                  </Text>
                </View>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.72}
                >
                  {formatRupiahCompact(totalDebt)}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {debtCount > 0 ? `${debtCount} gerai belum setor` : 'Semua sudah lunas'}
                </Text>
              </View>
            </ScalePressable>
          </View>
        </View>
      </View>

      {expandedDetail ? (
        <View style={styles.detailStrip}>
          <View style={styles.detailTextCol}>
            <Text style={styles.detailLabel}>Nominal penuh {expandedDetail.label}</Text>
            <Text style={styles.detailAmount}>{formatRupiah(expandedDetail.amount)}</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              const target = expandedDetail.route;
              setExpandedDetail(null);
              onSelectRoute(target);
            }}
            style={styles.detailOpenBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.detailOpenText}>Buka</Text>
            <AppIcon name="chevron-right" size={14} color={COLORS.inkInverse} />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginTop: 14,
  },
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  cellCol: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  cellPress: {
    flex: 1,
    width: '100%',
  },
  tile: {
    flex: 1,
    width: '100%',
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
    backgroundColor: COLORS.badgeMint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  pctText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  sub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
  },
  detailStrip: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgPure,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  detailTextCol: {
    flex: 1,
  },
  detailLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  detailAmount: {
    fontFamily: FONT.extraBold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  detailOpenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: COLORS.accentPandan,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  detailOpenText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
});
