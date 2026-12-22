import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * RecipeIngredientsSection — Daftar rincian bahan & biaya per adonan yang dapat diedit langsung.
 */
export const RecipeIngredientsSection = ({
  ingredients = [],
  totalBatchCost = 0,
  onChangeIngredient,
  onAddIngredient,
  onRemoveIngredient,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Rincian Bahan Adonan</Text>
          <Text style={styles.subtitle}>
            {ingredients.length} komponen modal dapur
          </Text>
        </View>
        <ScalePressable
          scaleTo={0.94}
          onPress={onAddIngredient}
          accessibilityLabel="Tambah bahan adonan"
        >
          <View style={styles.addBtn}>
            <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
            <Text style={styles.addBtnText}>Bahan</Text>
          </View>
        </ScalePressable>
      </View>

      <View style={styles.list}>
        {ingredients.map((ing, idx) => (
          <View key={ing.id || String(idx)} style={styles.ingCard}>
            <View style={styles.ingTopRow}>
              <TextInput
                value={ing.name}
                onChangeText={(val) => onChangeIngredient(idx, 'name', val)}
                placeholder="Nama bahan (mis. Tepung Terigu)"
                placeholderTextColor={COLORS.inkMuted}
                style={styles.nameInput}
              />
              {ingredients.length > 1 ? (
                <TouchableOpacity
                  onPress={() => onRemoveIngredient(idx)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.delBtn}
                  accessibilityLabel={`Hapus bahan ${ing.name || idx + 1}`}
                >
                  <AppIcon name="trash" size={15} color={COLORS.accentDanger} />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.ingBottomRow}>
              <View style={styles.qtyWrap}>
                <Text style={styles.miniLabel}>Takaran</Text>
                <TextInput
                  value={ing.qty}
                  onChangeText={(val) => onChangeIngredient(idx, 'qty', val)}
                  placeholder="mis. 500 gram"
                  placeholderTextColor={COLORS.inkMuted}
                  style={styles.miniInput}
                />
              </View>

              <View style={styles.costWrap}>
                <Text style={styles.miniLabel}>Biaya (Rp)</Text>
                <TextInput
                  value={ing.cost ? String(ing.cost) : ''}
                  onChangeText={(val) => {
                    const cleaned = val.replace(/[^0-9]/g, '');
                    onChangeIngredient(
                      idx,
                      'cost',
                      cleaned === '' ? 0 : parseInt(cleaned, 10) || 0
                    );
                  }}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={COLORS.inkMuted}
                  style={[styles.miniInput, styles.costInput]}
                />
              </View>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Modal 1 Adonan</Text>
        <Text style={styles.totalVal}>{formatRupiah(totalBatchCost)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 16,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  addBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addBtnText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  list: {
    gap: 10,
  },
  ingCard: {
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    padding: 12,
    gap: 10,
  },
  ingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    minHeight: 42,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  delBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingBottomRow: {
    flexDirection: 'row',
    gap: 10,
  },
  qtyWrap: {
    flex: 1.1,
  },
  costWrap: {
    flex: 0.9,
  },
  miniLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
    marginBottom: 4,
  },
  miniInput: {
    minHeight: 40,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.md,
    paddingHorizontal: 11,
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  costInput: {
    fontFamily: FONT.bold,
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    marginTop: 14,
    paddingTop: 12,
  },
  totalLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  totalVal: {
    fontFamily: FONT.extraBold,
    fontSize: 17,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
});
