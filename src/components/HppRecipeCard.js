import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable } from './UiPrimitives';

/**
 * HppRecipeCard — Kartu katalog resep & modal HPP bergaya bersih Sogee POS.
 * Menampilkan foto studio, Modal HPP, Potongan Kantin, Harga Jual, dan Untung Bersih sejajar.
 */
export const HppRecipeCard = ({ item, onPress }) => {
  const unitHpp = Math.round(Number(item.unitHpp ?? item.cost) || 0);
  const canteenCut = Math.round(Number(item.canteenCut) || 0);
  const sellPrice = Math.round(Number(item.price ?? item.retailPrice) || 0);
  const netProfit = Math.round(sellPrice - unitHpp - canteenCut);
  const isProfitable = netProfit >= 0;
  const portions = Math.max(1, Number(item.batchPortions) || 1);

  return (
    <ScalePressable
      scaleTo={0.98}
      onPress={() => onPress && onPress(item)}
      accessibilityLabel={`Edit resep ${item.name}`}
    >
      <View style={styles.card}>
        <View style={styles.topRow}>
          <SnackThumbnail
            icon={item.icon || item.type}
            customImageUri={item.customImageUri}
            size={56}
            borderRadius={15}
          />
          <View style={styles.titleBlock}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.category || 'Jajanan Pasar'} ({portions} pcs/adonan)
            </Text>
          </View>
          <View style={styles.editCircle}>
            <AppIcon name="chevron-right" size={18} color={COLORS.inkPrimary} />
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
              Modal
            </Text>
            <Text style={styles.metricVal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76}>
              {formatRupiah(unitHpp)}
            </Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Text style={styles.metricLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
              Potongan
            </Text>
            <Text style={styles.metricVal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76}>
              {formatRupiah(canteenCut)}
            </Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Text style={styles.metricLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
              Jual
            </Text>
            <Text style={styles.metricVal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76}>
              {formatRupiah(sellPrice)}
            </Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Text style={styles.metricLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
              Untung
            </Text>
            <Text
              style={[
                styles.metricVal,
                {
                  color: isProfitable
                    ? COLORS.accentEmerald
                    : COLORS.accentDanger,
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.76}
            >
              {isProfitable ? '+' : '-'}
              {formatRupiah(Math.abs(netProfit))}
            </Text>
          </View>
        </View>
      </View>
    </ScalePressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 14,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 13,
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  meta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  editCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 26,
    backgroundColor: COLORS.borderStrong,
  },
  metricLabel: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  metricVal: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkPrimary,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
});
