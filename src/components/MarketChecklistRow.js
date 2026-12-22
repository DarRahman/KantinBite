import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * MarketChecklistRow — Satu baris item daftar Belanja Subuh dengan centang interaktif,
 * perkiraan biaya tabular-nums, dan tombol hapus netral berikon merah.
 */
export const MarketChecklistRow = ({ item, isLast = false, onToggle, onDelete }) => (
  <View style={[styles.itemRow, !isLast && styles.itemDivider]}>
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onToggle && onToggle(item.id)}
      style={styles.itemMainTouch}
      accessibilityLabel={`Centang ${item.name}`}
    >
      <View
        style={[
          styles.checkCircle,
          item.checked && styles.checkCircleActive,
        ]}
      >
        {item.checked ? (
          <AppIcon name="check" size={14} color={COLORS.inkInverse} />
        ) : null}
      </View>

      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.itemMeta} numberOfLines={1}>
          {item.qtyNeeded} ({item.note || 'Belanja pasar'})
        </Text>
      </View>

      <Text
        style={[
          styles.itemCost,
          item.checked && { color: COLORS.accentDanger },
        ]}
      >
        {formatRupiah(item.estCost)}
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      onPress={() => onDelete && onDelete(item)}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={styles.delBtn}
      accessibilityLabel={`Hapus ${item.name}`}
    >
      <AppIcon name="trash" size={14} color={COLORS.accentDanger} />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 8,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  itemMainTouch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.pill,
    borderWidth: 1.8,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: {
    borderColor: COLORS.accentPandan,
    backgroundColor: COLORS.accentPandan,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  itemMeta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  itemCost: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  delBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 14,
    gap: 11,
  },
  suggestTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  suggestIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestTextWrap: {
    flex: 1,
  },
  suggestTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  suggestSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  suggestBtn: {
    minHeight: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  suggestBtnText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
});

export const MarketLowStockBanner = ({ suggestions = [], onPull }) => {
  if (!suggestions.length) return null;
  return (
    <View style={[styles.suggestCard, SHADOWS.card]}>
      <View style={styles.suggestTop}>
        <View style={styles.suggestIcon}>
          <AppIcon name="alert-circle" size={18} color={COLORS.accentDanger} />
        </View>
        <View style={styles.suggestTextWrap}>
          <Text style={styles.suggestTitle}>
            {suggestions.length} Bahan Menipis di Gudang
          </Text>
          <Text style={styles.suggestSub} numberOfLines={1}>
            {suggestions.map((s) => s.name).join(', ')}
          </Text>
        </View>
      </View>
      <ScalePressable
        scaleTo={0.97}
        onPress={onPull}
        accessibilityLabel="Masukkan bahan menipis ke daftar belanja"
      >
        <View style={styles.suggestBtn}>
          <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
          <Text style={styles.suggestBtnText}>
            Ambil {suggestions.length} Bahan Menipis
          </Text>
        </View>
      </ScalePressable>
    </View>
  );
};
