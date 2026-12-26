import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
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

/**
 * DebtAddModal — Lembar catat piutang manual (pilih dari mitra kantin atau tulis pelanggan baru).
 */
export const DebtAddModal = ({ visible, canteens = [], onClose, onSaveDebt }) => {
  const insets = useSafeAreaInsets();
  const [selectedCanteenId, setSelectedCanteenId] = useState('');
  const [borrowerName, setBorrowerName] = useState('');
  const [picName, setPicName] = useState('');
  const [phone, setPhone] = useState('');
  const [amountDigits, setAmountDigits] = useState('');
  const [itemsNote, setItemsNote] = useState('');
  const [dueDate, setDueDate] = useState('Hari Ini (Sesi Sore)');
  const [error, setError] = useState('');

  const slideY = useRef(new Animated.Value(320)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setSelectedCanteenId('');
      setBorrowerName('');
      setPicName('');
      setPhone('');
      setAmountDigits('');
      setItemsNote('');
      setDueDate('Hari Ini (Sesi Sore)');
      setError('');
      slideY.setValue(320);
      fade.setValue(0);
      const useNativeDriver = Platform.OS !== 'web';
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 190, useNativeDriver }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver,
        }),
      ]).start();
    }
  }, [visible, fade, slideY]);

  const handlePickCanteen = (canteen) => {
    setSelectedCanteenId(canteen.id);
    setBorrowerName(canteen.name || '');
    setPicName(canteen.pic || '');
    setPhone(canteen.phone || '');
    setError('');
  };

  const handleSave = () => {
    const cleanName = borrowerName.trim();
    const numAmount = Math.round(Number(amountDigits) || 0);
    if (!cleanName) {
      setError('Nama kantin atau peminjam wajib diisi.');
      return;
    }
    if (numAmount <= 0) {
      setError('Masukkan nominal piutang lebih dari Rp 0.');
      return;
    }
    onSaveDebt({
      canteenId: selectedCanteenId || null,
      canteenName: cleanName,
      pic: picName.trim() || cleanName,
      phone: phone.replace(/[^0-9]/g, ''),
      amount: numAmount,
      items: itemsNote.trim() || 'Piutang titipan / kasbon kue',
      dueDate: dueDate.trim() || 'Hari Ini (Sesi Sore)',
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
              transform: [{ translateY: slideY }],
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Catat Piutang Baru</Text>
              <Text style={styles.subtitle}>
                Catat setoran tertunda dari kantin atau pesanan belum dibayar
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup form piutang"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {canteens.length > 0 ? (
              <>
                <Text style={styles.label}>Pilih Cepat dari Mitra Kantin</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {canteens.map((c) => {
                    const active = selectedCanteenId === c.id;
                    return (
                      <ScalePressable
                        key={c.id}
                        scaleTo={0.95}
                        onPress={() => handlePickCanteen(c)}
                      >
                        <View style={[styles.chip, active && styles.chipActive]}>
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>
                            {c.name}
                          </Text>
                        </View>
                      </ScalePressable>
                    );
                  })}
                </ScrollView>
              </>
            ) : null}

            <Text style={styles.label}>Nama Kantin / Peminjam</Text>
            <TextInput
              value={borrowerName}
              onChangeText={(t) => {
                setBorrowerName(t);
                setSelectedCanteenId('');
                setError('');
              }}
              placeholder="Contoh: Kantin SMAN 1 atau Ibu Rina"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Nominal Piutang</Text>
            <View style={styles.rpWrap}>
              <Text style={styles.rpPrefix}>Rp</Text>
              <TextInput
                value={amountDigits ? formatNumber(Number(amountDigits)) : ''}
                onChangeText={(t) => {
                  setAmountDigits(t.replace(/[^0-9]/g, '').slice(0, 9));
                  setError('');
                }}
                placeholder="35.000"
                placeholderTextColor={COLORS.inkMuted}
                keyboardType="number-pad"
                style={styles.rpInput}
              />
            </View>

            <Text style={styles.label}>Keterangan Kue / Catatan</Text>
            <TextInput
              value={itemsNote}
              onChangeText={setItemsNote}
              placeholder="Contoh: 20 Risol Ayam & 10 Pastel"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>Nama Pengurus</Text>
                <TextInput
                  value={picName}
                  onChangeText={setPicName}
                  placeholder="Contoh: Bu Siti"
                  placeholderTextColor={COLORS.inkMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Nomor WA</Text>
                <TextInput
                  value={phone}
                  onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ''))}
                  placeholder="0812xxxxxxxx"
                  placeholderTextColor={COLORS.inkMuted}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Jatuh Tempo / Waktu Tagih</Text>
            <TextInput
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="Hari Ini (Sesi Sore)"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <ScalePressable scaleTo={0.97} onPress={handleSave}>
              <View style={styles.saveBtn}>
                <AppIcon name="check" size={18} color={COLORS.inkInverse} />
                <Text style={styles.saveBtnText}>Simpan ke Buku Piutang</Text>
              </View>
            </ScalePressable>
          </ScrollView>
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
    maxHeight: '88%',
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
  chipRow: {
    gap: 8,
    paddingBottom: 2,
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
  },
  chipTextActive: {
    color: COLORS.inkInverse,
  },
  input: {
    minHeight: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 14,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  rpWrap: {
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
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkSecondary,
  },
  rpInput: {
    flex: 1,
    fontFamily: FONT.extraBold,
    fontSize: 17,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    paddingVertical: 10,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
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
    marginBottom: 6,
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
