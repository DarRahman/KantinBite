import React from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { ScalePressable } from './UiPrimitives';

const CATEGORIES = ['Gorengan Gurih', 'Kue Basah', 'Manis'];

/**
 * RecipeBasicsCard — Form info dasar jajanan (nama, kategori, hasil adonan, stok, potongan kantin, harga jual).
 */
export const RecipeBasicsCard = ({
  name,
  category,
  batchPortions,
  stock,
  canteenCut,
  sellPrice,
  onChangeName,
  onChangeCategory,
  onChangeBatchPortions,
  onChangeStock,
  onChangeCanteenCut,
  onChangeSellPrice,
}) => {
  const digitsOnly = (fn) => (val) => fn(val.replace(/[^0-9]/g, ''));

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Info Dasar Kue</Text>

      <Text style={styles.fieldLabel}>Nama Jajanan</Text>
      <TextInput
        value={name}
        onChangeText={onChangeName}
        placeholder="Contoh: Risol Ayam, Klepon"
        placeholderTextColor={COLORS.inkMuted}
        style={styles.textInput}
      />

      <Text style={styles.fieldLabel}>Kategori</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <ScalePressable
              key={cat}
              scaleTo={0.95}
              onPress={() => onChangeCategory(cat)}
            >
              <View style={[styles.catPill, active && styles.catPillActive]}>
                <Text
                  style={[
                    styles.catPillText,
                    active && styles.catPillTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {cat}
                </Text>
              </View>
            </ScalePressable>
          );
        })}
      </ScrollView>

      <View style={styles.gridRow}>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel} numberOfLines={1}>
            Hasil Adonan (pcs)
          </Text>
          <TextInput
            value={batchPortions}
            onChangeText={digitsOnly(onChangeBatchPortions)}
            keyboardType="number-pad"
            placeholder="40"
            placeholderTextColor={COLORS.inkMuted}
            style={[styles.textInput, styles.numInput]}
          />
        </View>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel} numberOfLines={1}>
            Stok Siap (pcs)
          </Text>
          <TextInput
            value={stock}
            onChangeText={digitsOnly(onChangeStock)}
            keyboardType="number-pad"
            placeholder="40"
            placeholderTextColor={COLORS.inkMuted}
            style={[styles.textInput, styles.numInput]}
          />
        </View>
      </View>

      <View style={styles.gridRow}>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel} numberOfLines={1}>
            Pot. Kantin (Rp)
          </Text>
          <TextInput
            value={canteenCut}
            onChangeText={digitsOnly(onChangeCanteenCut)}
            keyboardType="number-pad"
            placeholder="200"
            placeholderTextColor={COLORS.inkMuted}
            style={[styles.textInput, styles.numInput]}
          />
        </View>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel} numberOfLines={1}>
            Harga Jual (Rp)
          </Text>
          <TextInput
            value={sellPrice}
            onChangeText={digitsOnly(onChangeSellPrice)}
            keyboardType="number-pad"
            placeholder="1200"
            placeholderTextColor={COLORS.inkMuted}
            style={[styles.textInput, styles.numInput, styles.priceInput]}
          />
        </View>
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
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    marginBottom: 4,
  },
  fieldLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginBottom: 6,
    marginTop: 10,
  },
  textInput: {
    minHeight: 46,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  numInput: {
    fontFamily: FONT.bold,
    fontVariant: ['tabular-nums'],
  },
  priceInput: {
    color: COLORS.accentEmerald,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 8,
  },
  catPill: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPillActive: {
    backgroundColor: COLORS.accentPandan,
  },
  catPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkSecondary,
  },
  catPillTextActive: {
    color: COLORS.inkInverse,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  gridCol: {
    flex: 1,
  },
});
