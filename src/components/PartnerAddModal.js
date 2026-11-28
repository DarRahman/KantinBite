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
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { PrimaryButton } from './UiPrimitives';

/**
 * PartnerAddModal — Modal slide-up 60fps untuk mendaftarkan Mitra Kantin baru.
 */
export const PartnerAddModal = ({ visible, onClose, onAddPartner }) => {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [pic, setPic] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dropSchedule, setDropSchedule] = useState('06:30 Pagi');
  const [fee, setFee] = useState('300');

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(480)).current;

  useEffect(() => {
    if (visible) {
      setName('');
      setPic('');
      setPhone('');
      setAddress('');
      setDropSchedule('06:30 Pagi');
      setFee('300');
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

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Nama kantin kosong', 'Tulis nama gerai kantin mitra.');
      return;
    }
    if (!pic.trim()) {
      Alert.alert('Nama pengurus kosong', 'Tulis nama pengurus kantin.');
      return;
    }
    const payload = {
      name: name.trim(),
      pic: pic.trim(),
      phone: phone.replace(/[^0-9]/g, '') || '081200000000',
      address: address.trim() || 'Area Kantin Mitra',
      dropSchedule: dropSchedule.trim() || '06:30 Pagi',
      fee: Math.max(0, parseInt(fee, 10) || 300),
      avgSold: '20 pcs / hari',
      favoriteMenu: 'Risol Ayam',
      absorption: 85,
      debt: 0,
    };
    handleClose(() => onAddPartner && onAddPartner(payload));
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
              <Text style={styles.title}>Tambah Mitra Kantin</Text>
              <Text style={styles.subtitle}>Simpan data gerai & kontak WA</Text>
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

          <PrimaryButton
            label="Simpan Mitra Baru"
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
