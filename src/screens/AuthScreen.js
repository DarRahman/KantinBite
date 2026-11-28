import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { getProfile } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['clear', '0', 'delete'],
];

const getInitials = (name = 'Dapur Bunda') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

/**
 * AuthScreen — Layar kunci PIN 6 digit modern putih murni tanpa 12 kotak keypad ber-border kaku.
 */
export const AuthScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState({
    businessName: 'KantinBite',
    ownerName: 'Pemilik',
    pin: '123456',
    isDemoMode: false,
  });
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setPinInput('');
      setErrorMsg('');
      getProfile().then((p) => {
        if (active && p) setProfile(p);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  };

  const handlePressKey = (key) => {
    if (key === 'clear') {
      setPinInput('');
      setErrorMsg('');
      return;
    }
    if (key === 'delete') {
      setPinInput((prev) => prev.slice(0, -1));
      setErrorMsg('');
      return;
    }
    if (pinInput.length >= 6) return;

    const next = pinInput + key;
    setPinInput(next);
    setErrorMsg('');

    if (next.length === 6) {
      const expectedPin = String(profile.pin || '123456');
      if (next === expectedPin) {
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Dashboard' }],
          });
        }, 120);
      } else {
        triggerShake();
        setErrorMsg('PIN belum cocok, silakan coba lagi');
        setTimeout(() => {
          setPinInput('');
        }, 360);
      }
    }
  };

  const canGoBack = navigation && navigation.canGoBack && navigation.canGoBack();

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 16) + 8,
          paddingBottom: Math.max(insets.bottom, 20) + 12,
        },
      ]}
    >
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />

      {/* Top Bar Minimalis */}
      <View style={styles.topBar}>
        {canGoBack ? (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke layar sambutan"
          >
            <AppIcon name="arrow-left" size={20} color={COLORS.inkPrimary} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => navigation.navigate('Welcome')}
            activeOpacity={0.75}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Ke layar sambutan"
          >
            <AppIcon name="arrow-left" size={20} color={COLORS.inkPrimary} />
          </TouchableOpacity>
        )}

        <View style={styles.lockPill}>
          <AppIcon name="lock" size={14} color={COLORS.inkSecondary} />
          <Text style={styles.lockPillText}>Kunci Kas</Text>
        </View>

        <View style={styles.spacer} />
      </View>

      {/* Identitas Dapur & Indikator Titik PIN */}
      <View style={styles.centerHeader}>
        <View style={styles.monogramCircle}>
          <Text style={styles.monogramText}>
            {getInitials(profile.businessName)}
          </Text>
        </View>

        <Text style={styles.businessName} numberOfLines={1}>
          {profile.businessName}
        </Text>
        <Text style={styles.helperText}>
          Masukkan 6 digit PIN untuk membuka laci kas
        </Text>

        <Animated.View
          style={[
            styles.dotsRow,
            { transform: [{ translateX: shakeAnim }] },
          ]}
        >
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const filled = idx < pinInput.length;
            const isError = Boolean(errorMsg);
            return (
              <View
                key={idx}
                style={[
                  styles.pinDot,
                  filled && styles.pinDotFilled,
                  isError && styles.pinDotError,
                ]}
              />
            );
          })}
        </Animated.View>

        <View style={styles.feedbackSlot}>
          {errorMsg ? (
            <Text style={styles.errorText}>{errorMsg}</Text>
          ) : profile.isDemoMode ? (
            <Text style={styles.hintText}>PIN Demo: 123456</Text>
          ) : (
            <Text style={styles.hintText}>Keamanan PIN toko aktif</Text>
          )}
        </View>
      </View>

      {/* Keypad Angka Modern Tanpa Kotak Border Kaku */}
      <View style={styles.keypadWrap}>
        {KEYPAD_ROWS.map((row, rIdx) => (
          <View key={rIdx} style={styles.keypadRow}>
            {row.map((key) => {
              if (key === 'clear') {
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => handlePressKey(key)}
                    disabled={pinInput.length === 0}
                    activeOpacity={0.6}
                    style={styles.keyCell}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus semua PIN"
                  >
                    <Text
                      style={[
                        styles.clearText,
                        pinInput.length === 0 && styles.clearTextDisabled,
                      ]}
                    >
                      Ulang
                    </Text>
                  </TouchableOpacity>
                );
              }
              if (key === 'delete') {
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => handlePressKey(key)}
                    activeOpacity={0.6}
                    style={styles.keyCell}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus satu angka"
                  >
                    <AppIcon name="delete" size={24} color={COLORS.inkPrimary} />
                  </TouchableOpacity>
                );
              }
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => handlePressKey(key)}
                  activeOpacity={0.55}
                  style={styles.keyCell}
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
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
  },
  lockPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  spacer: {
    width: 44,
    height: 44,
  },
  centerHeader: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  monogramCircle: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  monogramText: {
    fontFamily: FONT.extraBold,
    fontSize: 20,
    lineHeight: 24,
    color: COLORS.inkInverse,
    letterSpacing: -0.4,
  },
  businessName: {
    fontFamily: FONT.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  helperText: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 28,
  },
  pinDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.bgSurfaceMuted,
  },
  pinDotFilled: {
    backgroundColor: COLORS.charcoal,
    transform: [{ scale: 1.1 }],
  },
  pinDotError: {
    backgroundColor: COLORS.accentDanger,
  },
  feedbackSlot: {
    minHeight: 24,
    justifyContent: 'center',
    marginTop: 14,
  },
  hintText: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
  },
  errorText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.accentDanger,
  },
  keypadWrap: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
    gap: 8,
    marginBottom: 8,
  },
  keypadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  keyCell: {
    width: 82,
    height: 66,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyDigit: {
    fontFamily: FONT.semiBold,
    fontSize: 28,
    lineHeight: 34,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  clearText: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  clearTextDisabled: {
    opacity: 0.3,
  },
});
