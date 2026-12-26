import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const feedbackBus = {
  toastListeners: new Set(),
  confirmListeners: new Set(),
};

/**
 * Tampilkan notifikasi toast/banner in-app bermerek Deep Pandan (#115E48).
 * tone: 'info' | 'success' | 'warning' | 'danger'
 */
export const showToast = (input) => {
  const payload =
    typeof input === 'string'
      ? { title: input, message: '', tone: 'info', duration: 3200 }
      : {
          title: input?.title || '',
          message: input?.message || '',
          tone: input?.tone || 'info',
          duration: input?.duration || 3200,
        };
  const next = { ...payload, id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}` };
  feedbackBus.toastListeners.forEach((fn) => fn(next));
};

/**
 * Tampilkan dialog konfirmasi in-app bersih tanpa Alert.alert bawaan OS.
 * Mendukung callback onConfirm/onCancel sekaligus mengembalikan Promise<boolean>.
 */
export const showConfirm = (options = {}) =>
  new Promise((resolve) => {
    const config = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: options.title || 'Konfirmasi Tindakan',
      message: options.message || '',
      confirmLabel: options.confirmLabel || 'Lanjutkan',
      cancelLabel: options.cancelLabel || 'Batal',
      destructive: Boolean(options.destructive),
      icon: options.icon || (options.destructive ? 'trash' : 'alert-circle'),
      onConfirm: options.onConfirm || null,
      onCancel: options.onCancel || null,
      resolve,
    };
    feedbackBus.confirmListeners.forEach((fn) => fn(config));
  });

const TONE_MAP = {
  success: {
    icon: 'check-circle',
    iconBg: 'rgba(17, 94, 72, 0.12)',
    iconColor: COLORS.accentPandan,
    accentBar: COLORS.accentPandan,
  },
  info: {
    icon: 'alert-circle',
    iconBg: 'rgba(17, 94, 72, 0.12)',
    iconColor: COLORS.accentPandan,
    accentBar: COLORS.accentPandan,
  },
  warning: {
    icon: 'alert-circle',
    iconBg: '#FEF3C7',
    iconColor: COLORS.accentAmber,
    accentBar: COLORS.accentAmber,
  },
  danger: {
    icon: 'alert-circle',
    iconBg: COLORS.accentDangerSoft,
    iconColor: COLORS.accentDanger,
    accentBar: COLORS.accentDanger,
  },
};

/**
 * AppToast — Banner toast mengambang halus di bagian atas layar (non-blocking).
 */
export const AppToast = ({ toast, onDismiss }) => {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-110)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const dismissNow = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -110,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onDismiss && onDismiss();
    });
  }, [opacity, translateY, onDismiss]);

  useEffect(() => {
    if (!toast) return undefined;
    if (timerRef.current) clearTimeout(timerRef.current);

    translateY.setValue(-110);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        tension: 96,
        friction: 13,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 170,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();

    timerRef.current = setTimeout(dismissNow, toast.duration || 3200);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [toast, dismissNow, opacity, translateY]);

  if (!toast) return null;

  const palette = TONE_MAP[toast.tone] || TONE_MAP.info;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.toastAnchor, { top: Math.max(insets.top, 12) + 8 }]}
    >
      <Animated.View
        style={[
          styles.toastCard,
          {
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={[styles.toastIconBadge, { backgroundColor: palette.iconBg }]}>
          <AppIcon name={palette.icon} size={18} color={palette.iconColor} />
        </View>
        <View style={styles.toastTextWrap}>
          {toast.title ? <Text style={styles.toastTitle}>{toast.title}</Text> : null}
          {toast.message ? <Text style={styles.toastMessage}>{toast.message}</Text> : null}
        </View>
        <TouchableOpacity
          onPress={dismissNow}
          activeOpacity={0.7}
          style={styles.toastCloseBtn}
          accessibilityRole="button"
          accessibilityLabel="Tutup notifikasi"
        >
          <AppIcon name="x" size={16} color={COLORS.inkSecondary} />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

/**
 * AppConfirmDialog — Dialog konfirmasi in-app bersih beridentitas Deep Pandan (#115E48).
 */
export const AppConfirmDialog = ({ config, onClose }) => {
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.92)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!config) return;
    setBusy(false);
    backdropOpacity.setValue(0);
    cardScale.setValue(0.92);
    cardOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 170,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        tension: 110,
        friction: 11,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [config, backdropOpacity, cardOpacity, cardScale]);

  const animateOut = (afterClose) => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 130,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(cardOpacity, {
        toValue: 0,
        duration: 120,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  if (!config) return null;

  const handleCancel = () => {
    if (busy) return;
    triggerLightHaptic();
    const { onCancel, resolve } = config;
    animateOut(() => {
      if (onCancel) onCancel();
      if (resolve) resolve(false);
    });
  };

  const handleConfirm = async () => {
    if (busy) return;
    triggerLightHaptic();
    setBusy(true);
    const { onConfirm, resolve } = config;
    animateOut(async () => {
      try {
        if (onConfirm) {
          await onConfirm();
        }
      } finally {
        if (resolve) resolve(true);
      }
    });
  };

  const isDestructive = Boolean(config.destructive);

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleCancel}
    >
      <View style={styles.dialogRoot}>
        <Animated.View style={[styles.dialogBackdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleCancel} />
        </Animated.View>

        <Animated.View
          style={[
            styles.dialogCard,
            {
              opacity: cardOpacity,
              transform: [{ scale: cardScale }],
            },
          ]}
        >
          <View
            style={[
              styles.dialogIconCircle,
              {
                backgroundColor: isDestructive
                  ? COLORS.accentDangerSoft
                  : 'rgba(17, 94, 72, 0.12)',
              },
            ]}
          >
            <AppIcon
              name={config.icon || (isDestructive ? 'trash' : 'alert-circle')}
              size={22}
              color={isDestructive ? COLORS.accentDanger : COLORS.accentPandan}
            />
          </View>

          <Text style={styles.dialogTitle}>{config.title}</Text>
          {config.message ? (
            <Text style={styles.dialogMessage}>{config.message}</Text>
          ) : null}

          <View style={styles.dialogActionRow}>
            <ScalePressable
              scaleTo={0.96}
              onPress={handleCancel}
              disabled={busy}
              style={styles.dialogBtnFlex}
              accessibilityLabel={config.cancelLabel}
            >
              <View style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>{config.cancelLabel}</Text>
              </View>
            </ScalePressable>

            <ScalePressable
              scaleTo={0.96}
              onPress={handleConfirm}
              disabled={busy}
              style={styles.dialogBtnFlex}
              accessibilityLabel={config.confirmLabel}
            >
              <View
                style={[
                  styles.confirmBtn,
                  isDestructive && styles.confirmBtnDestructive,
                ]}
              >
                <Text style={styles.confirmBtnText}>{config.confirmLabel}</Text>
              </View>
            </ScalePressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

/**
 * AppFeedbackHost — Pasang sekali di root App.js untuk menampung AppToast & AppConfirmDialog.
 */
export const AppFeedbackHost = () => {
  const [toast, setToast] = useState(null);
  const [confirmConfig, setConfirmConfig] = useState(null);

  useEffect(() => {
    const onToast = (nextToast) => setToast(nextToast);
    const onConfirm = (nextConfig) => setConfirmConfig(nextConfig);
    feedbackBus.toastListeners.add(onToast);
    feedbackBus.confirmListeners.add(onConfirm);
    return () => {
      feedbackBus.toastListeners.delete(onToast);
      feedbackBus.confirmListeners.delete(onConfirm);
    };
  }, []);

  return (
    <>
      <AppToast toast={toast} onDismiss={() => setToast(null)} />
      <AppConfirmDialog
        config={confirmConfig}
        onClose={() => setConfirmConfig(null)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  toastAnchor: {
    position: 'absolute',
    left: SPACING.base,
    right: SPACING.base,
    zIndex: 9999,
    alignItems: 'center',
  },
  toastCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingVertical: 12,
    paddingRight: 10,
    paddingLeft: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    ...SHADOWS.floating,
  },
  toastIconBadge: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastTextWrap: {
    flex: 1,
    gap: 2,
  },
  toastTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  toastMessage: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
  },
  toastCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  dialogBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 18, 18, 0.44)',
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xxl,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 20,
    alignItems: 'center',
    ...SHADOWS.floating,
  },
  dialogIconCircle: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  dialogTitle: {
    fontFamily: FONT.bold,
    fontSize: 17,
    lineHeight: 23,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  dialogMessage: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
  dialogActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    marginTop: 20,
  },
  dialogBtnFlex: {
    flex: 1,
  },
  cancelBtn: {
    minHeight: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  cancelBtnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  confirmBtn: {
    minHeight: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  confirmBtnDestructive: {
    backgroundColor: COLORS.accentDanger,
  },
  confirmBtnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.inkInverse,
    textAlign: 'center',
  },
});
