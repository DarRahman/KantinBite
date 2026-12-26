import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, View, Text, StyleSheet } from 'react-native';
import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { EmptyStateView, ScalePressable } from './UiPrimitives';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

/**
 * Daftar menu jajanan kasir mengalir lega dengan hairline divider tanpa kotak bertumpuk.
 */
export const PosCatalogList = ({
  products = [],
  totalProductsCount = products.length,
  cart = {},
  onUpdateQty,
  onResetFilters,
  onAddFirstProduct,
}) => {
  if (totalProductsCount === 0) {
    return (
      <EmptyStateView
        imageSource={EDITORIAL_ASSETS.emptyLedger}
        title="Belum Ada Menu Jajanan"
        description="Racik resep kue pertama Anda agar langsung bisa dijual di Kasir Lapak."
        actionLabel="Tambah Kue Pertama"
        onAction={onAddFirstProduct}
      />
    );
  }

  if (products.length === 0) {
    return (
      <EmptyStateView
        imageSource={EDITORIAL_ASSETS.emptySearch}
        title="Jajanan tidak ditemukan"
        description="Coba ganti kata pencarian atau pilih kategori Semua."
        actionLabel="Tampilkan Semua"
        onAction={onResetFilters}
      />
    );
  }

  return (
    <View style={styles.listSurface}>
      {products.map((item, idx) => {
        const qty = cart[item.id] || 0;
        const stockLeft = Number(item.stock) || 0;
        const outOfStock = stockLeft <= 0;

        return (
          <View
            key={item.id}
            style={[
              styles.itemRow,
              idx < products.length - 1 && styles.rowDivider,
              outOfStock && styles.itemOutOfStock,
            ]}
          >
            <SnackThumbnail
              icon={item.icon || item.type}
              customImageUri={item.customImageUri}
              size={56}
              borderRadius={15}
            />

            <View style={styles.itemBody}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>{formatRupiah(item.price)}</Text>
              <Text style={styles.itemStock}>
                {outOfStock ? 'Stok habis' : `Sisa ${stockLeft} pcs`}
              </Text>
            </View>

            {qty === 0 ? (
              <ScalePressable
                disabled={outOfStock}
                scaleTo={0.9}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                onPress={() => onUpdateQty(item, 1)}
                accessibilityLabel={`Tambah ${item.name}`}
              >
                <View
                  style={[
                    styles.quickAddBtn,
                    outOfStock && styles.quickAddDisabled,
                  ]}
                >
                  <AppIcon
                    name="plus"
                    size={18}
                    strokeWidth={2.35}
                    color={outOfStock ? COLORS.inkMuted : COLORS.inkPrimary}
                  />
                </View>
              </ScalePressable>
            ) : (
              <View style={styles.stepperWrap}>
                <ScalePressable
                  scaleTo={0.9}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 4 }}
                  onPress={() => onUpdateQty(item, -1)}
                  accessibilityLabel={`Kurangi ${item.name}`}
                >
                  <View style={styles.stepBtnMinus}>
                    <AppIcon name="minus" size={15} strokeWidth={2.2} color={COLORS.inkPrimary} />
                  </View>
                </ScalePressable>
                <Text style={styles.stepQty}>{qty}</Text>
                <ScalePressable
                  disabled={qty >= stockLeft}
                  scaleTo={0.9}
                  hitSlop={{ top: 6, bottom: 6, left: 4, right: 6 }}
                  onPress={() => onUpdateQty(item, 1)}
                  accessibilityLabel={`Tambah ${item.name}`}
                >
                  <View
                    style={[
                      styles.stepBtnPlus,
                      qty >= stockLeft && { opacity: 0.4 },
                    ]}
                  >
                    <AppIcon name="plus" size={15} strokeWidth={2.2} color={COLORS.inkInverse} />
                  </View>
                </ScalePressable>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

/**
 * Floating Deep Pandan Checkout Bar dengan gerak masuk-keluar lembut
 * serta spring bounce pada badge jumlah keranjang.
 */
export const PosFloatingCheckoutBar = ({
  totalQty,
  totalAmount,
  bottomOffset,
  onPressPay,
}) => {
  const isVisible = Boolean(totalQty && totalQty > 0);
  const [rendered, setRendered] = useState(isVisible);
  const [displayState, setDisplayState] = useState({
    qty: totalQty || 0,
    amount: totalAmount || 0,
  });

  const barAnim = useRef(new Animated.Value(isVisible ? 1 : 0)).current;
  const badgeScale = useRef(new Animated.Value(1)).current;
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    if (isVisible) {
      setDisplayState({ qty: totalQty, amount: totalAmount });
      setRendered(true);
      Animated.spring(barAnim, {
        toValue: 1,
        tension: 110,
        friction: 13,
        useNativeDriver,
      }).start();
    } else if (rendered) {
      Animated.timing(barAnim, {
        toValue: 0,
        duration: 165,
        useNativeDriver,
      }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
  }, [isVisible, totalQty, totalAmount, rendered, barAnim, useNativeDriver]);

  useEffect(() => {
    if (!isVisible) return;
    badgeScale.setValue(0.8);
    Animated.spring(badgeScale, {
      toValue: 1,
      friction: 4,
      tension: 180,
      useNativeDriver,
    }).start();
  }, [totalQty, isVisible, badgeScale, useNativeDriver]);

  if (!rendered) return null;

  const translateY = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0],
  });
  const scale = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1],
  });

  return (
    <Animated.View
      style={[
        styles.checkoutBarWrap,
        {
          bottom: bottomOffset,
          opacity: barAnim,
          transform: [{ translateY }, { scale }],
        },
      ]}
      pointerEvents={isVisible ? 'box-none' : 'none'}
    >
      <ScalePressable
        scaleTo={0.98}
        disabled={!isVisible}
        onPress={onPressPay}
        accessibilityLabel={`Bayar ${displayState.qty} kue sebesar ${formatRupiah(displayState.amount)}`}
      >
        <View style={styles.checkoutBar}>
          <View style={styles.checkoutLeft}>
            <Animated.View
              style={[
                styles.countBadge,
                { transform: [{ scale: badgeScale }] },
              ]}
            >
              <Text style={styles.countBadgeText}>{displayState.qty}</Text>
            </Animated.View>
            <View>
              <Text style={styles.checkoutLabel}>Total Keranjang</Text>
              <Text style={styles.checkoutTotal}>
                {formatRupiah(displayState.amount)}
              </Text>
            </View>
          </View>

          <View style={styles.payPill}>
            <Text style={styles.payPillText}>Bayar</Text>
            <AppIcon name="arrow-right" size={16} color={COLORS.accentPandan} />
          </View>
        </View>
      </ScalePressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  listSurface: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    ...SHADOWS.card,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  itemOutOfStock: {
    opacity: 0.5,
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  itemPrice: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  itemStock: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  quickAddBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    borderWidth: 1,
    borderColor: '#E2E4E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddDisabled: {
    backgroundColor: COLORS.bgCanvas,
    borderColor: COLORS.borderSubtle,
    opacity: 0.65,
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepBtnMinus: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPlus: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepQty: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: FONT.extraBold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  checkoutBarWrap: {
    position: 'absolute',
    left: SPACING.base,
    right: SPACING.base,
    zIndex: 40,
  },
  checkoutBar: {
    minHeight: 62,
    backgroundColor: COLORS.accentPandan,
    borderRadius: RADIUS.pill,
    paddingLeft: 14,
    paddingRight: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.floating,
  },
  checkoutLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  countBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countBadgeText: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.inkInverse,
    fontVariant: ['tabular-nums'],
  },
  checkoutLabel: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 15,
    color: 'rgba(255, 255, 255, 0.72)',
  },
  checkoutTotal: {
    fontFamily: FONT.extraBold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.inkInverse,
    fontVariant: ['tabular-nums'],
  },
  payPill: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  payPillText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.accentPandan,
  },
});
