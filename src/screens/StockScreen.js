import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EDITORIAL_ASSETS } from '../assets';
import { showConfirm, showToast } from '../components/AppFeedback';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { StockAddModal } from '../components/StockAddModal';
import { StockItemRow } from '../components/StockItemRow';
import {
  EmptyStateView,
  ScalePressable,
  SegmentedTabs,
} from '../components/UiPrimitives';
import { getStockItems, saveStockItems } from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';

const FILTER_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'critical', label: 'Menipis' },
];

export const StockScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [addVisible, setAddVisible] = useState(false);

  const loadData = useCallback(async () => {
    const list = await getStockItems();
    setItems(Array.isArray(list) ? list : []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const { safeCount, criticalCount } = useMemo(() => {
    let safe = 0;
    let critical = 0;
    for (const item of items) {
      const qty = Number(item.numQty) || 0;
      const min = Number(item.minNum) || 1;
      if (item.status === 'critical' || qty <= min) {
        critical += 1;
      } else {
        safe += 1;
      }
    }
    return { safeCount: safe, criticalCount: critical };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === 'critical') {
      return items.filter((it) => {
        const qty = Number(it.numQty) || 0;
        const min = Number(it.minNum) || 1;
        return it.status === 'critical' || qty <= min;
      });
    }
    return items;
  }, [items, filter]);

  const handleUpdateQty = useCallback(async (itemId, nextNumQty) => {
    setItems((prev) => {
      const next = prev.map((it) => {
        if (it.id !== itemId) return it;
        const minNum = Math.max(0.1, Number(it.minNum) || 1);
        const cap = Math.min(100, Math.round((nextNumQty / (minNum * 2.5)) * 100));
        return {
          ...it,
          numQty: nextNumQty,
          qty: `${nextNumQty} ${it.unit}`,
          cap,
          status: nextNumQty <= minNum ? 'critical' : 'safe',
        };
      });
      saveStockItems(next);
      return next;
    });
  }, []);

  const handleAddItem = useCallback(async (newItem) => {
    setItems((prev) => {
      const next = [newItem, ...prev];
      saveStockItems(next);
      return next;
    });
  }, []);

  const handleDeleteItem = useCallback((target) => {
    showConfirm({
      title: 'Hapus Bahan Baku?',
      message: `Yakin menghapus "${target.name}" dari daftar Gudang Stok?`,
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
      destructive: true,
      icon: 'trash',
      onConfirm: () => {
        setItems((prev) => {
          const next = prev.filter((it) => it.id !== target.id);
          saveStockItems(next);
          return next;
        });
        showToast({
          title: 'Bahan dihapus',
          message: `"${target.name}" dihapus dari Gudang Stok.`,
          tone: 'info',
        });
      },
    });
  }, []);

  const addAction = (
    <ScalePressable
      scaleTo={0.95}
      onPress={() => setAddVisible(true)}
      accessibilityLabel="Tambah bahan baku baru"
    >
      <View style={styles.headerActionPill}>
        <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
        <Text style={styles.headerActionText}>Bahan</Text>
      </View>
    </ScalePressable>
  );

  return (
    <View style={styles.root}>
      <AppHeader
        title="Gudang Stok"
        onBack={() => navigation.goBack()}
        rightAction={addAction}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
      >
        {/* Ringkasan 2 Kartu Tonal */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileSage }]}>
            <Text style={styles.summaryLabel}>Stok Aman</Text>
            <Text style={[styles.summaryValue, { color: COLORS.accentEmerald }]}>
              {safeCount} bahan
            </Text>
            <Text style={styles.summaryHint}>Siap dipakai produksi</Text>
          </View>

          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileRose }]}>
            <Text style={styles.summaryLabel}>Stok Menipis</Text>
            <Text
              style={[
                styles.summaryValue,
                { color: criticalCount > 0 ? COLORS.accentDanger : COLORS.inkPrimary },
              ]}
            >
              {criticalCount} bahan
            </Text>
            <Text style={styles.summaryHint}>
              {criticalCount > 0 ? 'Perlu dibeli besok' : 'Semua masih cukup'}
            </Text>
          </View>
        </View>

        {/* Pintasan Belanja Subuh */}
        <ScalePressable
          scaleTo={0.98}
          onPress={() => navigation.navigate('MarketShopping')}
          accessibilityLabel="Buka daftar Belanja Subuh"
        >
          <View style={styles.marketBanner}>
            <View style={styles.bannerIconCircle}>
              <AppIcon name="shopping-basket" size={19} color={COLORS.inkPrimary} />
            </View>
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>Belanja Pasar Subuh</Text>
              <Text style={styles.bannerSub}>
                {criticalCount > 0
                  ? `${criticalCount} bahan menipis siap dimasukkan daftar`
                  : 'Catat belanja bahan & potong uang kas'}
              </Text>
            </View>
            <AppIcon name="chevron-right" size={18} color={COLORS.inkSecondary} />
          </View>
        </ScalePressable>

        {/* Filter Cepat Semua | Menipis */}
        <SegmentedTabs
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
        />

        {/* Daftar Bahan Baku */}
        {filteredItems.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptyLedger}
            title={
              filter === 'critical'
                ? 'Semua Stok Bahan Aman'
                : 'Belum Ada Bahan Baku'
            }
            description={
              filter === 'critical'
                ? 'Belum ada bahan dapur yang berada di bawah batas minimal saat ini.'
                : 'Tambahkan bahan dapur seperti tepung, minyak, atau telur untuk dipantau.'
            }
            actionLabel={
              filter === 'critical' ? 'Lihat Semua Bahan' : 'Tambah Bahan Baru'
            }
            onAction={() =>
              filter === 'critical' ? setFilter('all') : setAddVisible(true)
            }
          />
        ) : (
          <View style={styles.listCard}>
            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>Daftar Persediaan</Text>
              <Text style={styles.listCount}>{filteredItems.length} bahan</Text>
            </View>
            {filteredItems.map((item, idx) => (
              <StockItemRow
                key={item.id}
                item={item}
                isLast={idx === filteredItems.length - 1}
                onUpdateQty={handleUpdateQty}
                onDelete={handleDeleteItem}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <StockAddModal
        visible={addVisible}
        onClose={() => setAddVisible(false)}
        onAddItem={handleAddItem}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  content: {
    paddingHorizontal: SPACING.base,
    paddingTop: 12,
    gap: 14,
  },
  headerActionPill: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  headerActionText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryTile: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: 15,
  },
  summaryLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  summaryValue: {
    fontFamily: FONT.extraBold,
    fontSize: 20,
    lineHeight: 26,
    marginTop: 5,
    fontVariant: ['tabular-nums'],
  },
  summaryHint: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
  },
  marketBanner: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.card,
  },
  bannerIconCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  bannerSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  listCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
    ...SHADOWS.card,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  listTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  listCount: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
});
