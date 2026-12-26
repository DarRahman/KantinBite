import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Animated,
  Image,
  Platform,
  StyleSheet,
} from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * ScalePressable — Umpan balik sentuh taktil 60fps (skala pegas, redup halus,
 * dan riak sentuh lembut di Android) untuk tombol, kartu, dan item menu.
 */
export const ScalePressable = ({
  children,
  onPress,
  disabled = false,
  scaleTo = 0.965,
  pressedOpacity = 0.86,
  hitSlop,
  style,
  accessibilityRole = 'button',
  accessibilityLabel,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const animatePress = (pressed) => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: pressed ? scaleTo : 1,
        useNativeDriver: USE_NATIVE_DRIVER,
        speed: 44,
        bounciness: 5,
      }),
      Animated.timing(opacityAnim, {
        toValue: pressed ? pressedOpacity : 1,
        duration: pressed ? 75 : 135,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      android_ripple={
        !disabled
          ? { color: 'rgba(18, 18, 18, 0.06)', borderless: false }
          : undefined
      }
      onPressIn={() => !disabled && animatePress(true)}
      onPressOut={() => animatePress(false)}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      style={style}
    >
      <Animated.View
        style={{ opacity: opacityAnim, transform: [{ scale: scaleAnim }] }}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
};

export const Card = ({ children, style, padded = true, flat = false }) => (
  <View
    style={[
      styles.card,
      !flat && SHADOWS.card,
      padded && styles.cardPadded,
      style,
    ]}
  >
    {children}
  </View>
);

export const SectionHeader = ({ title, subtitle, actionLabel, onAction, style }) => (
  <View style={[styles.sectionRow, style]}>
    <View style={styles.sectionTextWrap}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
    </View>
    {actionLabel && onAction ? (
      <ScalePressable
        onPress={onAction}
        scaleTo={0.95}
        accessibilityLabel={actionLabel}
      >
        <View style={styles.sectionActionBtn}>
          <Text style={styles.sectionActionText}>{actionLabel}</Text>
          <AppIcon name="chevron-right" size={16} color={COLORS.accentPandan} />
        </View>
      </ScalePressable>
    ) : null}
  </View>
);

export const PrimaryButton = ({
  label,
  onPress,
  icon,
  iconPosition = 'right',
  variant = 'pandan',
  disabled = false,
  style,
}) => {
  const isOutline = variant === 'outline';
  const isSoft = variant === 'soft';
  const isPandan = variant === 'pandan';
  const isDanger = variant === 'danger';
  const isWhatsapp = variant === 'whatsapp';

  const bgColor = isOutline
    ? COLORS.bgPure
    : isSoft
    ? COLORS.bgSurfaceSubtle
    : isPandan
    ? COLORS.accentPandan
    : isWhatsapp
    ? COLORS.whatsappButton
    : isDanger
    ? COLORS.accentDanger
    : COLORS.charcoal;

  const textColor = isOutline || isSoft ? COLORS.inkPrimary : COLORS.inkInverse;

  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.97}
      accessibilityLabel={label}
    >
      <View
        style={[
          styles.button,
          { backgroundColor: bgColor },
          isOutline && styles.buttonOutline,
          disabled && styles.buttonDisabled,
          style,
        ]}
      >
        {icon && iconPosition === 'left' ? (
          <AppIcon name={icon} size={18} color={textColor} />
        ) : null}
        <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
        {icon && iconPosition === 'right' ? (
          <AppIcon name={icon} size={18} color={textColor} />
        ) : null}
      </View>
    </ScalePressable>
  );
};

export const StatusBadge = ({ label, tone = 'neutral', style }) => {
  const palette = {
    success: { bg: COLORS.badgeMint, text: COLORS.inkPrimary },
    pandan: { bg: COLORS.badgeMint, text: COLORS.inkPrimary },
    danger: { bg: COLORS.badgeCoral, text: COLORS.inkPrimary },
    amber: { bg: COLORS.badgeCoral, text: COLORS.inkPrimary },
    dark: { bg: COLORS.charcoal, text: COLORS.inkInverse },
    neutral: { bg: COLORS.badgeNeutral, text: COLORS.inkPrimary },
  }[tone] || { bg: COLORS.badgeNeutral, text: COLORS.inkPrimary };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
};

export const SegmentedTabs = ({ options, value, onChange, style }) => (
  <View style={[styles.segWrap, style]}>
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <TouchableOpacity
          key={opt.value}
          onPress={() => {
            if (!active) triggerLightHaptic();
            onChange(opt.value);
          }}
          activeOpacity={0.8}
          style={[styles.segBtn, active && styles.segBtnActive]}
        >
          <Text style={[styles.segText, active && styles.segTextActive]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

export const StepperControl = ({ value, onDecrement, onIncrement, stepLabel, min = 0 }) => (
  <View style={styles.stepperWrap}>
    <TouchableOpacity
      onPress={() => {
        triggerLightHaptic();
        onDecrement?.();
      }}
      disabled={value <= min}
      activeOpacity={0.75}
      style={[styles.stepBtn, value <= min && styles.stepBtnDisabled]}
      accessibilityLabel="Kurangi"
    >
      <AppIcon
        name="minus"
        size={16}
        color={value <= min ? COLORS.inkMuted : COLORS.inkPrimary}
      />
    </TouchableOpacity>
    <View style={styles.stepValWrap}>
      <Text style={styles.stepVal}>{value}</Text>
      {stepLabel ? <Text style={styles.stepUnit}>{stepLabel}</Text> : null}
    </View>
    <TouchableOpacity
      onPress={() => {
        triggerLightHaptic();
        onIncrement?.();
      }}
      activeOpacity={0.75}
      style={[styles.stepBtn, styles.stepBtnPlus]}
      accessibilityLabel="Tambah"
    >
      <AppIcon name="plus" size={16} color={COLORS.inkInverse} />
    </TouchableOpacity>
  </View>
);

export const EmptyStateView = ({
  imageSource,
  title,
  description,
  actionLabel,
  onAction,
  surface = 'pure',
  style,
}) => (
  <View
    style={[
      styles.emptyWrap,
      surface === 'pure' && styles.emptyPureCard,
      style,
    ]}
  >
    {imageSource ? (
      <Image
        source={imageSource}
        style={styles.emptyImage}
        resizeMode="contain"
        accessibilityLabel={title}
      />
    ) : null}
    <Text style={styles.emptyTitle}>{title}</Text>
    {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
    {actionLabel && onAction ? (
      <PrimaryButton
        label={actionLabel}
        onPress={onAction}
        icon="arrow-right"
        style={styles.emptyBtn}
      />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
  },
  cardPadded: {
    padding: SPACING.base,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTextWrap: {
    flex: 1,
    paddingRight: 8,
  },
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: COLORS.inkPrimary,
  },
  sectionSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  sectionActionBtn: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    gap: 2,
  },
  sectionActionText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentPandan,
  },
  button: {
    minHeight: 54,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonOutline: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  segWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 4,
    ...SHADOWS.subtle,
  },
  segBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  segBtnActive: {
    backgroundColor: COLORS.accentPandan,
  },
  segText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  segTextActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPlus: {
    backgroundColor: COLORS.accentPandan,
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepValWrap: {
    minWidth: 34,
    alignItems: 'center',
  },
  stepVal: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  stepUnit: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 24,
  },
  emptyPureCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    ...SHADOWS.card,
  },
  emptyImage: {
    width: 220,
    height: 165,
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: FONT.bold,
    fontSize: 17,
    lineHeight: 23,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 280,
  },
  emptyBtn: {
    marginTop: 18,
    minWidth: 200,
  },
});
