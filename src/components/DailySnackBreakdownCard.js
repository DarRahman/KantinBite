import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';

/**
 * DailySnackBreakdownCard — Rincian kue terjual pada tanggal terpilih di Kalender Laporan.
 * Menampilkan nama jajanan, total pcs laku, dan pemisahan jumlah Kasir vs Titip Kantin.
 */
export const DailySnackBreakdownCard = ({ items = [], totalPcs = 0 }) => (
  <View style={styles.card}>
    <View style={styles.headRow}>
      <Text style={styles.headTitle}>Rincian Kue Laku</Text>
      <Text style={styles.headCount}>{totalPcs} pcs terjual</Text>
    </View>

    {items.length === 0 ? (
      <Text style={styles.emptyText}>
        Belum ada rincian kue terjual pada tanggal ini.
      </Text>
    ) : (
      items.map((snack, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <View
            key={snack.name}
            style={[styles.row, !isLast && styles.rowDivider]}
          >
            <View style={styles.left}>
              <Text style={styles.name} numberOfLines={1}>
                {snack.name}
              </Text>
              <View style={styles.channelRow}>
                {snack.posQty > 0 ? (
                  <View style={styles.tagPos}>
                    <Text style={styles.tagPosText}>Kasir {snack.posQty}</Text>
                  </View>
                ) : null}
                {snack.consignmentQty > 0 ? (
                  <View style={styles.tagTitip}>
                    <Text style={styles.tagTitipText}>
                      Titip {snack.consignmentQty}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
            <Text style={styles.totalQty}>{snack.totalQty} pcs</Text>
          </View>
        );
      })
    )}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  headCount: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentPandan,
    fontVariant: ['tabular-nums'],
  },
  emptyText: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSecondary,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 10,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  left: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  channelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagPos: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandanSoft,
  },
  tagPosText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentPandan,
    fontVariant: ['tabular-nums'],
  },
  tagTitip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tileSand,
  },
  tagTitipText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  totalQty: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
});
