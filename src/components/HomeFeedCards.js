import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable, SectionHeader } from './UiPrimitives';

/**
 * SnackShowcaseSection — Etalase Jajanan Pagi bergaya vertikal bersih ala Sogee POS
 * dengan foto studio kuliner dan ruang teks lega tanpa terpotong di 360dp.
 */
export const SnackShowcaseSection = ({ products = [], onPressAll, onPressItem }) => (
  <View style={styles.sectionBlock}>
    <SectionHeader
      title="Etalase Jajanan Pagi"
      subtitle="Harga jual & untung bersih per kue"
      actionLabel="Semua"
      onAction={onPressAll}
    />

    <View style={styles.listCard}>
      {products.slice(0, 4).map((item, idx, arr) => (
        <ScalePressable
          key={item.id}
          scaleTo={0.98}
          onPress={() => onPressItem(item)}
        >
          <View
            style={[
              styles.productRow,
              idx < arr.length - 1 && styles.rowDivider,
            ]}
          >
            <SnackThumbnail
              icon={item.icon || item.type}
              customImageUri={item.customImageUri}
              size={54}
              borderRadius={15}
            />
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>{item.name}</Text>
              <Text style={styles.rowSub} numberOfLines={1}>
                {item.category} • Sisa {item.stock} pcs
              </Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.rowPrice}>{formatRupiah(item.price)}</Text>
              <Text style={styles.rowProfit}>
                +{formatRupiah(item.netProfit)}/pcs
              </Text>
            </View>
          </View>
        </ScalePressable>
      ))}
    </View>
  </View>
);

/**
 * RecentCashflowSection — Catatan Kas Terbaru dengan pemasukan hijau (+Rp) & pengeluaran merah (-Rp).
 */
export const RecentCashflowSection = ({ activities = [], onPressAll }) => (
  <View style={styles.sectionBlock}>
    <SectionHeader
      title="Catatan Kas Terbaru"
      actionLabel="Riwayat"
      onAction={onPressAll}
    />

    <View style={styles.listCard}>
      {activities.slice(0, 4).map((act, idx, arr) => {
        const isIncome = act.type === 'income';
        return (
          <View
            key={act.id}
            style={[
              styles.activityRow,
              idx < arr.length - 1 && styles.rowDivider,
            ]}
          >
            <View
              style={[
                styles.activityIcon,
                {
                  backgroundColor: isIncome ? COLORS.tileSage : COLORS.tileRose,
                },
              ]}
            >
              <AppIcon
                name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
                size={17}
                color={isIncome ? COLORS.accentEmerald : COLORS.accentDanger}
              />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>{act.title}</Text>
              <Text style={styles.rowSub} numberOfLines={1}>
                {act.subtitle} • {act.time}
              </Text>
            </View>
            <Text
              style={[
                styles.activityAmount,
                {
                  color: isIncome ? COLORS.accentEmerald : COLORS.accentDanger,
                },
              ]}
            >
              {isIncome ? '+' : '-'}
              {formatRupiah(act.amount)}
            </Text>
          </View>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  sectionBlock: {
    marginTop: 20,
  },
  listCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    paddingVertical: 4,
    ...SHADOWS.card,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 11,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  rowBody: {
    flex: 1,
    paddingRight: 4,
  },
  rowTitle: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  rowSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  rowRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  rowPrice: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  rowProfit: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  activityAmount: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
    flexShrink: 0,
  },
});
