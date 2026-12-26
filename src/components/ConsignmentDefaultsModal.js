import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatNumber } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const QUICK_FEES = [200, 300, 400, 500];
const QUICK_TIMES = ['06:00 Pagi', '06:30 Pagi', '07:00 Pagi'];
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * ConsignmentDefaultsModal — Atur potongan kantin dan jam antar pagi.
 */
export const ConsignmentDefaultsModal = ({ visible, profile, onClose, onSave }) => {
  const insets = useSafeAreaInsets();
  const [feeDigits, setFeeDigits] = useState('300');
  const [dropSchedule, setDropSchedule] = useState('06:30 Pagi');

  const slideY = useRef(new Animated.Value(300)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { dragY, panHandlers, resetDrag } = useSwipeDismiss(visible, onClose);

  useEffect(() => {
    if (visible) {
      resetDrag();
      setFeeDigits(String(Math.round(Number(profile?.defaultCanteenCut) || 300)));
      setDropSchedule(profile?.defaultDropSchedule || '06:30 Pagi');
      slideY.setValue(300);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 190,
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
  }, [visible, profile, fade, slideY, resetDrag]);

  const numericFee = Math.max(0, Math.round(Number(feeDigits) || 0));

  const handleSave = () => {
    onSave({
      defaultCanteenCut: numericFee,
      defaultDropSchedule: dropSchedule.trim() || '06:30 Pagi',
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlayWrap}
      >
        <Animated.View style={[styles.backdrop, { opacity: fade }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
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
          <View {...panHandlers} style={styles.handleTouch}>
            <View style={styles.handle} />
          </View>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Potongan & Jam Antar</Text>
              <Text style={styles.subtitle}>
                Nilai awal potongan kantin dan jam antar tiap pagi
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup potongan dan jam antar"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Potongan Kantin (per pcs)</Text>
          <View style={styles.rpInputWrap}>
            <Text style={styles.rpPrefix}>Rp</Text>
            <TextInput
              value={feeDigits ? formatNumber(Number(feeDigits)) : ''}
              onChangeText={(t) => setFeeDigits(t.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="300"
              placeholderTextColor={COLORS.inkMuted}
              keyboardType="number-pad"
              style={styles.rpInput}
            />
            <Text style={styles.rpSuffix}>/pcs</Text>
          </View>

          <View style={styles.chipRow}>
            {QUICK_FEES.map((fee) => {
              const active = numericFee === fee;
              return (
                <ScalePressable
                  key={fee}
                  scaleTo={0.95}
                  onPress={() => setFeeDigits(String(fee))}
                >
                  <View style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      Rp {fee}
                    </Text>
                  </View>
                </ScalePressable>
              );
            })}
          </View>

          <Text style={styles.label}>Jam Antar Pagi</Text>
          <TextInput
            value={dropSchedule}
            onChangeText={setDropSchedule}
            placeholder="06:30 Pagi"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <View style={styles.chipRow}>
            {QUICK_TIMES.map((time) => {
              const active = dropSchedule.trim().toLowerCase() === time.toLowerCase();
              return (
                <ScalePressable
                  key={time}
                  scaleTo={0.95}
                  onPress={() => setDropSchedule(time)}
                >
                  <View style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {time}
                    </Text>
                  </View>
                </ScalePressable>
              );
            })}
          </View>

          <ScalePressable scaleTo={0.97} onPress={handleSave}>
            <View style={styles.saveBtn}>
              <AppIcon name="check" size={18} color={COLORS.inkInverse} />
              <Text style={styles.saveBtnText}>Simpan Pengaturan</Text>
            </View>
          </ScalePressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    flex: 1,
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
    paddingTop: 4,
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
    marginBottom: 10,
    gap: 10,
  },
  headerLeft: {
    flex: 1,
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
  label: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 12,
    marginBottom: 6,
  },
  rpInputWrap: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rpPrefix: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkSecondary,
  },
  rpInput: {
    flex: 1,
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    paddingVertical: 10,
  },
  rpSuffix: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  input: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 14,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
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
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  chipTextActive: {
    color: COLORS.inkInverse,
  },
  saveBtn: {
    marginTop: 20,
    minHeight: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkInverse,
  },
});
