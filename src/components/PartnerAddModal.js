import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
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
 * PartnerAddModal — Modal slide-up 60fps untuk mendaftar atau mengubah data Mitra Kantin.
 * Menggunakan komisi & jadwal bawaan dari preferensi toko tanpa angka serapan palsu.
 */
export const PartnerAddModal = ({
  visible,
  editingPartner = null,
  defaultFee = 300,
  defaultDropSchedule = '06:30 Pagi',
  onClose,
  onSavePartner,
}) => {
  const insets = useSafeAreaInsets();
  const isEditing = Boolean(editingPartner && editingPartner.id);
  const [name, setName] = useState('');
  const [pic, setPic] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dropSchedule, setDropSchedule] = useState(defaultDropSchedule);
  const [fee, setFee] = useState(String(defaultFee));
  const [validationError, setValidationError] = useState('');

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(480)).current;

  useEffect(() => {
    if (visible) {
      if (editingPartner) {
        setName(editingPartner.name || '');
        setPic(editingPartner.pic || '');
        setPhone(editingPartner.phone || '');
        setAddress(editingPartner.address || '');
        setDropSchedule(editingPartner.dropSchedule || defaultDropSchedule);
        setFee(String(Math.round(Number(editingPartner.fee ?? defaultFee))));
      } else {
        setName('');
        setPic('');
        setPhone('');
        setAddress('');
        setDropSchedule(defaultDropSchedule || '06:30 Pagi');
        setFee(String(Math.round(Number(defaultFee) || 300)));
      }
      setValidationError('');
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(480);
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
  }, [visible, editingPartner, defaultFee, defaultDropSchedule, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    const useNativeDriver = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 480,
        duration: 170,
        useNativeDriver,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const handleSave = () => {
    if (!name.trim()) {
      setValidationError('Tulis nama gerai kantin mitra terlebih dahulu.');
      showToast({
        title: 'Nama kantin kosong',
        message: 'Tulis nama gerai kantin mitra.',
        tone: 'warning',
      });
      return;
    }
    if (!pic.trim()) {
      setValidationError('Tulis nama pengurus kantin terlebih dahulu.');
      showToast({
        title: 'Nama pengurus kosong',
        message: 'Tulis nama pengurus kantin.',
        tone: 'warning',
      });
      return;
    }
    setValidationError('');
    const payload = {
      name: name.trim(),
      pic: pic.trim(),
      phone: phone.replace(/[^0-9]/g, ''),
      address: address.trim() || 'Area Kantin Mitra',
      dropSchedule: dropSchedule.trim() || defaultDropSchedule || '06:30 Pagi',
      fee: Math.max(0, parseInt(fee, 10) || 0),
    };
    handleClose(() => onSavePartner && onSavePartner(payload, editingPartner?.id || null));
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
              <Text style={styles.title}>
                {isEditing ? 'Ubah Data Mitra' : 'Tambah Mitra Kantin'}
              </Text>
              <Text style={styles.subtitle}>
                {isEditing
                  ? 'Perbarui nama gerai, pengurus & kontak WA'
                  : 'Simpan data gerai & kontak WA'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.label}>Nama Kantin / Warung</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Contoh: Kantin SMAN 1"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Nama Pengurus Kantin</Text>
            <TextInput
              value={pic}
              onChangeText={setPic}
              placeholder="Contoh: Ibu Wati"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Nomor WhatsApp</Text>
            <TextInput
              value={phone}
              onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              placeholder="0812xxxxxxxx"
              placeholderTextColor={COLORS.inkMuted}
              style={[styles.input, styles.numInput]}
            />

            <Text style={styles.label}>Lokasi Gerai</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Contoh: Gedung Belakang Lantai 1"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <View style={styles.gridRow}>
              <View style={styles.gridCol}>
                <Text style={styles.label}>Jadwal Antar</Text>
                <TextInput
                  value={dropSchedule}
                  onChangeText={setDropSchedule}
                  placeholder="06:30 Pagi"
                  placeholderTextColor={COLORS.inkMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.gridCol}>
                <Text style={styles.label}>Pot. Kantin (Rp)</Text>
                <TextInput
                  value={fee}
                  onChangeText={(t) => setFee(t.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="300"
                  placeholderTextColor={COLORS.inkMuted}
                  style={[styles.input, styles.numInput]}
                />
              </View>
            </View>
          </ScrollView>

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}

          <PrimaryButton
            label={isEditing ? 'Simpan Perubahan' : 'Simpan Mitra Baru'}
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
    maxHeight: '86%',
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
    marginTop: 16,
  },
});
