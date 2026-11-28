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
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { PrimaryButton, ScalePressable } from './UiPrimitives';

/**
 * BackupRestoreModal — Modal slide-up 60fps untuk memulihkan salinan data usaha lokal.
 */
export const BackupRestoreModal = ({ visible, onClose, onRestore }) => {
  const insets = useSafeAreaInsets();
  const [backupText, setBackupText] = useState('');
  const [errorText, setErrorText] = useState('');
  const [busy, setBusy] = useState(false);

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(480)).current;

  useEffect(() => {
    if (visible) {
      setBackupText('');
      setErrorText('');
      setBusy(false);
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(480);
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
        toValue: 480,
        duration: 170,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const handlePaste = async () => {
    try {
      const clip = await Clipboard.getStringAsync();
      if (!clip || !clip.trim()) {
        setErrorText('Papan klip masih kosong. Salin teks cadangan terlebih dahulu.');
        return;
      }
      setErrorText('');
      setBackupText(clip);
    } catch {
      setErrorText('Gagal membaca papan klip. Tempel manual ke kolom di bawah.');
    }
  };

  const handleConfirmRestore = async () => {
    const clean = backupText.trim();
    if (!clean) {
      setErrorText('Tempel teks salinan data usaha terlebih dahulu.');
      return;
    }
    setBusy(true);
    setErrorText('');
    try {
      const ok = await onRestore(clean);
      if (ok) {
        handleClose();
      } else {
        setErrorText('Format salinan data tidak sesuai. Pastikan menyalin seluruh teks cadangan.');
      }
    } catch {
      setErrorText('Format salinan data tidak sesuai. Pastikan menyalin seluruh teks cadangan.');
    } finally {
      setBusy(false);
    }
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
              <Text style={styles.title}>Pulihkan Salinan Data</Text>
              <Text style={styles.subtitle}>Tempel cadangan catatan usaha Anda</Text>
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

          <View style={styles.labelRow}>
            <Text style={styles.label}>Teks Salinan Cadangan</Text>
            <ScalePressable
              scaleTo={0.95}
              onPress={handlePaste}
              accessibilityLabel="Tempel dari papan klip"
            >
              <View style={styles.pastePill}>
                <AppIcon name="copy" size={13} color={COLORS.inkPrimary} />
                <Text style={styles.pasteText}>Tempel</Text>
              </View>
            </ScalePressable>
          </View>

          <TextInput
            value={backupText}
            onChangeText={(t) => {
              setErrorText('');
              setBackupText(t);
            }}
            multiline
            textAlignVertical="top"
            placeholder="Tempel teks salinan data usaha KantinBite di sini..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.textArea}
          />

          <PrimaryButton
            label={busy ? 'Memulihkan...' : 'Pulihkan Data Sekarang'}
            icon="check"
            disabled={busy}
            onPress={handleConfirmRestore}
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
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 8,
  },
  label: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  pastePill: {
    minHeight: 32,
    paddingHorizontal: 11,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pasteText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
  textArea: {
    minHeight: 132,
    maxHeight: 180,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    padding: 13,
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  submitBtn: {
    minHeight: 54,
    marginTop: 16,
  },
});
