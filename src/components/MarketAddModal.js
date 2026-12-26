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
import { showToast } from './AppFeedback';
import { AppIcon } from './AppIcon';
import { PrimaryButton } from './UiPrimitives';

/**
 * MarketAddModal — Modal slide-up 60fps untuk menambah item belanja pasar subuh.
 */
export const MarketAddModal = ({ visible, onClose, onAddItem }) => {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [qtyNeeded, setQtyNeeded] = useState('');
  const [estCost, setEstCost] = useState('');
  const [note, setNote] = useState('');
  const [validationError, setValidationError] = useState('');

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(440)).current;

  useEffect(() => {
    if (visible) {
      setName('');
      setQtyNeeded('');
      setEstCost('');
      setNote('');
      setValidationError('');
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(440);
      const useNativeDriver = Platform.OS !== 'web';
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver,
          damping: 22,
          stiffness: 230,
          mass: 0.9,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    const useNativeDriver = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 460,
        duration: 170,
        useNativeDriver,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const handleSave = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setValidationError('Tulis barang yang ingin dibeli di pasar.');
      showToast({
        title: 'Nama barang kosong',
        message: 'Tulis barang yang ingin dibeli di pasar.',
        tone: 'warning',
      });
      return;
    }
    setValidationError('');
    const costNum = Math.max(0, parseInt(estCost, 10) || 0);
    const newItem = {
      id: 'mk_' + Date.now(),
      name: cleanName,
      qtyNeeded: qtyNeeded.trim() || '1 paket',
      estCost: costNum,
      note: note.trim() || 'Belanja pasar subuh',
      icon: 'shopping-basket',
      checked: true,
    };
    handleClose(() => onAddItem && onAddItem(newItem));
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
              <Text style={styles.title}>Tambah Daftar Belanja</Text>
              <Text style={styles.subtitle}>Catat barang & perkiraan biaya</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nama Barang</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Contoh: Minyak Goreng, Telur Ayam"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <Text style={styles.label}>Jumlah / Takaran</Text>
              <TextInput
                value={qtyNeeded}
                onChangeText={setQtyNeeded}
                placeholder="mis. 2 Kg"
                placeholderTextColor={COLORS.inkMuted}
                style={styles.input}
              />
            </View>
            <View style={styles.gridCol}>
              <Text style={styles.label}>Perkiraan Biaya (Rp)</Text>
              <TextInput
                value={estCost}
                onChangeText={(t) => setEstCost(t.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                placeholder="35000"
                placeholderTextColor={COLORS.inkMuted}
                style={[styles.input, styles.numInput]}
              />
            </View>
          </View>

          <Text style={styles.label}>Catatan Singkat (Opsional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Contoh: Beli di lapak langganan"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}

          <PrimaryButton
            label="Tambahkan ke Daftar"
            icon="check"
            onPress={handleSave}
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
  errorText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentDanger,
    marginTop: 10,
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
    marginBottom: 10,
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
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  numInput: {
    fontFamily: FONT.bold,
    fontVariant: ['tabular-nums'],
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  gridCol: {
    flex: 1,
  },
  submitBtn: {
    minHeight: 54,
    marginTop: 18,
  },
});
