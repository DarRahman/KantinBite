import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatNumber } from '../utils/formatters';
import { triggerLightHaptic, triggerSuccessHaptic } from '../utils/haptics';
import { showAppToast } from './AppFeedbackProvider';
import { AppIcon } from './AppIcon';
import { DateSelectorField } from './DateSelectorField';
import { PrimaryButton, ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const EXPENSE_CATEGORIES = [
  'Gas & Minyak',
  'Listrik & Air',
  'Sewa Lapak',
  'Tarik Pribadi',
  'Lainnya',
];

const INCOME_CATEGORIES = [
  'Modal Tambahan',
  'Pesanan Khusus',
  'Lainnya',
];

const cleanDigits = (text = '') => String(text).replace(/[^0-9]/g, '');
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * CashEntryModal — Lembar Catat Kas Manual (+ Uang Masuk / - Uang Keluar) dengan animasi slide-up 60fps.
 */
export const CashEntryModal = ({ visible, onClose, onSubmit }) => {
  const insets = useSafeAreaInsets();
  const [entryType, setEntryType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amountText, setAmountText] = useState('');
  const [amountError, setAmountError] = useState('');
  const [note, setNote] = useState('');
  const [dateISO, setDateISO] = useState(() => new Date().toISOString());

  const slideY = useRef(new Animated.Value(320)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { dragY, panHandlers } = useSwipeDismiss(visible, onClose);

  useEffect(() => {
    if (visible) {
      setEntryType('expense');
      setCategory(EXPENSE_CATEGORIES[0]);
      setAmountText('');
      setAmountError('');
      setNote('');
      setDateISO(new Date().toISOString());
      slideY.setValue(320);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible, fade, slideY]);

  const categories = entryType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const numericAmount = Number(cleanDigits(amountText)) || 0;
  const displayAmount = amountText ? formatNumber(numericAmount) : '';

  const handleSelectType = (nextType) => {
    triggerLightHaptic();
    setEntryType(nextType);
    setCategory(
      nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
  };

  const handleSave = async () => {
    if (numericAmount <= 0) {
      setAmountError('Masukkan nominal uang lebih dari Rp 0.');
      showAppToast({
        title: 'Nominal belum diisi',
        message: 'Masukkan nominal uang lebih dari Rp 0.',
        type: 'warning',
      });
      return;
    }
    triggerSuccessHaptic();
    if (onSubmit) {
      await onSubmit({
        type: entryType,
        amount: numericAmount,
        category,
        note: note.trim(),
        dateISO,
      });
    }
    onClose();
  };

  const isIncome = entryType === 'income';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlayWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View style={[styles.backdrop, { opacity: fade }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onClose}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 12,
              transform: [{ translateY: Animated.add(slideY, dragY) }],
            },
          ]}
        >
          <View style={styles.handleTouch} {...panHandlers}>
            <View style={styles.handle} />
          </View>

          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>Catat Kas Manual</Text>
              <Text style={styles.subtitle}>
                Catat pemasukan atau pengeluaran di luar kasir
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup catat kas"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollBody}
          >
            {/* Pilihan Uang Masuk vs Uang Keluar */}
            <View style={styles.typeTrack}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleSelectType('income')}
                style={[
                  styles.typeBtn,
                  isIncome && styles.typeBtnIncomeActive,
                ]}
              >
                <AppIcon
                  name="arrow-down-left"
                  size={16}
                  color={isIncome ? COLORS.inkInverse : COLORS.accentEmerald}
                />
                <Text
                  style={[
                    styles.typeLabel,
                    isIncome && styles.typeLabelActive,
                  ]}
                >
                  Uang Masuk
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleSelectType('expense')}
                style={[
                  styles.typeBtn,
                  !isIncome && styles.typeBtnExpenseActive,
                ]}
              >
                <AppIcon
                  name="arrow-up-right"
                  size={16}
                  color={!isIncome ? COLORS.inkInverse : COLORS.accentDanger}
                />
                <Text
                  style={[
                    styles.typeLabel,
                    !isIncome && styles.typeLabelActive,
                  ]}
                >
                  Uang Keluar
                </Text>
              </TouchableOpacity>
            </View>

            {/* Nominal Rupiah */}
            <Text style={styles.fieldLabel}>Nominal Rupiah</Text>
            <View style={styles.amountBox}>
              <Text
                style={[
                  styles.amountPrefix,
                  {
                    color: isIncome ? COLORS.accentEmerald : COLORS.accentDanger,
                  },
                ]}
              >
                {isIncome ? '+Rp' : '-Rp'}
              </Text>
              <TextInput
                value={displayAmount}
                onChangeText={(txt) => {
                  setAmountText(cleanDigits(txt));
                  if (amountError) setAmountError('');
                }}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={COLORS.inkMuted}
                style={[
                  styles.amountInput,
                  {
                    color: isIncome ? COLORS.accentEmerald : COLORS.accentDanger,
                  },
                ]}
              />
            </View>
            {amountError ? (
              <Text style={styles.amountErrorText}>{amountError}</Text>
            ) : null}

            {/* Chip Kategori Cepat */}
            <Text style={styles.fieldLabel}>Pilih Kategori</Text>
            <View style={styles.chipsWrap}>
              {categories.map((cat) => {
                const selected = category === cat;
                return (
                  <ScalePressable
                    key={cat}
                    scaleTo={0.95}
                    onPress={() => setCategory(cat)}
                  >
                    <View
                      style={[styles.chip, selected && styles.chipActive]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </View>
                  </ScalePressable>
                );
              })}
            </View>

            <DateSelectorField
              label="Tanggal Transaksi"
              valueISO={dateISO}
              onChange={setDateISO}
            />

            {/* Catatan Singkat */}
            <Text style={styles.fieldLabel}>Catatan Singkat (Opsional)</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={
                isIncome
                  ? 'Contoh: Pesanan 30 kotak pengajian'
                  : 'Contoh: Beli 2 tabung gas 3kg'
              }
              placeholderTextColor={COLORS.inkMuted}
              style={styles.noteInput}
            />

            <PrimaryButton
              label={isIncome ? 'Simpan Uang Masuk' : 'Simpan Uang Keluar'}
              icon="check"
              variant="pandan"
              onPress={handleSave}
              style={styles.saveBtn}
            />
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  sheet: {
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
    maxHeight: '85%',
  },
  handleTouch: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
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
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingBottom: 6,
  },
  typeTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 6,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  typeBtnIncomeActive: {
    backgroundColor: COLORS.accentEmerald,
  },
  typeBtnExpenseActive: {
    backgroundColor: COLORS.accentDanger,
  },
  typeLabel: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkSecondary,
  },
  typeLabelActive: {
    color: COLORS.inkInverse,
  },
  fieldLabel: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    marginBottom: 8,
  },
  amountBox: {
    minHeight: 58,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  amountPrefix: {
    fontFamily: FONT.extraBold,
    fontSize: 20,
    lineHeight: 26,
    fontVariant: ['tabular-nums'],
  },
  amountInput: {
    flex: 1,
    minHeight: 52,
    fontFamily: FONT.extraBold,
    fontSize: 24,
    lineHeight: 30,
    fontVariant: ['tabular-nums'],
  },
  amountErrorText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentDanger,
    marginTop: -10,
    marginBottom: 14,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.accentPandan,
  },
  chipText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  chipTextActive: {
    color: COLORS.inkInverse,
  },
  noteInput: {
    minHeight: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 15,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    marginBottom: 18,
  },
  saveBtn: {
    minHeight: 54,
  },
});
