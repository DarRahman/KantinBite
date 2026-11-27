import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING, TABULAR_NUMS, TYPOGRAPHY } from '../theme/tokens';
import { AppIcon } from './AppIcon';

export const SurfaceCard = ({ children, style, tonal = false, noPadding = false }) => (
  <View
    style={[
      styles.card,
      tonal && styles.cardTonal,
      noPadding && styles.cardNoPadding,
      style,
    ]}
  >
    {children}
  </View>
);

export const PrimaryButton = ({
  label,
  onPress,
  variant = 'primary', // 'primary' | 'charcoal' | 'outline' | 'danger' | 'ghost'
  icon,
  disabled = false,
  style,
  textStyle,
}) => {
  const variantStyles = {
    primary: { bg: COLORS.brandPrimary, text: COLORS.white, border: COLORS.brandPrimary },
    charcoal: { bg: COLORS.inkPrimary, text: COLORS.white, border: COLORS.inkPrimary },
    outline: { bg: COLORS.surfaceCard, text: COLORS.inkPrimary, border: COLORS.borderHairline },
    danger: { bg: COLORS.semanticDanger, text: COLORS.white, border: COLORS.semanticDanger },
    ghost: { bg: COLORS.surfacePandanSoft, text: COLORS.brandPrimary, border: 'transparent' },
  };
  const v = variantStyles[variant] || variantStyles.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: disabled ? COLORS.surfaceTonal : v.bg,
          borderColor: disabled ? COLORS.borderHairline : v.border,
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {icon ? (
        <AppIcon
          name={icon}
          size={18}
          color={disabled ? COLORS.inkMuted : v.text}
        />
      ) : null}
      <Text
        style={[
          styles.buttonText,
          { color: disabled ? COLORS.inkMuted : v.text },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export const StatusBadge = ({
  label,
  tone = 'success', // 'success' | 'danger' | 'warning' | 'neutral' | 'softSuccess' | 'softDanger' | 'softWarning'
  style,
}) => {
  const map = {
    success: { bg: COLORS.semanticSuccess, text: COLORS.white },
    danger: { bg: COLORS.semanticDanger, text: COLORS.white },
    warning: { bg: COLORS.semanticWarning, text: COLORS.white },
    neutral: { bg: COLORS.surfaceTonal, text: COLORS.inkSecondary },
    softSuccess: { bg: COLORS.surfacePandanSoft, text: COLORS.brandPrimary },
    softDanger: { bg: COLORS.semanticDangerSoft, text: COLORS.semanticDangerInk },
    softWarning: { bg: COLORS.semanticWarningSoft, text: COLORS.semanticWarningInk },
  };
  const palette = map[tone] || map.neutral;

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.badgeText, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const SegmentedTabs = ({ options = [], value, onChange, style }) => (
  <View style={[styles.segTrack, style]}>
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <TouchableOpacity
          key={opt.value}
          activeOpacity={0.8}
          onPress={() => onChange(opt.value)}
          style={[styles.segItem, active && styles.segItemActive]}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
        >
          <Text style={[styles.segLabel, active && styles.segLabelActive]} numberOfLines={1}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

export const StepperControl = ({
  value = 0,
  onDecrement,
  onIncrement,
  min = 0,
  max = 9999,
  stepLabel,
  compact = false,
}) => {
  const canDec = value > min;
  const canInc = value < max;
  const btnSize = compact ? 34 : 40;

  return (
    <View style={styles.stepperRow}>
      <TouchableOpacity
        activeOpacity={0.75}
        disabled={!canDec}
        onPress={onDecrement}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[
          styles.stepBtn,
          { width: btnSize, height: btnSize },
          styles.stepBtnMinus,
          !canDec && styles.stepBtnDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Kurangi"
      >
        {stepLabel ? (
          <Text style={[styles.stepBtnText, { color: canDec ? COLORS.inkPrimary : COLORS.inkMuted }]}>
            -{stepLabel}
          </Text>
        ) : (
          <AppIcon name="minus" size={16} color={canDec ? COLORS.inkPrimary : COLORS.inkMuted} />
        )}
      </TouchableOpacity>

      <Text style={[styles.stepValue, compact && styles.stepValueCompact]}>{value}</Text>

      <TouchableOpacity
        activeOpacity={0.8}
        disabled={!canInc}
        onPress={onIncrement}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[
          styles.stepBtn,
          { width: btnSize, height: btnSize },
          styles.stepBtnPlus,
          !canInc && styles.stepBtnDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Tambah"
      >
        {stepLabel ? (
          <Text style={[styles.stepBtnText, { color: canInc ? COLORS.white : COLORS.inkMuted }]}>
            +{stepLabel}
          </Text>
        ) : (
          <AppIcon name="plus" size={16} color={canInc ? COLORS.white : COLORS.inkMuted} />
        )}
      </TouchableOpacity>
    </View>
  );
};

export const EmptyStateView = ({
  imageSource,
  title,
  description,
  actionLabel,
  onAction,
  style,
}) => (
  <View style={[styles.emptyWrap, style]}>
    {imageSource ? (
      <Image source={imageSource} style={styles.emptyImage} resizeMode="contain" />
    ) : null}
    <Text style={styles.emptyTitle}>{title}</Text>
    {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
    {actionLabel && onAction ? (
      <PrimaryButton
        label={actionLabel}
        onPress={onAction}
        variant="primary"
        style={styles.emptyAction}
      />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    padding: SPACING.lg,
    ...SHADOWS.subtle,
  },
  cardTonal: {
    backgroundColor: COLORS.surfaceTonal,
    borderColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  cardNoPadding: {
    padding: 0,
  },
  button: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    ...TYPOGRAPHY.cardTitle,
    fontWeight: '700',
  },
  badge: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  badgeText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
    ...TABULAR_NUMS,
  },
  segTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceTonal,
    borderRadius: RADIUS.md,
    padding: 4,
    gap: 4,
  },
  segItem: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  segItemActive: {
    backgroundColor: COLORS.surfaceCard,
    ...SHADOWS.subtle,
  },
  segLabel: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.inkSecondary,
    fontWeight: '600',
  },
  segLabelActive: {
    color: COLORS.brandPrimary,
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnMinus: {
    backgroundColor: COLORS.surfaceTonal,
  },
  stepBtnPlus: {
    backgroundColor: COLORS.brandPrimary,
  },
  stepBtnDisabled: {
    backgroundColor: COLORS.surfaceTonal,
  },
  stepBtnText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
    ...TABULAR_NUMS,
  },
  stepValue: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.inkPrimary,
    ...TABULAR_NUMS,
  },
  stepValueCompact: {
    minWidth: 22,
    fontSize: 15,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  emptyImage: {
    width: 196,
    height: 148,
    borderRadius: RADIUS.lg,
    marginBottom: 14,
  },
  emptyTitle: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.inkPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  emptyDesc: {
    ...TYPOGRAPHY.body,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyAction: {
    marginTop: 16,
    paddingHorizontal: 22,
  },
});
