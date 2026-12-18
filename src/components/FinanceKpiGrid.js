import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import {
  formatRupiah,
  formatRupiahCompact,
  isCompactedRupiah,
} from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { ScalePressable } from './UiPrimitives';

/**
 * FinanceKpiGrid — Grid KPI 2x2 tonal hidup untuk Laporan Laba.
 * Nominal besar diringkas rapi (jt / M) agar tidak pernah terpotong,
 * dan nominal penuh langsung tampil saat kartu diketuk.
 */
export const FinanceKpiGrid = ({
  totalIncome = 0,
  totalExpense = 0,
  netProfit = 0,
  txCount = 0,
}) => {
  const [expandedDetail, setExpandedDetail] = useState(null);

  const isPositiveNet = netProfit >= 0;
  const formattedNetCompact = isPositiveNet
    ? `+${formatRupiahCompact(netProfit)}`
    : `-${formatRupiahCompact(Math.abs(netProfit))}`;
  const formattedNetFull = isPositiveNet
    ? `+${formatRupiah(netProfit)}`
    : `-${formatRupiah(Math.abs(netProfit))}`;

  const handleToggleDetail = (label, fullText) => {
    triggerLightHaptic();
    setExpandedDetail((prev) =>
      prev && prev.label === label ? null : { label, fullText }
    );
  };

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        <View style={styles.tileCol}>
          <ScalePressable
            scaleTo={0.98}
            style={styles.tilePress}
            onPress={() =>
              handleToggleDetail('Pemasukan', `+${formatRupiah(totalIncome)}`)
            }
            accessibilityLabel={`Pemasukan ${formatRupiah(totalIncome)}`}
          >
            <View style={[styles.tile, { backgroundColor: COLORS.tileSage }]}>
              <Text style={styles.label}>Pemasukan</Text>
              <Text
                style={[styles.value, { color: COLORS.accentEmerald }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                +{formatRupiahCompact(totalIncome)}
              </Text>
              <Text style={styles.hint} numberOfLines={1}>
                {isCompactedRupiah(totalIncome)
                  ? 'Ketuk lihat penuh'
                  : 'Kasir & setoran kantin'}
              </Text>
            </View>
          </ScalePressable>
        </View>

        <View style={styles.tileCol}>
          <ScalePressable
            scaleTo={0.98}
            style={styles.tilePress}
            onPress={() =>
              handleToggleDetail(
                'Pengeluaran',
                totalExpense > 0 ? `-${formatRupiah(totalExpense)}` : 'Rp 0'
              )
            }
            accessibilityLabel={`Pengeluaran ${formatRupiah(totalExpense)}`}
          >
            <View style={[styles.tile, { backgroundColor: COLORS.tileRose }]}>
              <Text style={styles.label}>Pengeluaran</Text>
              <Text
                style={[
                  styles.value,
                  {
                    color:
                      totalExpense > 0 ? COLORS.accentDanger : COLORS.inkPrimary,
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {totalExpense > 0
                  ? `-${formatRupiahCompact(totalExpense)}`
                  : 'Rp 0'}
              </Text>
              <Text style={styles.hint} numberOfLines={1}>
                {isCompactedRupiah(totalExpense)
                  ? 'Ketuk lihat penuh'
                  : 'Belanja subuh & dapur'}
              </Text>
            </View>
          </ScalePressable>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.tileCol}>
          <ScalePressable
            scaleTo={0.98}
            style={styles.tilePress}
            onPress={() => handleToggleDetail('Untung Bersih', formattedNetFull)}
            accessibilityLabel={`Untung bersih ${formattedNetFull}`}
          >
            <View style={[styles.tile, { backgroundColor: COLORS.tileSand }]}>
              <Text style={styles.label}>Untung Bersih</Text>
              <Text
                style={[
                  styles.value,
                  {
                    color: isPositiveNet
                      ? COLORS.accentEmerald
                      : COLORS.accentDanger,
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {formattedNetCompact}
              </Text>
              <Text style={styles.hint} numberOfLines={1}>
                {isCompactedRupiah(netProfit)
                  ? 'Ketuk lihat penuh'
                  : 'Selisih masuk & keluar'}
              </Text>
            </View>
          </ScalePressable>
        </View>

        <View style={styles.tileCol}>
          <View style={[styles.tile, { backgroundColor: COLORS.tileLilac }]}>
            <Text style={styles.label}>Transaksi</Text>
            <Text
              style={styles.value}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {txCount} catatan
            </Text>
            <Text style={styles.hint} numberOfLines={1}>
              Catatan periode ini
            </Text>
          </View>
        </View>
      </View>

      {expandedDetail ? (
        <ScalePressable
          scaleTo={0.99}
          onPress={() => setExpandedDetail(null)}
          accessibilityLabel="Tutup nominal penuh"
        >
          <View style={styles.detailStrip}>
            <Text style={styles.detailLabel}>
              Nominal penuh {expandedDetail.label}
            </Text>
            <Text style={styles.detailValue}>{expandedDetail.fullText}</Text>
          </View>
        </ScalePressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  tileCol: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  tilePress: {
    flex: 1,
    width: '100%',
  },
  tile: {
    flex: 1,
    width: '100%',
    borderRadius: RADIUS.xl,
    padding: 15,
  },
  label: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  value: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    marginTop: 5,
    fontVariant: ['tabular-nums'],
  },
  hint: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
  },
  detailStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: COLORS.accentPandanSoft,
    borderWidth: 1,
    borderColor: COLORS.accentPandanBorder,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  detailLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  detailValue: {
    fontFamily: FONT.extraBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.accentPandan,
    fontVariant: ['tabular-nums'],
  },
});
