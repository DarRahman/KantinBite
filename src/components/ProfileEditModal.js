import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Alert,
  StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const getInitials = (name = 'KB') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

/**
 * ProfileEditModal — Lembar edit profil usaha, kontak nota WA, dan logo toko.
 */
export const ProfileEditModal = ({ visible, profile, onClose, onSave }) => {
  const insets = useSafeAreaInsets();
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [logoUri, setLogoUri] = useState(null);
  const [error, setError] = useState('');

  const slideY = useRef(new Animated.Value(320)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setBusinessName(profile?.businessName || '');
      setOwnerName(profile?.ownerName || '');
      setPhone(profile?.phone || '');
      setAddress(profile?.address || '');
      setLogoUri(profile?.logoUri || null);
      setError('');
      slideY.setValue(320);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 190, useNativeDriver: true }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 90,
          friction: 13,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, profile, fade, slideY]);

  const handlePickLogo = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setLogoUri(res.assets[0].uri);
      }
    } catch {
      Alert.alert('Gagal Membuka Galeri', 'Silakan coba pilih foto logo sekali lagi.');
    }
  };

  const handleSave = () => {
    const biz = businessName.trim();
    const owner = ownerName.trim();
    if (!biz) {
      setError('Nama dapur atau usaha wajib diisi.');
      return;
    }
    if (!owner) {
      setError('Nama pemilik wajib diisi.');
      return;
    }
    onSave({
      businessName: biz,
      ownerName: owner,
      phone: phone.trim(),
      address: address.trim(),
      logoUri,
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
            <View>
              <Text style={styles.title}>Ubah Profil Toko</Text>
              <Text style={styles.subtitle}>Tampil di Beranda dan bagian atas Nota WA</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup form profil"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Logo Toko */}
            <View style={styles.logoSection}>
              {logoUri ? (
                <Image source={{ uri: logoUri }} style={styles.logoPreview} resizeMode="cover" />
              ) : (
                <View style={styles.logoFallback}>
                  <Text style={styles.logoFallbackText}>
                    {getInitials(businessName || profile?.businessName)}
                  </Text>
                </View>
              )}
              <View style={styles.logoActions}>
                <ScalePressable scaleTo={0.96} onPress={handlePickLogo}>
                  <View style={styles.pickLogoBtn}>
                    <AppIcon name="camera" size={15} color={COLORS.inkPrimary} />
                    <Text style={styles.pickLogoText}>
                      {logoUri ? 'Ganti Foto Logo' : 'Pilih Logo Toko'}
                    </Text>
                  </View>
                </ScalePressable>
                {logoUri ? (
                  <ScalePressable scaleTo={0.96} onPress={() => setLogoUri(null)}>
                    <View style={styles.removeLogoBtn}>
                      <Text style={styles.removeLogoText}>Hapus Logo</Text>
                    </View>
                  </ScalePressable>
                ) : null}
              </View>
            </View>

            <Text style={styles.label}>Nama Dapur / Usaha</Text>
            <TextInput
              value={businessName}
              onChangeText={(t) => {
                setBusinessName(t);
                setError('');
              }}
              placeholder="Contoh: Dapur Kue Bu Ani"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Nama Pemilik</Text>
            <TextInput
              value={ownerName}
              onChangeText={(t) => {
                setOwnerName(t);
                setError('');
              }}
              placeholder="Contoh: Bunda Ani"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Nomor WhatsApp Usaha</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="0812xxxxxxxx"
              placeholderTextColor={COLORS.inkMuted}
              keyboardType="phone-pad"
              style={styles.input}
            />

            <Text style={styles.label}>Alamat Dapur / Lapak</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Jl. Melati No. 12"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.input}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <ScalePressable scaleTo={0.97} onPress={handleSave}>
              <View style={styles.saveBtn}>
                <AppIcon name="check" size={18} color={COLORS.inkInverse} />
                <Text style={styles.saveBtnText}>Simpan Profil Toko</Text>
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
    marginBottom: 14,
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
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    padding: 12,
    marginBottom: 4,
  },
  logoPreview: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
  },
  logoFallback: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoFallbackText: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 22,
    color: COLORS.inkInverse,
  },
  logoActions: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickLogoBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pickLogoText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
  removeLogoBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeLogoText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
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
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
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
    backgroundColor: COLORS.charcoal,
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
