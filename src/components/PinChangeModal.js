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
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * PinChangeModal — Mendukung 3 mode keamanan PIN 6 angka:
 * - 'setup': buat PIN baru saat mengaktifkan kunci PIN pertama kali
 * - 'change': ganti PIN lama dengan PIN baru
 * - 'disable': verifikasi PIN lama sebelum menonaktifkan kunci PIN
 */
export const PinChangeModal = ({
  visible,
  mode = 'change',
  currentPin = '',
  onClose,
  onSavePin,
  onDisablePin,
}) => {
  const insets = useSafeAreaInsets();
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  const slideY = useRef(new Animated.Value(300)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
      setError('');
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
  }, [visible, mode, fade, slideY]);

  const cleanDigits = (v) => String(v || '').replace(/[^0-9]/g, '').slice(0, 6);

  const handleSubmit = () => {
    if (mode === 'disable') {
      if (oldPin !== String(currentPin || '')) {
        setError('PIN saat ini belum cocok.');
        return;
      }
      if (onDisablePin) onDisablePin();
      onClose();
      return;
    }

    if (mode === 'change' && currentPin && oldPin !== String(currentPin)) {
      setError('PIN saat ini belum cocok.');
      return;
    }
    if (newPin.length !== 6) {
      setError('PIN baru harus tepat 6 angka.');
      return;
    }
    if (newPin !== confirmPin) {
      setError('Konfirmasi PIN baru tidak sama.');
      return;
    }
    if (onSavePin) onSavePin(newPin);
    onClose();
  };

  const titleText =
    mode === 'setup'
      ? 'Aktifkan Kunci PIN'
      : mode === 'disable'
      ? 'Matikan Kunci PIN'
      : 'Ubah PIN Keamanan';

  const subtitleText =
    mode === 'setup'
      ? 'Buat 6 angka PIN untuk mengunci buku kas toko ini'
      : mode === 'disable'
      ? 'Masukkan PIN saat ini untuk membuka kunci tanpa PIN'
      : 'Gunakan 6 angka yang mudah diingat';

  const ctaText =
    mode === 'setup'
      ? 'Aktifkan Kunci PIN'
      : mode === 'disable'
      ? 'Matikan Kunci PIN'
      : 'Simpan PIN Baru';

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
              transform: [{ translateY: slideY }],
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>{titleText}</Text>
              <Text style={styles.subtitle}>{subtitleText}</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup pengaturan PIN"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          {mode !== 'setup' ? (
            <>
              <Text style={styles.label}>PIN Saat Ini</Text>
              <TextInput
                value={oldPin}
                onChangeText={(t) => {
                  setOldPin(cleanDigits(t));
                  setError('');
                }}
                placeholder="6 angka PIN sekarang"
                placeholderTextColor={COLORS.inkMuted}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                style={styles.input}
              />
            </>
          ) : null}

          {mode !== 'disable' ? (
            <>
              <Text style={styles.label}>PIN Baru (6 Angka)</Text>
              <TextInput
                value={newPin}
                onChangeText={(t) => {
                  setNewPin(cleanDigits(t));
                  setError('');
                }}
                placeholder="Masukkan 6 angka baru"
                placeholderTextColor={COLORS.inkMuted}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                style={styles.input}
              />

              <Text style={styles.label}>Ulangi PIN Baru</Text>
              <TextInput
                value={confirmPin}
                onChangeText={(t) => {
                  setConfirmPin(cleanDigits(t));
                  setError('');
                }}
                placeholder="Ketik ulang 6 angka baru"
                placeholderTextColor={COLORS.inkMuted}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                style={styles.input}
              />
            </>
          ) : null}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <ScalePressable scaleTo={0.97} onPress={handleSubmit}>
            <View
              style={[
                styles.saveBtn,
                mode === 'disable' && styles.disableBtn,
              ]}
            >
              <AppIcon
                name="lock"
                size={17}
                color={mode === 'disable' ? COLORS.accentDanger : COLORS.inkInverse}
              />
              <Text
                style={[
                  styles.saveBtnText,
                  mode === 'disable' && styles.disableBtnText,
                ]}
              >
                {ctaText}
              </Text>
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
    paddingTop: 10,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  input: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 14,
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    letterSpacing: 3,
    fontVariant: ['tabular-nums'],
  },
  errorText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentDanger,
    marginTop: 10,
  },
  saveBtn: {
    marginTop: 18,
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
  disableBtn: {
    backgroundColor: COLORS.tileRose,
  },
  disableBtnText: {
    color: COLORS.accentDanger,
  },
});
