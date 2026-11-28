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
import { AppIcon } from './AppIcon';
import { PrimaryButton } from './UiPrimitives';

/**
 * PinChangeModal — Modal slide-up 60fps untuk mengganti PIN keamanan 6 digit toko.
 */
export const PinChangeModal = ({ visible, currentPin = '123456', onClose, onSavePin }) => {
  const insets = useSafeAreaInsets();
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [errorText, setErrorText] = useState('');

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(460)).current;

  useEffect(() => {
    if (visible) {
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
      setErrorText('');
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(460);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 22,
          stiffness: 230,
          mass: 0.9,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 460,
        duration: 170,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const handleSubmit = () => {
    if (oldPin !== String(currentPin || '123456')) {
      setErrorText('PIN lama belum cocok. Periksa kembali angka PIN Anda.');
      return;
    }
    if (newPin.length !== 6) {
      setErrorText('PIN baru wajib terdiri dari tepat 6 angka.');
      return;
    }
    if (newPin !== confirmPin) {
      setErrorText('Konfirmasi PIN baru belum sama.');
      return;
    }
    setErrorText('');
    handleClose(() => onSavePin && onSavePin(newPin));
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
              transform: [{ translateY: sheetTranslateY }],
            },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Ubah PIN Keamanan</Text>
              <Text style={styles.subtitle}>Gunakan 6 angka yang mudah diingat</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          {errorText ? (
            <View style={styles.errorBox}>
              <AppIcon name="alert-circle" size={16} color={COLORS.accentDanger} />
              <Text style={styles.errorText}>{errorText}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>PIN Lama (6 Angka)</Text>
          <TextInput
            value={oldPin}
            onChangeText={(t) => {
              setErrorText('');
              setOldPin(t.replace(/[^0-9]/g, '').slice(0, 6));
            }}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            placeholder="Masukkan PIN saat ini"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>PIN Baru (6 Angka)</Text>
          <TextInput
            value={newPin}
            onChangeText={(t) => {
              setErrorText('');
              setNewPin(t.replace(/[^0-9]/g, '').slice(0, 6));
            }}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            placeholder="Masukkan 6 angka baru"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Ulangi PIN Baru</Text>
          <TextInput
            value={confirmPin}
            onChangeText={(t) => {
              setErrorText('');
              setConfirmPin(t.replace(/[^0-9]/g, '').slice(0, 6));
            }}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            placeholder="Ketik ulang PIN baru"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <PrimaryButton
            label="Simpan PIN Baru"
            icon="lock"
            onPress={handleSubmit}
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
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    backgroundColor: COLORS.tileRose,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  errorText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentDanger,
  },
  label: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  submitBtn: {
    minHeight: 54,
    marginTop: 18,
  },
});
