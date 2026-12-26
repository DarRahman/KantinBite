import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Switch,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { resolveReceiptFooter } from '../utils/calculations';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * ReceiptSettingsModal — Pengaturan tampilan Nota & Struk WA beserta pratinjau langsung.
 */
export const ReceiptSettingsModal = ({ visible, profile, onClose, onSave }) => {
  const insets = useSafeAreaInsets();
  const [footerNote, setFooterNote] = useState('');
  const [showAddress, setShowAddress] = useState(true);
  const [showPhone, setShowPhone] = useState(true);

  const slideY = useRef(new Animated.Value(320)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { dragY, panHandlers, resetDrag } = useSwipeDismiss(visible, onClose);

  useEffect(() => {
    if (visible) {
      resetDrag();
      setFooterNote(resolveReceiptFooter(profile?.receiptFooter));
      setShowAddress(profile?.receiptShowAddress !== false);
      setShowPhone(profile?.receiptShowPhone !== false);
      slideY.setValue(320);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 190,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 90,
          friction: 13,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible, profile, fade, slideY, resetDrag]);

  const handleSave = () => {
    onSave({
      receiptFooter: footerNote.trim(),
      receiptShowAddress: showAddress,
      receiptShowPhone: showPhone,
    });
    onClose();
  };

  const bizName = profile?.businessName || 'Dapur Kue Anda';
  const bizAddress = profile?.address || 'Alamat dapur (isi di Profil Toko)';
  const bizPhone = profile?.phone || '0812-xxxx-xxxx';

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
              transform: [{ translateY: Animated.add(slideY, dragY) }],
            },
          ]}
        >
          <View {...panHandlers} style={styles.handleTouch}>
            <View style={styles.handle} />
          </View>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Pengaturan Nota & Struk WA</Text>
              <Text style={styles.subtitle}>
                Atur ucapan penutup dan info kontak pada nota
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup pengaturan nota"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Contoh Langsung Nota */}
            <Text style={styles.sectionLabel}>Contoh Nota</Text>
            <View style={styles.previewPaper}>
              <Text style={styles.previewBiz}>{bizName}</Text>
              {showAddress ? (
                <Text style={styles.previewMeta}>{bizAddress}</Text>
              ) : null}
              {showPhone ? (
                <Text style={styles.previewMeta}>WA: {bizPhone}</Text>
              ) : null}
              <View style={styles.previewDash} />
              <View style={styles.previewItemRow}>
                <Text style={styles.previewItemName}>2x Risol Ayam</Text>
                <Text style={styles.previewItemAmt}>Rp 2.400</Text>
              </View>
              <View style={styles.previewItemRow}>
                <Text style={styles.previewItemName}>1x Pastel Sayur</Text>
                <Text style={styles.previewItemAmt}>Rp 1.500</Text>
              </View>
              {footerNote.trim().length > 0 ? (
                <>
                  <View style={styles.previewDash} />
                  <Text style={styles.previewFooter}>{footerNote.trim()}</Text>
                </>
              ) : null}
            </View>

            {/* Pengaturan Tampilan */}
            <View style={styles.switchCard}>
              <View style={styles.switchRow}>
                <View style={styles.switchBody}>
                  <Text style={styles.switchTitle}>Tampilkan Alamat Dapur</Text>
                  <Text style={styles.switchSub}>Muncul di bawah nama usaha</Text>
                </View>
                <Switch
                  value={showAddress}
                  onValueChange={setShowAddress}
                  trackColor={{ false: '#E2E2E6', true: COLORS.accentPandan }}
                  thumbColor={COLORS.bgPure}
                  activeThumbColor={COLORS.bgPure}
                  ios_backgroundColor="#E2E2E6"
                />
              </View>
              <View style={styles.switchDivider} />
              <View style={styles.switchRow}>
                <View style={styles.switchBody}>
                  <Text style={styles.switchTitle}>Tampilkan Nomor WhatsApp</Text>
                  <Text style={styles.switchSub}>Memudahkan pelanggan pesan ulang</Text>
                </View>
                <Switch
                  value={showPhone}
                  onValueChange={setShowPhone}
                  trackColor={{ false: '#E2E2E6', true: COLORS.accentPandan }}
                  thumbColor={COLORS.bgPure}
                  activeThumbColor={COLORS.bgPure}
                  ios_backgroundColor="#E2E2E6"
                />
              </View>
            </View>

            <Text style={styles.label}>Catatan Penutup Nota (Opsional)</Text>
            <TextInput
              value={footerNote}
              onChangeText={setFooterNote}
              placeholder="Kosongkan bila tidak perlu catatan penutup"
              placeholderTextColor={COLORS.inkMuted}
              multiline
              style={styles.textArea}
            />

            <ScalePressable scaleTo={0.97} onPress={handleSave}>
              <View style={styles.saveBtn}>
                <AppIcon name="check" size={18} color={COLORS.inkInverse} />
                <Text style={styles.saveBtnText}>Simpan Pengaturan Nota</Text>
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
    paddingTop: 4,
    maxHeight: '85%',
  },
  scrollArea: {
    flexShrink: 1,
  },
  handleTouch: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  sectionLabel: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginBottom: 8,
  },
  previewPaper: {
    backgroundColor: '#FAFAFA',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 14,
  },
  previewBiz: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  previewMeta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  previewDash: {
    height: 1,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    marginVertical: 10,
  },
  previewItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  previewItemName: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkPrimary,
  },
  previewItemAmt: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  previewFooter: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    textAlign: 'center',
  },
  switchCard: {
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 10,
  },
  switchBody: {
    flex: 1,
  },
  switchTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  switchSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  switchDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  label: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginBottom: 6,
  },
  textArea: {
    minHeight: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    textAlignVertical: 'top',
  },
  saveBtn: {
    marginTop: 16,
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
