import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { AppIcon } from './AppIcon';

/**
 * AppHeader — Header Native Ramping (56px + SafeAreaTop)
 * Bersih, tanpa spanduk ilustrasi 220px, target sentuh minimal 48×48dp.
 */
export const AppHeader = ({
  title,
  subtitle,
  onBack,
  leftSlot,
  rightSlot,
  backgroundColor = COLORS.bgCanvas,
  showDivider = false,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.outer,
        { paddingTop: Math.max(insets.top, 12), backgroundColor },
        showDivider && styles.divider,
      ]}
    >
      <View style={styles.row}>
        <View style={styles.leftGroup}>
          {onBack ? (
            <TouchableOpacity
              onPress={onBack}
              activeOpacity={0.7}
              style={styles.backBtn}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <AppIcon name="chevron-left" size={22} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          ) : leftSlot ? (
            <View style={styles.leftSlotWrap}>{leftSlot}</View>
          ) : null}

          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderHairline,
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    marginLeft: -8,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftSlotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.screenTitle,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkSecondary,
    marginTop: 1,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
