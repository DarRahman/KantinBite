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
import { DateSelectorField } from '../components/DateSelectorField';
import { MarketAddModal } from '../components/MarketAddModal';
import {
  MarketChecklistRow,
  MarketLowStockBanner,
} from '../components/MarketChecklistRow';
import {
  EmptyStateView,
  PrimaryButton,
  ScalePressable,
} from '../components/UiPrimitives';
import {
  addExpenseTransaction,
  getMarketItems,
  getStockItems,
  restockFromMarketItems,
  saveMarketItems,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic, triggerSuccessHaptic } from '../utils/haptics';

export const MarketShoppingScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [lowStockSuggestions, setLowStockSuggestions] = useState([]);
  const [addVisible, setAddVisible] = useState(false);
  const [selectedDateISO, setSelectedDateISO] = useState(() => new Date().toISOString());
  const [bannerMsg, setBannerMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    const [marketList, stockList] = await Promise.all([
      getMarketItems(),
      getStockItems(),
    ]);
    const safeMarket = Array.isArray(marketList) ? marketList : [];
    const safeStock = Array.isArray(stockList) ? stockList : [];
    setItems(safeMarket);

    const existingNames = new Set(
      safeMarket.map((m) => String(m.name || '').trim().toLowerCase())
    );
    const missingCritical = safeStock.filter((st) => {
      const qty = Number(st.numQty) || 0;
      const min = Number(st.minNum) || 1;
      const isCrit = st.status === 'critical' || qty <= min;
      const nm = String(st.name || '').trim().toLowerCase();
      return isCrit && !existingNames.has(nm);
    });
    setLowStockSuggestions(missingCritical);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const { checkedCount, selectedTotal, totalEstAll } = useMemo(() => {
    let checked = 0;
    let selSum = 0;
    let allSum = 0;
    for (const item of items) {
      const cost = Math.round(Number(item.estCost) || 0);
      allSum += cost;
      if (item.checked) {
        checked += 1;
        selSum += cost;
      }
    }
    return { checkedCount: checked, selectedTotal: selSum, totalEstAll: allSum };
  }, [items]);

  const handleToggleItem = useCallback((itemId) => {
    triggerLightHaptic();
    setBannerMsg('');
    setItems((prev) => {
      const next = prev.map((it) =>
        it.id === itemId ? { ...it, checked: !it.checked } : it
      );
      saveMarketItems(next);
      return next;
    });
  }, []);

  const handleAddItem = useCallback((newItem) => {
    setBannerMsg('');
    setItems((prev) => {
      const next = [newItem, ...prev];
      saveMarketItems(next);
      return next;
    });
  }, []);

  const handlePullLowStock = useCallback(() => {
    if (!lowStockSuggestions.length) return;
    const now = Date.now();
    const appended = lowStockSuggestions.map((st, idx) => ({
      id: `mk_st_${now}_${idx}`,
      name: st.name,
      qtyNeeded: `Tambah ${Math.max(1, Math.ceil(Number(st.minNum) || 1))} ${st.unit}`,
      estCost: 25000,
      note: 'Dari stok menipis di Gudang',
      icon: st.icon || 'shopping-basket',
      checked: true,
    }));
    setItems((prev) => {
      const next = [...appended, ...prev];
      saveMarketItems(next);
      return next;
    });
    setLowStockSuggestions([]);
    setBannerMsg(`${appended.length} bahan menipis masuk daftar belanja.`);
  }, [lowStockSuggestions]);

  const handleDeleteItem = useCallback((target) => {
    showConfirm({
      title: 'Hapus dari Daftar?',
      message: `Yakin menghapus "${target.name}" dari daftar belanja?`,
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
      destructive: true,
      icon: 'trash',
      onConfirm: () => {
        setItems((prev) => {
          const next = prev.filter((it) => it.id !== target.id);
          saveMarketItems(next);
          return next;
        });
        showToast({
          title: 'Item dihapus',
          message: `"${target.name}" dihapus dari daftar belanja.`,
          tone: 'info',
        });
      },
    });
  }, []);

  const executeCheckoutMarket = useCallback(async () => {
    setSubmitting(true);
    try {
      const checkedItems = items.filter((it) => it.checked);
      const itemSummary = checkedItems
        .slice(0, 3)
        .map((it) => it.name)
        .join(', ');
      await addExpenseTransaction(
        'Belanja Pasar Subuh',
        selectedTotal,
        'Belanja Subuh',
        'market_shopping',
        itemSummary || `${checkedItems.length} item pasar`,
        selectedDateISO
      );
      const restockRes = await restockFromMarketItems(checkedItems);
      const remaining = items.filter((it) => !it.checked);
      await saveMarketItems(remaining);
      await loadData();
      triggerSuccessHaptic();
      setBannerMsg(
        restockRes.restockedCount > 0
          ? `Pengeluaran -${formatRupiah(selectedTotal)} dicatat & ${restockRes.restockedCount} bahan gudang terisi.`
          : `Pengeluaran -${formatRupiah(selectedTotal)} dicatat & kas laci terpotong.`
      );
    } finally {
      setSubmitting(false);
    }
  }, [items, selectedTotal, selectedDateISO, loadData]);

  const handleCheckoutMarket = useCallback(() => {
    if (selectedTotal <= 0 || checkedCount === 0 || submitting) return;
    showConfirm({
      title: 'Potong Uang Kas di Laci?',
      message: `Catat pengeluaran Belanja Subuh sebesar ${formatRupiah(
        selectedTotal
      )} untuk ${checkedCount} item terpilih? Stok bahan terkait di Gudang juga langsung ditambah.`,
      confirmLabel: 'Catat & Potong Kas',
      cancelLabel: 'Batal',
      icon: 'shopping-basket',
      onConfirm: executeCheckoutMarket,
    });
  }, [selectedTotal, checkedCount, submitting, executeCheckoutMarket]);

  const addAction = (
    <ScalePressable
      scaleTo={0.95}
      onPress={() => setAddVisible(true)}
      accessibilityLabel="Tambah item belanja baru"
    >
      <View style={styles.headerActionPill}>
        <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
        <Text style={styles.headerActionText}>Item</Text>
      </View>
    </ScalePressable>
  );

  return (
    <View style={styles.root}>
      <AppHeader
        title="Belanja Subuh"
        onBack={() => navigation.goBack()}
        rightAction={addAction}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 148 },
        ]}
      >
        {bannerMsg ? (
          <View style={styles.successBanner}>
            <AppIcon name="check-circle" size={17} color={COLORS.accentEmerald} />
            <Text style={styles.successText}>{bannerMsg}</Text>
          </View>
        ) : null}

        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileSand }]}>
            <Text style={styles.summaryLabel}>Daftar Belanja</Text>
            <Text
              style={styles.summaryValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {items.length} item
            </Text>
            <Text style={styles.summaryHint}>
              Total {formatRupiah(totalEstAll)}
            </Text>
          </View>

          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileRose }]}>
            <Text style={styles.summaryLabel}>Siap Potong Kas</Text>
            <Text
              style={[styles.summaryValue, { color: COLORS.accentDanger }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.74}
            >
              {selectedTotal > 0 ? `-${formatRupiah(selectedTotal)}` : 'Rp 0'}
            </Text>
            <Text style={styles.summaryHint}>
              {checkedCount} item dicentang
            </Text>
          </View>
        </View>

        <DateSelectorField
          label="Tanggal Belanja"
          valueISO={selectedDateISO}
          onChange={setSelectedDateISO}
          compact
        />

        <MarketLowStockBanner
          suggestions={lowStockSuggestions}
          onPull={handlePullLowStock}
        />

        {items.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptyLedger}
            title="Daftar Belanja Kosong"
            description="Tambahkan bahan yang ingin dibeli di pasar subuh agar langsung masuk catatan kas."
            actionLabel="Tambah Item Belanja"
            onAction={() => setAddVisible(true)}
          />
        ) : (
          <View style={styles.listCard}>
            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>Daftar Belanja Pasar</Text>
              <Text style={styles.listHint}>
                {checkedCount}/{items.length} dicentang
              </Text>
            </View>

            {items.map((item, idx) => (
              <MarketChecklistRow
                key={item.id}
                item={item}
                isLast={idx === items.length - 1}
                onToggle={handleToggleItem}
                onDelete={handleDeleteItem}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.checkoutBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <View style={styles.checkoutTopRow}>
          <Text style={styles.checkoutLabel}>
            Total Belanja ({checkedCount} item)
          </Text>
          <Text
            style={[
              styles.checkoutAmount,
              selectedTotal > 0 && { color: COLORS.accentDanger },
            ]}
          >
            {selectedTotal > 0 ? `-${formatRupiah(selectedTotal)}` : 'Rp 0'}
          </Text>
        </View>
        <PrimaryButton
          label={submitting ? 'Menyimpan...' : 'Selesai Belanja & Potong Kas'}
          icon="check"
          disabled={selectedTotal <= 0 || checkedCount === 0 || submitting}
          onPress={handleCheckoutMarket}
        />
      </View>

      <MarketAddModal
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
    paddingTop: 10,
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
  successBanner: {
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  successText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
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
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    marginTop: 5,
    fontVariant: ['tabular-nums'],
  },
  summaryHint: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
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
    marginBottom: 6,
  },
  listTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  listHint: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  checkoutBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.base,
    paddingTop: 14,
    gap: 10,
    ...SHADOWS.floating,
  },
  checkoutTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkoutLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  checkoutAmount: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
});
