import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';

export const AppHeader = ({
  title,
  subtitle,
  onBack,
  rightAction,
  backgroundColor = COLORS.bgCanvas,
}) => {
  const insets = useSafeAreaInsets();
  const hasRightAction = Boolean(rightAction);

  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: Math.max(insets.top, 12) + 4, backgroundColor },
      ]}
    >
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity
            onPress={() => {
              triggerLightHaptic();
              onBack();
            }}
            activeOpacity={0.75}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <AppIcon name="arrow-left" size={20} color={COLORS.inkPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.spacer} />
        )}

        <View
          style={[
            styles.center,
            hasRightAction && onBack && styles.centerLeftAligned,
          ]}
        >
          <Text
            style={[
              styles.title,
              hasRightAction && onBack && styles.titleLeftAligned,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.86}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                hasRightAction && onBack && styles.titleLeftAligned,
              ]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.right}>
          {rightAction || <View style={styles.spacer} />}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.base,
    paddingBottom: 10,
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  spacer: {
    width: 44,
    height: 44,
  },
  center: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLeftAligned: {
    alignItems: 'flex-start',
    paddingLeft: 2,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  titleLeftAligned: {
    textAlign: 'left',
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  right: {
    minWidth: 44,
    flexShrink: 0,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
