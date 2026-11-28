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
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { PrimaryButton } from './UiPrimitives';

/**
 * ProfileEditModal — Modal slide-up 60fps untuk mengubah profil dapur & pemilik usaha.
 */
export const ProfileEditModal = ({ visible, profile, onClose, onSave }) => {
  const insets = useSafeAreaInsets();
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(460)).current;

  useEffect(() => {
    if (visible) {
      setBusinessName(profile?.businessName || '');
      setOwnerName(profile?.ownerName || '');
      setPhone(profile?.phone || '');
      setAddress(profile?.address || '');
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
  }, [visible, profile, backdropOpacity, sheetTranslateY]);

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
    if (!businessName.trim()) {
      Alert.alert('Nama usaha kosong', 'Tulis nama dapur atau usaha Anda.');
      return;
    }
    if (!ownerName.trim()) {
      Alert.alert('Nama pemilik kosong', 'Tulis nama pemilik dapur.');
      return;
    }
    const payload = {
      businessName: businessName.trim(),
      ownerName: ownerName.trim(),
      phone: phone.replace(/[^0-9]/g, '') || '081234567890',
      address: address.trim() || 'Alamat dapur belum diisi',
    };
    handleClose(() => onSave && onSave(payload));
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
              <Text style={styles.title}>Ubah Profil Toko</Text>
              <Text style={styles.subtitle}>Tampil di Beranda & Nota WA</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nama Usaha / Dapur</Text>
          <TextInput
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Contoh: Dapur Berkah Bunda"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Nama Pemilik</Text>
          <TextInput
            value={ownerName}
            onChangeText={setOwnerName}
            placeholder="Contoh: Bunda Sumiati"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Nomor HP / WhatsApp</Text>
          <TextInput
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            placeholder="0812xxxxxxxx"
            placeholderTextColor={COLORS.inkMuted}
            style={[styles.input, styles.numInput]}
          />

          <Text style={styles.label}>Alamat Dapur</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Contoh: Jl. Kartini No. 18"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <PrimaryButton
            label="Simpan Perubahan"
            icon="check"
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
  submitBtn: {
    minHeight: 54,
    marginTop: 18,
  },
});
