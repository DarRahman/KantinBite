import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { EDITORIAL_ASSETS } from '../assets';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { EmptyStateView, ScalePressable } from './UiPrimitives';

/**
 * GlobalSearchResults — Menampilkan hasil pencarian instan terkelompok untuk Kue & Mitra Kantin.
 */
export const GlobalSearchResults = ({
  query,
  products = [],
  canteens = [],
  onReset,
  onPressProduct,
  onPressCanteen,
}) => {
  if (products.length === 0 && canteens.length === 0) {
    return (
      <View style={styles.wrap}>
        <EmptyStateView
          imageSource={EDITORIAL_ASSETS.emptySearch}
          title="Belum ada yang cocok"
          description={`Tidak ditemukan kue atau kantin dengan kata "${query}".`}
          actionLabel="Reset Pencarian"
          onAction={onReset}
        />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {products.length > 0 ? (
        <View style={styles.listCard}>
          <Text style={styles.groupLabel}>Kue & Resep</Text>
          {products.map((item, idx) => (
            <ScalePressable
              key={item.id}
              scaleTo={0.98}
              onPress={() => onPressProduct(item)}
            >
              <View
                style={[
                  styles.row,
                  idx < products.length - 1 && styles.rowDivider,
                ]}
              >
                <SnackThumbnail
                  icon={item.icon || item.type}
                  customImageUri={item.customImageUri}
                  size={50}
                  borderRadius={14}
                />
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{item.name}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {item.category} • Stok {item.stock} pcs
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
      ) : null}

      {canteens.length > 0 ? (
        <View style={styles.listCard}>
          <Text style={styles.groupLabel}>Mitra Kantin</Text>
          {canteens.map((c, idx) => (
            <ScalePressable
              key={c.id}
              scaleTo={0.98}
              onPress={() => onPressCanteen(c)}
            >
              <View
                style={[
                  styles.row,
                  idx < canteens.length - 1 && styles.rowDivider,
                ]}
              >
                <View style={styles.canteenIconWrap}>
                  <AppIcon name="store" size={18} color={COLORS.inkPrimary} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{c.name}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {c.pic} • {c.dropSchedule}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.canteenStatus,
                    {
                      color:
                        c.debt > 0 ? COLORS.accentDanger : COLORS.accentEmerald,
                    },
                  ]}
                >
                  {c.debt > 0 ? formatRupiah(c.debt) : 'Lancar'}
                </Text>
              </View>
            </ScalePressable>
          ))}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
    marginTop: 4,
  },
  listCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    paddingVertical: 4,
    ...SHADOWS.card,
  },
  groupLabel: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    paddingTop: 12,
    paddingBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 11,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  canteenIconWrap: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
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
  canteenStatus: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
    flexShrink: 0,
  },
});
