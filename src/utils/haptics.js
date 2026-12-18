import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const isNativeHapticsAvailable = () => Platform.OS !== 'web';

export const triggerLightHaptic = () => {
  if (!isNativeHapticsAvailable()) return;
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  } catch {
    // Abaikan jika perangkat tidak mendukung getaran
  }
};

export const triggerMediumHaptic = () => {
  if (!isNativeHapticsAvailable()) return;
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  } catch {
    // Abaikan jika perangkat tidak mendukung getaran
  }
};

export const triggerSuccessHaptic = () => {
  if (!isNativeHapticsAvailable()) return;
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } catch {
    // Abaikan jika perangkat tidak mendukung getaran
  }
};

export const triggerErrorHaptic = () => {
  if (!isNativeHapticsAvailable()) return;
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  } catch {
    // Abaikan jika perangkat tidak mendukung getaran
  }
};
