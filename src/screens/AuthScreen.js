import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from '../components/AppIcon';
import { getProfile } from '../db/storage';
import { COLORS, RADIUS, SHADOWS, SPACING, TABULAR_NUMS, TYPOGRAPHY } from '../theme/tokens';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['clear', '0', 'back'],
];

export const AuthScreen = ({ navigation }) => {
  const [profile, setProfile] = useState({
    businessName: 'Dapur Berkah Bunda',
    ownerName: 'Bunda Sumiati',
    pin: '123456',
  });
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let mounted = true;
    getProfile().then((p) => {
      if (mounted && p) setProfile(p);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleDigit = (digit) => {
    if (pinInput.length >= 6) return;
    setErrorMsg('');
    const next = pinInput + digit;
    setPinInput(next);

    if (next.length === 6) {
      const targetPin = profile?.pin || '123456';
      if (next === targetPin) {
        setTimeout(() => {
          setPinInput('');
          navigation.replace('Dashboard');
        }, 120);
      } else {
        setErrorMsg('PIN belum cocok. Coba periksa kembali.');
        setTimeout(() => {
          setPinInput('');
        }, 380);
      }
    }
  };

  const handleBackspace = () => {
    if (pinInput.length === 0) return;
    setErrorMsg('');
    setPinInput((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setErrorMsg('');
    setPinInput('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Identitas Ringkas */}
        <View style={styles.brandRow}>
          <View style={styles.brandDot} />
          <Text style={styles.brandName}>KantinBite</Text>
        </View>

        {/* Ilustrasi Modern Flat Editorial menyatu langsung ke kanvas #F7F6F2 */}
        <View style={styles.heroWrap}>
          <Image
            source={EDITORIAL_ASSETS.authVendor}
            style={styles.heroImage}
            resizeMode="contain"
            accessibilityLabel="Ilustrasi pedagang jajanan pasar membawa nampan kue"
          />
        </View>

        {/* Sapaan & Instruksi PIN */}
        <View style={styles.headerBlock}>
          <Text style={styles.shopName} numberOfLines={1}>
            {profile.businessName}
          </Text>
          <Text style={styles.subtitle}>
            Masukkan 6 angka PIN untuk membuka catatan kas dapur
          </Text>
        </View>

        {/* Indikator 6 Titik PIN */}
        <View style={styles.dotsRow}>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const filled = idx < pinInput.length;
            const hasError = Boolean(errorMsg);
            return (
              <View
                key={idx}
                style={[
                  styles.dotBox,
                  filled && styles.dotBoxFilled,
                  hasError && styles.dotBoxError,
                ]}
              >
                {filled ? <View style={styles.dotCore} /> : null}
              </View>
            );
          })}
        </View>

        <View style={styles.feedbackSlot}>
          {errorMsg ? (
            <Text style={styles.errorText}>{errorMsg}</Text>
          ) : (
            <Text style={styles.hintText}>PIN bawaan: 123456</Text>
          )}
        </View>

        {/* Keypad Numerik Ergonomis (Minimal 56dp, nol efek 3D) */}
        <View style={styles.keypad}>
          {KEYPAD_ROWS.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.keypadRow}>
              {row.map((key) => {
                if (key === 'clear') {
                  return (
                    <TouchableOpacity
                      key={key}
                      activeOpacity={0.7}
                      onPress={handleClear}
                      style={[styles.keyBtn, styles.keyBtnMuted]}
                      accessibilityRole="button"
                      accessibilityLabel="Hapus semua"
                    >
                      <Text style={styles.keyActionText}>Ulang</Text>
                    </TouchableOpacity>
                  );
                }
                if (key === 'back') {
                  return (
                    <TouchableOpacity
                      key={key}
                      activeOpacity={0.7}
                      onPress={handleBackspace}
                      style={[styles.keyBtn, styles.keyBtnMuted]}
                      accessibilityRole="button"
                      accessibilityLabel="Hapus satu angka"
                    >
                      <AppIcon name="delete" size={22} color={COLORS.inkPrimary} />
                    </TouchableOpacity>
                  );
                }
                return (
                  <TouchableOpacity
                    key={key}
                    activeOpacity={0.72}
                    onPress={() => handleDigit(key)}
                    style={styles.keyBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Angka ${key}`}
                  >
                    <Text style={styles.keyDigit}>{key}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.brandPrimary,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.inkPrimary,
    letterSpacing: -0.3,
  },
  heroWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  heroImage: {
    width: 224,
    height: 164,
    borderRadius: RADIUS.lg,
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 18,
  },
  shopName: {
    ...TYPOGRAPHY.screenTitle,
    fontSize: 22,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  dotBox: {
    width: 40,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1.5,
    borderColor: COLORS.borderHairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotBoxFilled: {
    borderColor: COLORS.brandPrimary,
    backgroundColor: COLORS.surfacePandanSoft,
  },
  dotBoxError: {
    borderColor: COLORS.semanticDanger,
    backgroundColor: COLORS.semanticDangerSoft,
  },
  dotCore: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.brandPrimary,
  },
  feedbackSlot: {
    minHeight: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  errorText: {
    ...TYPOGRAPHY.label,
    color: COLORS.semanticDanger,
    textAlign: 'center',
  },
  hintText: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  keypad: {
    gap: 10,
    maxWidth: 320,
    width: '100%',
    alignSelf: 'center',
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 12,
  },
  keyBtn: {
    flex: 1,
    height: 58,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  keyBtnMuted: {
    backgroundColor: COLORS.surfaceTonal,
    borderColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  keyDigit: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.inkPrimary,
    ...TABULAR_NUMS,
  },
  keyActionText: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
    color: COLORS.inkSecondary,
  },
});
