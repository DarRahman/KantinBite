import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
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
import {
  triggerErrorHaptic,
  triggerLightHaptic,
  triggerSuccessHaptic,
} from '../utils/haptics';
import { AppIcon } from './AppIcon';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const FeedbackContext = createContext({
  showToast: () => {},
  showConfirm: () => {},
});

const imperativeBridge = {
  showToast: null,
  showConfirm: null,
};

/**
 * Helper imperatif agar komponen/modal dapat menampilkan notifikasi in-app
 * (pengganti Alert.alert bawaan OS) dengan konsisten bernuansa Deep Pandan.
 */
export const showAppToast = (options) => {
  const payload =
    typeof options === 'string' ? { message: options } : options || {};
  if (imperativeBridge.showToast) {
    imperativeBridge.showToast(payload);
  }
};

export const showAppConfirm = (options = {}) => {
  if (imperativeBridge.showConfirm) {
    imperativeBridge.showConfirm(options);
  }
};

export const useAppFeedback = () => useContext(FeedbackContext);

const getToastVisual = (type) => {
  if (type === 'error') {
    return {
      icon: 'alert-circle',
      iconBg: COLORS.accentDangerSoft,
      iconColor: COLORS.accentDanger,
      borderColor: '#F5C2C0',
    };
  }
  if (type === 'warning') {
    return {
      icon: 'alert-circle',
      iconBg: COLORS.accentAmberSoft,
      iconColor: COLORS.accentAmber,
      borderColor: '#F3DB9A',
    };
  }
  if (type === 'success') {
    return {
      icon: 'check-circle',
      iconBg: COLORS.accentPandanSoft,
      iconColor: COLORS.accentPandan,
      borderColor: COLORS.accentPandanBorder,
    };
  }
  return {
    icon: 'check-circle',
    iconBg: COLORS.accentPandanSoft,
    iconColor: COLORS.accentPandan,
    borderColor: COLORS.accentPandanBorder,
  };
};

/**
 * AppToast & AppConfirmDialog Provider di tingkat root (App.js).
 */
export const AppFeedbackProvider = ({ children }) => {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const toastTimerRef = useRef(null);
  const toastY = useRef(new Animated.Value(-80)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;

  const dialogOpacity = useRef(new Animated.Value(0)).current;
  const dialogScale = useRef(new Animated.Value(0.92)).current;

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(toastY, {
        toValue: -40,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      setToast(null);
    });
  }, [toastOpacity, toastY]);

  const showToast = useCallback(
    ({ title = '', message = '', type = 'info', duration = 2800 } = {}) => {
      if (!title && !message) return;
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }

      if (type === 'error' || type === 'warning') {
        triggerErrorHaptic();
      } else if (type === 'success') {
        triggerSuccessHaptic();
      } else {
        triggerLightHaptic();
      }

      setToast({
        id: Date.now(),
        title,
        message,
        type,
      });

      toastY.setValue(-54);
      toastOpacity.setValue(0);
      Animated.parallel([
        Animated.timing(toastOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(toastY, {
          toValue: 0,
          stiffness: 320,
          damping: 26,
          mass: 0.8,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();

      toastTimerRef.current = setTimeout(() => {
        dismissToast();
      }, Math.max(1600, Number(duration) || 2800));
    },
    [dismissToast, toastOpacity, toastY]
  );

  const closeConfirm = useCallback(
    (afterClose) => {
      Animated.parallel([
        Animated.timing(dialogOpacity, {
          toValue: 0,
          duration: 140,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(dialogScale, {
          toValue: 0.94,
          duration: 140,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => {
        setConfirmState(null);
        if (afterClose) afterClose();
      });
    },
    [dialogOpacity, dialogScale]
  );

  const showConfirm = useCallback(
    ({
      title = 'Konfirmasi',
      message = '',
      confirmLabel = 'Lanjutkan',
      cancelLabel = 'Batal',
      destructive = false,
      onConfirm,
      onCancel,
    } = {}) => {
      triggerLightHaptic();
      setConfirmState({
        title,
        message,
        confirmLabel,
        cancelLabel,
        destructive,
        onConfirm,
        onCancel,
      });
      dialogOpacity.setValue(0);
      dialogScale.setValue(0.92);
      Animated.parallel([
        Animated.timing(dialogOpacity, {
          toValue: 1,
          duration: 170,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(dialogScale, {
          toValue: 1,
          stiffness: 330,
          damping: 25,
          mass: 0.78,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    },
    [dialogOpacity, dialogScale]
  );

  useEffect(() => {
    imperativeBridge.showToast = showToast;
    imperativeBridge.showConfirm = showConfirm;
    return () => {
      imperativeBridge.showToast = null;
      imperativeBridge.showConfirm = null;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [showToast, showConfirm]);

  const toastStyle = getToastVisual(toast?.type);

  return (
    <FeedbackContext.Provider value={{ showToast, showConfirm }}>
      <View style={styles.root}>
        {children}

        {/* AppToast In-App Mengambang di Atas */}
        {toast ? (
          <Animated.View
            pointerEvents="box-none"
            style={[
              styles.toastHost,
              {
                top: Math.max(insets.top, 12) + 8,
                opacity: toastOpacity,
                transform: [{ translateY: toastY }],
              },
            ]}
          >
            <Pressable
              onPress={dismissToast}
              accessibilityRole="alert"
              accessibilityLabel={
                toast.title
                  ? `${toast.title}. ${toast.message}`
                  : toast.message
              }
              style={[styles.toastCard, { borderColor: toastStyle.borderColor }]}
            >
              <View
                style={[
                  styles.toastIconWrap,
                  { backgroundColor: toastStyle.iconBg },
                ]}
              >
                <AppIcon
                  name={toastStyle.icon}
                  size={17}
                  color={toastStyle.iconColor}
                />
              </View>
              <View style={styles.toastBody}>
                {toast.title ? (
                  <Text style={styles.toastTitle} numberOfLines={2}>
                    {toast.title}
                  </Text>
                ) : null}
                {toast.message ? (
                  <Text style={styles.toastMsg} numberOfLines={3}>
                    {toast.message}
                  </Text>
                ) : null}
              </View>
              <View style={styles.toastCloseHint}>
                <AppIcon name="x" size={14} color={COLORS.inkMuted} />
              </View>
            </Pressable>
          </Animated.View>
        ) : null}

        {/* AppConfirmDialog In-App Bernuansa Deep Pandan */}
        {confirmState ? (
          <Modal
            visible
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={() =>
              closeConfirm(() => confirmState?.onCancel && confirmState.onCancel())
            }
          >
            <View style={styles.dialogOverlay}>
              <Animated.View
                style={[styles.dialogBackdrop, { opacity: dialogOpacity }]}
              >
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={() =>
                    closeConfirm(
                      () => confirmState?.onCancel && confirmState.onCancel()
                    )
                  }
                />
              </Animated.View>

              <Animated.View
                style={[
                  styles.dialogCard,
                  {
                    opacity: dialogOpacity,
                    transform: [{ scale: dialogScale }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.dialogIconCircle,
                    {
                      backgroundColor: confirmState.destructive
                        ? COLORS.accentDangerSoft
                        : COLORS.accentPandanSoft,
                    },
                  ]}
                >
                  <AppIcon
                    name={confirmState.destructive ? 'trash' : 'alert-circle'}
                    size={22}
                    color={
                      confirmState.destructive
                        ? COLORS.accentDanger
                        : COLORS.accentPandan
                    }
                  />
                </View>

                <Text style={styles.dialogTitle}>{confirmState.title}</Text>
                {confirmState.message ? (
                  <Text style={styles.dialogMessage}>
                    {confirmState.message}
                  </Text>
                ) : null}

                <View style={styles.dialogActions}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      triggerLightHaptic();
                      const cb = confirmState.onCancel;
                      closeConfirm(() => cb && cb());
                    }}
                    style={styles.dialogCancelBtn}
                    accessibilityRole="button"
                    accessibilityLabel={confirmState.cancelLabel}
                  >
                    <Text style={styles.dialogCancelText}>
                      {confirmState.cancelLabel}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => {
                      triggerLightHaptic();
                      const cb = confirmState.onConfirm;
                      closeConfirm(() => cb && cb());
                    }}
                    style={[
                      styles.dialogConfirmBtn,
                      confirmState.destructive && styles.dialogConfirmDanger,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={confirmState.confirmLabel}
                  >
                    <Text style={styles.dialogConfirmText}>
                      {confirmState.confirmLabel}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </View>
          </Modal>
        ) : null}
      </View>
    </FeedbackContext.Provider>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastHost: {
    position: 'absolute',
    left: SPACING.base,
    right: SPACING.base,
    zIndex: 999,
    alignItems: 'center',
  },
  toastCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    ...SHADOWS.floating,
  },
  toastIconWrap: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastBody: {
    flex: 1,
  },
  toastTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  toastMsg: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 1,
  },
  toastCloseHint: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  dialogBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 344,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xxl,
    padding: 22,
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
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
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
  dialogActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    width: '100%',
  },
  dialogCancelBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  dialogCancelText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  dialogConfirmBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  dialogConfirmDanger: {
    backgroundColor: COLORS.accentDanger,
  },
  dialogConfirmText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkInverse,
  },
});
