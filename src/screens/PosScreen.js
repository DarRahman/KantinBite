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
import { AppIcon } from '../components/AppIcon';
import {
  PosCatalogList,
  PosFloatingCheckoutBar,
} from '../components/PosCatalogList';
import { PosCheckoutModal } from '../components/PosCheckoutModal';
import { SuccessFeedbackOverlay } from '../components/SuccessFeedbackOverlay';
import { ScalePressable } from '../components/UiPrimitives';
import { addPosTransaction, getCachedShopSnapshot, getProducts } from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { triggerLightHaptic, triggerSuccessHaptic } from '../utils/haptics';

const CATEGORIES = ['Semua', 'Gorengan Gurih', 'Kue Basah', 'Manis'];

/**
 * PosScreen — Kasir Lapak eceran terinspirasi langsung dari Sogee POS.
 * Daftar jajanan foto studio bersih dengan stepper cepat & Floating Dark Checkout Bar (#121212).
 */
export const PosScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState(() => getCachedShopSnapshot().products);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [cart, setCart] = useState({});
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [pendingReceipt, setPendingReceipt] = useState(null);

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
      const catMatch =
        selectedCategory === 'Semua' || p.category === selectedCategory;
      const queryMatch =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [products, searchQuery, selectedCategory]);

  const updateCartQty = (product, delta) => {
    triggerLightHaptic();
    setCart((prev) => {
      const curr = prev[product.id] || 0;
      const maxStock = Math.max(1, Number(product.stock) || 99);
      const next = Math.max(0, Math.min(maxStock, curr + delta));
      if (next === 0) {
        const clone = { ...prev };
        delete clone[product.id];
        return clone;
      }
      return { ...prev, [product.id]: next };
    });
  };

  const { cartItems, totalQty, totalAmount } = useMemo(() => {
    const items = [];
    let qtySum = 0;
    let amountSum = 0;
    for (const p of products) {
      const q = cart[p.id] || 0;
      if (q > 0) {
        items.push({
          id: p.id,
          name: p.name,
          price: Number(p.price) || 0,
          qty: q,
          subtotal: Math.round((Number(p.price) || 0) * q),
        });
        qtySum += q;
        amountSum += Math.round((Number(p.price) || 0) * q);
      }
    }
    return { cartItems: items, totalQty: qtySum, totalAmount: amountSum };
  }, [products, cart]);

  const handleCompletePayment = async (
    cashReceived,
    changeAmount,
    paymentMethod = 'cash'
  ) => {
    const method = paymentMethod === 'qris' ? 'qris' : 'cash';
    const noteCode = '#KB-' + String(Date.now()).slice(-6);
    const snapshotItems = [...cartItems];
    const snapshotTotal = totalAmount;
    const receiptPayload = {
      type: 'pos',
      noteCode,
      isPaid: true,
      paymentMethod: method,
      items: snapshotItems,
      totalAmount: snapshotTotal,
      cashReceived: method === 'qris' ? null : cashReceived,
      changeAmount: method === 'qris' ? 0 : changeAmount,
      createdAt: new Date().toISOString(),
    };
    await addPosTransaction(
      snapshotTotal,
      totalQty,
      snapshotItems,
      receiptPayload,
      method
    );
    triggerSuccessHaptic();
    setCart({});
    await loadProducts();
    setPendingReceipt(receiptPayload);
  };

  const dockClearance = Math.max(insets.bottom, 12) + 84;
  const bottomScrollPad =
    totalQty > 0
      ? Math.max(insets.bottom, 16) + 236
      : Math.max(insets.bottom, 16) + 124;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: bottomScrollPad,
          },
        ]}
      >
        {/* Header Bersih */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Kasir Lapak</Text>
          </View>
          {totalQty > 0 ? (
            <ScalePressable
              scaleTo={0.94}
              onPress={() => setCart({})}
              accessibilityLabel="Kosongkan keranjang"
            >
              <View style={styles.resetPill}>
                <AppIcon name="trash" size={14} color={COLORS.accentDanger} />
                <Text style={styles.resetPillText}>Ulang</Text>
              </View>
            </ScalePressable>
          ) : (
            <ScalePressable
              scaleTo={0.94}
              onPress={() => navigation.navigate('RecipeEditor')}
              accessibilityLabel="Tambah menu kue baru"
            >
              <View style={styles.addMenuPill}>
                <AppIcon name="plus" size={16} color={COLORS.inkInverse} />
                <Text style={styles.addMenuPillText}>Menu</Text>
              </View>
            </ScalePressable>
          )}
        </View>

        {/* Pencarian Instan */}
        <View style={styles.searchBar}>
          <AppIcon name="search" size={18} color={COLORS.inkMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari jajanan di kasir..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <AppIcon name="x" size={18} color={COLORS.inkSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Kategori */}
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
                onPress={() => setSelectedCategory(cat)}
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

        {/* Katalog Jajanan Gaya Sogee POS */}
        <PosCatalogList
          products={filteredProducts}
          totalProductsCount={products.length}
          cart={cart}
          onUpdateQty={updateCartQty}
          onAddFirstProduct={() => navigation.navigate('RecipeEditor')}
          onResetFilters={() => {
            setSearchQuery('');
            setSelectedCategory('Semua');
          }}
        />
      </ScrollView>

      {/* Floating Dark Checkout Bar ala Sogee POS */}
      <PosFloatingCheckoutBar
        totalQty={totalQty}
        totalAmount={totalAmount}
        bottomOffset={dockClearance}
        onPressPay={() => setCheckoutVisible(true)}
      />

      <PosCheckoutModal
        visible={checkoutVisible}
        cartItems={cartItems}
        totalAmount={totalAmount}
        totalQty={totalQty}
        onClose={() => setCheckoutVisible(false)}
        onClearCart={() => setCart({})}
        onCompletePayment={handleCompletePayment}
      />

      <SuccessFeedbackOverlay
        visible={Boolean(pendingReceipt)}
        title="Pembayaran Selesai"
        subtitle={
          pendingReceipt?.paymentMethod === 'qris'
            ? 'Tercatat di pemasukan QRIS'
            : 'Uang tunai masuk ke laci'
        }
        onDone={() => {
          const payload = pendingReceipt;
          setPendingReceipt(null);
          if (payload) {
            navigation.navigate('Receipt', payload);
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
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
  addMenuPill: {
    minHeight: 42,
    paddingHorizontal: 15,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addMenuPillText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
  resetPill: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  resetPillText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
  },
  searchBar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 15,
    gap: 10,
    marginBottom: 12,
    ...SHADOWS.subtle,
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
    marginBottom: 12,
  },
  catRow: {
    paddingLeft: SPACING.base,
    paddingRight: 32,
    gap: 6,
  },
  catPill: {
    minHeight: 40,
    paddingHorizontal: 11,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  catPillActive: {
    backgroundColor: COLORS.accentPandan,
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
});
