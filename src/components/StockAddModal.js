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
import { PrimaryButton, ScalePressable } from './UiPrimitives';

const CATEGORIES = ['Bahan Kering', 'Bahan Basah', 'Operasional'];
const UNITS = ['kg', 'Liter', 'Butir', 'Tabung', 'Pcs'];

/**
 * StockAddModal — Modal slide-up 60fps untuk menambah bahan baku baru ke Gudang Stok.
 */
export const StockAddModal = ({ visible, onClose, onAddItem }) => {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Bahan Kering');
  const [unit, setUnit] = useState('kg');
  const [qty, setQty] = useState('2');
  const [minQty, setMinQty] = useState('1');
  const [validationError, setValidationError] = useState('');

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(440)).current;

  useEffect(() => {
    if (visible) {
      setName('');
      setCategory('Bahan Kering');
      setUnit('kg');
      setQty('2');
      setMinQty('1');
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
      setValidationError('Tulis nama bahan baku terlebih dahulu.');
      showToast({
        title: 'Nama bahan kosong',
        message: 'Tulis nama bahan baku terlebih dahulu.',
        tone: 'warning',
      });
      return;
    }
    setValidationError('');
    const numQty = Math.max(0, parseInt(qty, 10) || 0);
    const minNum = Math.max(1, parseInt(minQty, 10) || 1);
    const cap = Math.min(100, Math.round((numQty / (minNum * 2.5)) * 100));
    const newItem = {
      id: 'st_' + Date.now(),
      name: cleanName,
      category,
      unit,
      numQty,
      qty: `${numQty} ${unit}`,
      minNum,
      min: `${minNum} ${unit}`,
      cap,
      status: numQty <= minNum ? 'critical' : 'safe',
      icon: 'wheat_flour',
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
              <Text style={styles.title}>Tambah Bahan Baru</Text>
              <Text style={styles.subtitle}>Catat persediaan bahan dapur</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nama Bahan</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Contoh: Tepung Ketan, Santan"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Kelompok Bahan</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <ScalePressable
                  key={cat}
                  scaleTo={0.95}
                  onPress={() => setCategory(cat)}
                >
                  <View style={[styles.chip, active && styles.chipActive]}>
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {cat}
                    </Text>
                  </View>
                </ScalePressable>
              );
            })}
          </View>

          <Text style={styles.label}>Satuan</Text>
          <View style={styles.chipRow}>
            {UNITS.map((u) => {
              const active = unit === u;
              return (
                <ScalePressable
                  key={u}
                  scaleTo={0.95}
                  onPress={() => setUnit(u)}
                >
                  <View style={[styles.chip, active && styles.chipActive]}>
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {u}
                    </Text>
                  </View>
                </ScalePressable>
              );
            })}
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <Text style={styles.label}>Stok Sekarang</Text>
              <TextInput
                value={qty}
                onChangeText={(t) => setQty(t.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                placeholder="2"
                placeholderTextColor={COLORS.inkMuted}
                style={[styles.input, styles.numInput]}
              />
            </View>
            <View style={styles.gridCol}>
              <Text style={styles.label}>Batas Minimal</Text>
              <TextInput
                value={minQty}
                onChangeText={(t) => setMinQty(t.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                placeholder="1"
                placeholderTextColor={COLORS.inkMuted}
                style={[styles.input, styles.numInput]}
              />
            </View>
          </View>

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}

          <PrimaryButton
            label="Simpan ke Gudang"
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
  errorText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentDanger,
    marginTop: 10,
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
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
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
    color: COLORS.inkSecondary,
  },
  chipTextActive: {
    color: COLORS.inkInverse,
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
