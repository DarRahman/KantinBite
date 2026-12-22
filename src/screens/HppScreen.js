import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from '../components/AppIcon';
import { HppRecipeCard } from '../components/HppRecipeCard';
import { EmptyStateView, ScalePressable } from '../components/UiPrimitives';
import { getCachedShopSnapshot, getProducts } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';

const CATEGORIES = ['Semua', 'Gorengan Gurih', 'Kue Basah', 'Manis'];

/**
 * HppScreen — Katalog Resep & Modal per Kue (HPP).
 * Menampilkan seluruh menu jajanan beserta Modal HPP, Potongan Kantin, Harga Jual, dan Untung Bersih.
 */
export const HppScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState(() => getCachedShopSnapshot().products);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const loadProducts = useCallback(async () => {
    const list = await getProducts();
    setProducts(list || []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts])
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk =
        selectedCategory === 'Semua' || p.category === selectedCategory;
      const queryOk =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [products, searchQuery, selectedCategory]);

  const summary = useMemo(() => {
    if (!products.length) return { avgProfit: 0, totalMenus: 0 };
    const totalProfit = products.reduce((sum, p) => {
      const hpp = Number(p.unitHpp ?? p.cost) || 0;
      const cut = Number(p.canteenCut) || 0;
      const price = Number(p.price ?? p.retailPrice) || 0;
      return sum + (price - hpp - cut);
    }, 0);
    return {
      avgProfit: Math.round(totalProfit / products.length),
      totalMenus: products.length,
    };
  }, [products]);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 124,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.title}>Katalog Resep</Text>
          </View>

          <ScalePressable
            scaleTo={0.94}
            onPress={() => navigation.navigate('RecipeEditor')}
            accessibilityLabel="Racik resep kue baru"
          >
            <View style={styles.addBtn}>
              <AppIcon name="plus" size={16} color={COLORS.inkInverse} />
              <Text style={styles.addBtnText}>Racik</Text>
            </View>
          </ScalePressable>
        </View>

        {/* 2 Kartu Ringkas Tonal */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiTile, { backgroundColor: COLORS.tileSage }]}>
            <Text style={styles.kpiLabel}>Rata-rata Untung</Text>
            <Text style={[styles.kpiVal, { color: COLORS.accentEmerald }]}>
              +{formatRupiah(Math.max(0, summary.avgProfit))}/pcs
            </Text>
          </View>
          <View style={[styles.kpiTile, { backgroundColor: COLORS.tileSand }]}>
            <Text style={styles.kpiLabel}>Total Menu Aktif</Text>
            <Text style={styles.kpiVal}>{summary.totalMenus} jenis kue</Text>
          </View>
        </View>

        {/* Pencarian Instan */}
        <View style={styles.searchBar}>
          <AppIcon name="search" size={18} color={COLORS.inkMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari resep jajanan..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Hapus pencarian"
            >
              <AppIcon name="x" size={18} color={COLORS.inkSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Kategori — Pil Aktif Deep Pandan #115E48 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
          style={styles.catScroll}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <ScalePressable
                key={cat}
                scaleTo={0.95}
                onPress={() => {
                  triggerLightHaptic();
                  setSelectedCategory(cat);
                }}
              >
                <View style={[styles.catPill, active && styles.catPillActive]}>
                  <Text
                    style={[
                      styles.catPillText,
                      active && styles.catPillTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </View>
              </ScalePressable>
            );
          })}
        </ScrollView>

        {/* Daftar Resep */}
        {filteredProducts.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptySearch}
            title="Resep tidak ditemukan"
            description="Coba kata pencarian lain atau racik resep kue baru."
            actionLabel={
              searchQuery || selectedCategory !== 'Semua'
                ? 'Tampilkan Semua'
                : 'Racik Resep Baru'
            }
            onAction={() => {
              if (searchQuery || selectedCategory !== 'Semua') {
                setSearchQuery('');
                setSelectedCategory('Semua');
              } else {
                navigation.navigate('RecipeEditor');
              }
            }}
          />
        ) : (
          <View style={styles.listWrap}>
            {filteredProducts.map((item) => (
              <HppRecipeCard
                key={item.id}
                item={item}
                onPress={(prod) =>
                  navigation.navigate('RecipeEditor', { product: prod })
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
  },
  scrollContent: {
    paddingHorizontal: SPACING.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitleWrap: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontFamily: FONT.extraBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  addBtn: {
    minHeight: 42,
    paddingHorizontal: 15,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addBtnText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  kpiTile: {
    flex: 1,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  kpiLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  kpiVal: {
    fontFamily: FONT.extraBold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  searchBar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 15,
    gap: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    paddingVertical: 10,
  },
  catScroll: {
    marginHorizontal: -SPACING.base,
    marginBottom: 14,
  },
  catRow: {
    paddingLeft: SPACING.base,
    paddingRight: SPACING.xl,
    gap: 6,
  },
  catPill: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPillActive: {
    backgroundColor: COLORS.accentPandan,
    borderColor: COLORS.accentPandan,
  },
  catPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  catPillTextActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  listWrap: {
    gap: 10,
  },
});
