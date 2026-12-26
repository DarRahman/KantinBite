import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Switch,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { showToast } from '../components/AppFeedback';
import { AppIcon } from '../components/AppIcon';
import { PrimaryButton } from '../components/UiPrimitives';
import { createFreshShop } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatNumber } from '../utils/formatters';

const cleanDigits = (text = '') => String(text).replace(/[^0-9]/g, '');

/**
 * ShopSetupScreen — Layar pendaftaran toko baru dari Rp 0 dengan pilihan PIN fleksibel.
 * Kanvas putih murni (#FFFFFF) ramah satu tangan, selaras dengan WelcomeScreen & AuthScreen.
 */
export const ShopSetupScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [balanceText, setBalanceText] = useState('0');
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pinValue, setPinValue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const numericBalance = Number(cleanDigits(balanceText)) || 0;
  const displayBalance = balanceText === '' ? '' : formatNumber(numericBalance);

  const handleSubmit = async () => {
    const biz = businessName.trim();
    const owner = ownerName.trim();
    if (!biz) {
      showToast({
        title: 'Nama usaha belum diisi',
        message: 'Tulis nama dapur atau toko kue Anda terlebih dahulu.',
        tone: 'warning',
      });
      return;
    }
    if (!owner) {
      showToast({
        title: 'Nama pemilik belum diisi',
        message: 'Tulis nama panggilan pemilik atau pengelola toko.',
        tone: 'warning',
      });
      return;
    }
    const cleanPin = cleanDigits(pinValue);
    if (pinEnabled && cleanPin.length !== 6) {
      showToast({
        title: 'PIN harus 6 angka',
        message: 'Masukkan tepat 6 angka untuk mengunci buku kas, atau matikan saklar kunci PIN.',
        tone: 'warning',
      });
      return;
    }

    try {
      setSubmitting(true);
      await createFreshShop({
        businessName: biz,
        ownerName: owner,
        initialBalance: numericBalance,
        pinEnabled,
        pin: cleanPin,
      });
      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard' }],
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />

      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 16) + 6 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke layar sambutan"
        >
          <AppIcon name="arrow-left" size={20} color={COLORS.inkPrimary} />
        </TouchableOpacity>

        <View style={styles.stepBadge}>
          <Text style={styles.stepBadgeText}>Toko Baru</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 22) + 28 },
        ]}
      >
        <Text style={styles.title}>Buka Buku Kas{'\n'}Usaha Anda</Text>
        <Text style={styles.subtitle}>
          Mulai catatan baru yang bersih dari awal. Data tiap toko tersimpan terpisah di HP Anda.
        </Text>

        {/* Nama Usaha */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Nama Usaha / Dapur</Text>
          <TextInput
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Contoh: Dapur Kue Bu Rina"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
            returnKeyType="next"
          />
        </View>

        {/* Nama Pemilik */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Nama Pemilik</Text>
          <TextInput
            value={ownerName}
            onChangeText={setOwnerName}
            placeholder="Contoh: Ibu Rina"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
            returnKeyType="next"
          />
        </View>

        {/* Uang Kas Awal */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Uang Kas Awal di Laci</Text>
          <View style={styles.rupiahInputRow}>
            <Text style={styles.rupiahPrefix}>Rp</Text>
            <TextInput
              value={displayBalance}
              onChangeText={(txt) => setBalanceText(cleanDigits(txt))}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.rupiahInput}
            />
          </View>
          <Text style={styles.helperText}>
            Biarkan Rp 0 jika ingin mulai mencatat dari nol.
          </Text>
        </View>

        {/* Pilihan Keamanan PIN */}
        <View style={styles.pinCard}>
          <View style={styles.pinHeaderRow}>
            <View style={styles.pinIconWrap}>
              <AppIcon name="lock" size={18} color={COLORS.inkPrimary} />
            </View>
            <View style={styles.pinTextCol}>
              <Text style={styles.pinTitle}>Kunci dengan PIN 6 Angka</Text>
              <Text style={styles.pinSub}>
                {pinEnabled
                  ? 'PIN diminta setiap kali aplikasi dibuka kembali.'
                  : 'Kasir langsung terbuka tanpa PIN. Bisa dinyalakan kapan saja di Pengaturan.'}
              </Text>
            </View>
            <Switch
              value={pinEnabled}
              onValueChange={(val) => {
                setPinEnabled(val);
                if (!val) setPinValue('');
              }}
              trackColor={{ false: '#E2E4E8', true: COLORS.accentPandan }}
              thumbColor={COLORS.bgPure}
              activeThumbColor={COLORS.bgPure}
              ios_backgroundColor="#E2E4E8"
            />
          </View>

          {pinEnabled ? (
            <View style={styles.pinInputWrap}>
              <Text style={styles.pinInputLabel}>Buat PIN 6 Angka</Text>
              <TextInput
                value={pinValue}
                onChangeText={(txt) => setPinValue(cleanDigits(txt).slice(0, 6))}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                placeholder="Masukkan 6 angka rahasia"
                placeholderTextColor={COLORS.inkMuted}
                style={styles.pinInput}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.ctaWrap}>
          <PrimaryButton
            label={submitting ? 'Menyiapkan Toko...' : 'Buka Buku Kas'}
            icon="arrow-right"
            variant="pandan"
            disabled={submitting}
            onPress={handleSubmit}
            style={styles.ctaBtn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingBottom: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
  },
  stepBadgeText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  spacer: {
    width: 44,
    height: 44,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 10,
  },
  title: {
    fontFamily: FONT.extraBold,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.inkSecondary,
    marginTop: 8,
    marginBottom: 24,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    marginBottom: 8,
  },
  input: {
    minHeight: 52,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 16,
    fontFamily: FONT.medium,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.inkPrimary,
  },
  rupiahInputRow: {
    minHeight: 52,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rupiahPrefix: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkSecondary,
  },
  rupiahInput: {
    flex: 1,
    minHeight: 50,
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  helperText: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkMuted,
    marginTop: 6,
  },
  pinCard: {
    marginTop: 6,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.bgCanvas,
    padding: 16,
  },
  pinHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pinIconWrap: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinTextCol: {
    flex: 1,
  },
  pinTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  pinSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 3,
  },
  pinInputWrap: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  pinInputLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginBottom: 8,
  },
  pinInput: {
    minHeight: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgPure,
    paddingHorizontal: 14,
    fontFamily: FONT.bold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 4,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  ctaWrap: {
    marginTop: 26,
  },
  ctaBtn: {
    minHeight: 56,
  },
});
