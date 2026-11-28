import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

/**
 * FinanceKpiGrid — Grid KPI 2×2 tonal hidup ala Sales Management untuk Laporan Laba.
 * Menampilkan Pemasukan (hijau), Pengeluaran (merah), Untung Bersih, dan Jumlah Transaksi.
 */
export const FinanceKpiGrid = ({
  totalIncome = 0,
  totalExpense = 0,
  netProfit = 0,
  txCount = 0,
}) => {
  const isPositiveNet = netProfit >= 0;
  const formattedNet = isPositiveNet
    ? `+${formatRupiah(netProfit)}`
    : `-${formatRupiah(Math.abs(netProfit))}`;

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        <View style={[styles.tile, { backgroundColor: COLORS.tileSage }]}>
          <Text style={styles.label}>Pemasukan</Text>
          <Text
            style={[styles.value, { color: COLORS.accentEmerald }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            +{formatRupiah(totalIncome)}
          </Text>
          <Text style={styles.hint} numberOfLines={1}>
            Kasir & setoran kantin
          </Text>
        </View>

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
            minimumFontScale={0.8}
          >
            {totalExpense > 0 ? `-${formatRupiah(totalExpense)}` : 'Rp 0'}
          </Text>
          <Text style={styles.hint} numberOfLines={1}>
            Belanja subuh & dapur
          </Text>
        </View>
      </View>

      <View style={styles.row}>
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
            minimumFontScale={0.8}
          >
            {formattedNet}
          </Text>
          <Text style={styles.hint} numberOfLines={1}>
            Selisih masuk & keluar
          </Text>
        </View>

        <View style={[styles.tile, { backgroundColor: COLORS.tileLilac }]}>
          <Text style={styles.label}>Transaksi</Text>
          <Text style={styles.value} numberOfLines={1}>
            {txCount} catatan
          </Text>
          <Text style={styles.hint} numberOfLines={1}>
            Periode terpilih
          </Text>
        </View>
      </View>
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
  tile: {
    flex: 1,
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
});
