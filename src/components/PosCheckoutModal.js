import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatDigitsWithDots, formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { PrimaryButton, ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';
import { triggerLightHaptic } from '../utils/haptics';

const QUICK_AMOUNTS = [5000, 10000, 20000, 50000];
const PAYMENT_METHODS = [
  { value: 'cash', label: 'Tunai' },
  { value: 'qris', label: 'QRIS' },
];
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * PosCheckoutModal — Panel pembayaran cepat Kasir Lapak dengan animasi slide-up 60fps,
 * tombol Uang Pas + pecahan cepat, dan kalkulasi kembalian real-time.
 */
export const PosCheckoutModal = ({
  visible,
  cartItems = [],
  totalAmount = 0,
  totalQty = 0,
  onClose,
  onClearCart,
  onCompletePayment,
}) => {
  const insets = useSafeAreaInsets();
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashInput, setCashInput] = useState('');
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(460)).current;
  const { dragY, panHandlers } = useSwipeDismiss(visible, () => onClose && onClose());

  useEffect(() => {
    if (visible) {
      setPaymentMethod('cash');
      setCashInput(String(Math.round(Number(totalAmount) || 0)));
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(460);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: USE_NATIVE_DRIVER,
          damping: 22,
          stiffness: 230,
          mass: 0.9,
        }),
      ]).start();
    }
  }, [visible, totalAmount, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 480,
        duration: 170,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const isQris = paymentMethod === 'qris';
  const cashReceived = Number(String(cashInput).replace(/[^0-9]/g, '')) || 0;
  const changeAmount = cashReceived - totalAmount;
  const canComplete =
    totalAmount > 0 && (isQris ? true : cashReceived >= totalAmount);

  const handleConfirm = () => {
    if (!canComplete) return;
    handleClose(() => {
      onCompletePayment &&
        onCompletePayment(
          isQris ? totalAmount : cashReceived,
          isQris ? 0 : changeAmount,
          paymentMethod
        );
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => handleClose()}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => handleClose()} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 20) + 12,
              transform: [{ translateY: Animated.add(sheetTranslateY, dragY) }],
            },
          ]}
        >
          <View style={styles.handleTouch} {...panHandlers}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Pembayaran Kasir</Text>
              <Text style={styles.subtitle}>{totalQty} kue di keranjang</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => handleClose(() => onClearCart && onClearCart())}
                activeOpacity={0.75}
                style={styles.clearBtn}
                accessibilityLabel="Kosongkan keranjang"
              >
                <AppIcon name="trash" size={14} color={COLORS.accentDanger} />
                <Text style={styles.clearBtnText}>Hapus</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleClose()}
                activeOpacity={0.75}
                style={styles.closeBtn}
                accessibilityLabel="Tutup pembayaran"
              >
                <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Ringkasan Item */}
            <View style={styles.summaryCard}>
              {cartItems.map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    styles.itemRow,
                    idx < cartItems.length - 1 && styles.itemDivider,
                  ]}
                >
                  <Text style={styles.itemName}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemQty}>×{item.qty}</Text>
                  <Text style={styles.itemSub}>
                    {formatRupiah(item.price * item.qty)}
                  </Text>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Belanja</Text>
                <Text style={styles.totalVal}>{formatRupiah(totalAmount)}</Text>
              </View>
            </View>

            {/* Pilih Metode Pembayaran */}
            <Text style={styles.inputLabel}>Cara Bayar</Text>
            <View style={styles.methodTrack}>
              {PAYMENT_METHODS.map((opt) => {
                const active = paymentMethod === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (!active) triggerLightHaptic();
                      setPaymentMethod(opt.value);
                    }}
                    style={[styles.methodBtn, active && styles.methodBtnActive]}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                  >
                    <Text
                      style={[
                        styles.methodText,
                        active && styles.methodTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isQris ? (
              <View style={styles.qrisInfoCard}>
                <View style={styles.qrisIconCircle}>
                  <AppIcon name="check-circle" size={18} color={COLORS.inkInverse} />
                </View>
                <View style={styles.qrisBody}>
                  <Text style={styles.qrisTitle}>Pembayaran QRIS</Text>
                  <Text style={styles.qrisDesc}>
                    Masuk ke pemasukan penjualan dan dicatat terpisah dari uang tunai di laci.
                  </Text>
                </View>
              </View>
            ) : (
              <>
                {/* Input Uang Diterima */}
                <Text style={styles.inputLabel}>Uang Diterima (Rp)</Text>
                <TextInput
                  value={formatDigitsWithDots(cashInput)}
                  onChangeText={(t) => setCashInput(t.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  placeholder="Contoh: 20.000"
                  placeholderTextColor={COLORS.inkMuted}
                  style={styles.cashInput}
                />

                {/* Pecahan Cepat */}
                <View style={styles.quickGrid}>
                  <ScalePressable
                    scaleTo={0.94}
                    onPress={() => setCashInput(String(totalAmount))}
                  >
                    <View
                      style={[
                        styles.quickChip,
                        cashReceived === totalAmount && styles.quickChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.quickChipText,
                          cashReceived === totalAmount && styles.quickChipTextActive,
                        ]}
                      >
                        Uang Pas
                      </Text>
                    </View>
                  </ScalePressable>

                  {QUICK_AMOUNTS.map((amt) => {
                    const active = cashReceived === amt;
                    return (
                      <ScalePressable
                        key={amt}
                        scaleTo={0.94}
                        onPress={() => setCashInput(String(amt))}
                      >
                        <View style={[styles.quickChip, active && styles.quickChipActive]}>
                          <Text
                            style={[
                              styles.quickChipText,
                              active && styles.quickChipTextActive,
                            ]}
                          >
                            {formatRupiah(amt)}
                          </Text>
                        </View>
                      </ScalePressable>
                    );
                  })}
                </View>

                {/* Info Kembalian */}
                <View
                  style={[
                    styles.changeBox,
                    {
                      backgroundColor: canComplete
                        ? COLORS.tileSage
                        : COLORS.tileRose,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.changeLabel,
                      {
                        color: canComplete
                          ? COLORS.accentEmerald
                          : COLORS.accentDanger,
                      },
                    ]}
                  >
                    {canComplete ? 'Kembalian Tunai' : 'Uang Kurang'}
                  </Text>
                  <Text
                    style={[
                      styles.changeVal,
                      {
                        color: canComplete
                          ? COLORS.accentEmerald
                          : COLORS.accentDanger,
                      },
                    ]}
                  >
                    {formatRupiah(Math.abs(changeAmount))}
                  </Text>
                </View>
              </>
            )}
          </ScrollView>

          <PrimaryButton
            label="Selesaikan & Buat Nota"
            icon="arrow-right"
            disabled={!canComplete}
            onPress={handleConfirm}
            style={styles.submitBtn}
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 18, 18, 0.44)',
  },
  sheet: {
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  handleTouch: {
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  clearBtnText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollArea: {
    flexShrink: 1,
    marginBottom: 12,
  },
  scrollContent: {
    paddingBottom: 4,
  },
  summaryCard: {
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  itemName: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  itemQty: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  itemSub: {
    minWidth: 74,
    textAlign: 'right',
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderStrong,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  totalVal: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  inputLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    marginBottom: 6,
  },
  cashInput: {
    minHeight: 48,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginBottom: 10,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 10,
  },
  quickChip: {
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  methodBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodBtnActive: {
    backgroundColor: COLORS.accentPandan,
  },
  methodText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  methodTextActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  qrisInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  qrisIconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrisBody: {
    flex: 1,
  },
  qrisTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  qrisDesc: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  quickChipActive: {
    backgroundColor: COLORS.accentPandan,
  },
  quickChipText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  quickChipTextActive: {
    color: COLORS.inkInverse,
  },
  changeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  changeLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  changeVal: {
    fontFamily: FONT.extraBold,
    fontSize: 17,
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
  submitBtn: {
    minHeight: 52,
  },
});
