import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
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
import { triggerSuccessHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { PrimaryButton } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * DrawerCheckModal — Lembar Cek Laci Sore modular dengan animasi slide-up 60fps.
 */
export const DrawerCheckModal = ({
  visible,
  systemBalance = 0,
  onClose,
  onSave,
}) => {
  const insets = useSafeAreaInsets();
  const [physicalInput, setPhysicalInput] = useState('');
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(380)).current;
  const { dragY, panHandlers } = useSwipeDismiss(visible, () => onClose && onClose());

  useEffect(() => {
    if (visible) {
      setPhysicalInput(String(Math.round(Number(systemBalance) || 0)));
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(380);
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
  }, [visible, systemBalance, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 400,
        duration: 170,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const livePhysicalVal = Number(String(physicalInput).replace(/[^0-9]/g, '')) || 0;
  const liveDiff = livePhysicalVal - Math.round(Number(systemBalance) || 0);

  const handleConfirm = () => {
    triggerSuccessHaptic();
    handleClose(() => {
      onSave && onSave(livePhysicalVal);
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
            <Text style={styles.title}>Cek Laci Sore</Text>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup cek laci"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.desc}>
            Hitung uang tunai yang ada di laci saat ini, lalu bandingkan dengan catatan buku kas.
          </Text>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Catatan Buku Kas</Text>
            <Text style={styles.summaryVal}>{formatRupiah(systemBalance)}</Text>
          </View>

          <Text style={styles.inputLabel}>Uang Fisik di Laci (Rp)</Text>
          <TextInput
            value={formatDigitsWithDots(physicalInput)}
            onChangeText={(t) => setPhysicalInput(t.replace(/[^0-9]/g, ''))}
            keyboardType="numeric"
            placeholder="Contoh: 888.000"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <View
            style={[
              styles.diffBanner,
              {
                backgroundColor:
                  liveDiff === 0
                    ? COLORS.tileSage
                    : liveDiff > 0
                    ? COLORS.tileSand
                    : COLORS.tileRose,
              },
            ]}
          >
            <Text
              style={[
                styles.diffText,
                {
                  color:
                    liveDiff === 0
                      ? COLORS.accentEmerald
                      : liveDiff > 0
                      ? COLORS.accentAmber
                      : COLORS.accentDanger,
                },
              ]}
            >
              {liveDiff === 0
                ? 'Pas! Uang di laci cocok 100% dengan catatan.'
                : liveDiff > 0
                ? `Uang di laci lebih ${formatRupiah(liveDiff)} dari catatan.`
                : `Uang di laci kurang ${formatRupiah(Math.abs(liveDiff))} dari catatan.`}
            </Text>
          </View>

          <PrimaryButton
            label="Simpan Hasil Cek Laci"
            icon="check"
            onPress={handleConfirm}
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
    paddingTop: 10,
    maxHeight: '85%',
  },
  handleTouch: {
    paddingVertical: 10,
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
    marginBottom: 8,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.inkPrimary,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desc: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkSecondary,
    marginBottom: 16,
  },
  summaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  summaryLabel: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  summaryVal: {
    fontFamily: FONT.extraBold,
    fontSize: 17,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  inputLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    marginBottom: 8,
  },
  input: {
    minHeight: 52,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    fontFamily: FONT.bold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginBottom: 12,
  },
  diffBanner: {
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 18,
  },
  diffText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 19,
  },
});
