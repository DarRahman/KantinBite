import React, { useRef, useEffect } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  View,
  Animated,
} from 'react-native';

const OUTER_LAYOUT_KEYS = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'width',
  'minWidth',
  'maxWidth',
  'height',
  'minHeight',
  'maxHeight',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'alignSelf',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'zIndex',
]);

/**
 * AnimatedPressable — Pembungkus Sentuhan Membal (Spring Scale Micro-interaction)
 * Memisahkan outer layout styles (flex, width, margin, alignSelf) ke <Pressable>
 * sehingga kartu 50-50 dan grid 4 kolom tetap proporsional di HP Android.
 */
export function AnimatedPressable({
  children,
  onPress,
  style,
  scaleTo = 0.96,
  disabled = false,
  accessibilityLabel,
  accessibilityRole = 'button',
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: scaleTo,
      useNativeDriver: true,
      speed: 28,
      bounciness: 6,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 8,
    }).start();
  };

  const flatStyle = StyleSheet.flatten(style) || {};
  const outerStyle = {};
  const innerStyle = {};

  Object.keys(flatStyle).forEach((key) => {
    if (OUTER_LAYOUT_KEYS.has(key)) {
      outerStyle[key] = flatStyle[key];
    } else {
      innerStyle[key] = flatStyle[key];
    }
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      style={outerStyle}
    >
      <Animated.View
        style={[
          innerStyle,
          outerStyle.width ? { width: '100%' } : null,
          outerStyle.flex ? { width: '100%' } : null,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/**
 * AnimatedProgressBar — Bar Kapasitas & Target Beranimasi Halus
 */
export function AnimatedProgressBar({
  percent = 50,
  color = '#059669',
  trackColor = '#FEF3C7',
  height = 8,
}) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
    Animated.timing(widthAnim, {
      toValue: clamped,
      duration: 550,
      useNativeDriver: false,
    }).start();
  }, [percent, widthAnim]);

  const widthInterpolated = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.progressTrack, { backgroundColor: trackColor, height, borderRadius: height / 2 }]}>
      <Animated.View
        style={{
          width: widthInterpolated,
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
}

export function TactileButton({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  style,
  disabled = false,
  icon,
}) {
  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: '#EA580C', border: '#C2410C', text: '#FFFFFF', shadow: '#9A3412' };
      case 'secondary':
        return { bg: '#FFFDF9', border: '#FED7AA', text: '#431407', shadow: '#FDBA74' };
      case 'accent':
        return { bg: '#FEF3C7', border: '#FDE68A', text: '#92400E', shadow: '#F59E0B' };
      case 'success':
        return { bg: '#059669', border: '#047857', text: '#FFFFFF', shadow: '#065F46' };
      case 'danger':
        return { bg: '#DC2626', border: '#B91C1C', text: '#FFFFFF', shadow: '#991B1B' };
      default:
        return { bg: '#EA580C', border: '#C2410C', text: '#FFFFFF', shadow: '#9A3412' };
    }
  };

  const colors = getColors();

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.96}
      style={[
        styles.btn,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderBottomColor: colors.shadow,
          borderBottomWidth: 4,
          opacity: disabled ? 0.65 : 1,
        },
        size === 'lg' && styles.btnLg,
        size === 'sm' && styles.btnSm,
        style,
      ]}
    >
      <View style={styles.contentRow}>
        {icon && <View style={styles.iconBox}>{icon}</View>}
        {typeof children === 'string' ? (
          <Text
            style={[
              styles.btnText,
              { color: colors.text },
              size === 'lg' && styles.btnTextLg,
              size === 'sm' && styles.btnTextSm,
            ]}
          >
            {children}
          </Text>
        ) : (
          children
        )}
      </View>
    </AnimatedPressable>
  );
}

export function BentoCard({
  children,
  style,
  bg = '#FFFDF9',
  accentBorder,
  onPress,
}) {
  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        scaleTo={0.98}
        style={[
          styles.bento,
          {
            backgroundColor: bg,
            borderColor: accentBorder || '#FED7AA',
            borderBottomColor: accentBorder || '#FDBA74',
          },
          style,
        ]}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View
      style={[
        styles.bento,
        {
          backgroundColor: bg,
          borderColor: accentBorder || '#FED7AA',
          borderBottomColor: accentBorder || '#FDBA74',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function TactilePill({ label, icon, active, onPress, count }) {
  return (
    <AnimatedPressable
      onPress={onPress}
      scaleTo={0.95}
      style={[styles.pill, active ? styles.pillActive : styles.pillInactive]}
    >
      {icon && <View style={styles.pillIcon}>{icon}</View>}
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
      {count !== undefined && (
        <View style={[styles.pillBadge, active ? styles.pillBadgeActive : styles.pillBadgeInactive]}>
          <Text style={[styles.pillBadgeText, active && styles.pillBadgeTextActive]}>{count}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    width: '100%',
    overflow: 'hidden',
  },
  btn: {
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  btnLg: {
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 18,
    minHeight: 54,
  },
  btnSm: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 3,
    minHeight: 38,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    marginRight: 8,
  },
  btnText: {
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  btnTextLg: {
    fontSize: 16,
  },
  btnTextSm: {
    fontSize: 12.5,
  },
  bento: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    padding: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1.5,
    marginRight: 8,
  },
  pillActive: {
    backgroundColor: '#EA580C',
    borderColor: '#C2410C',
    borderBottomWidth: 3.5,
    borderBottomColor: '#9A3412',
  },
  pillInactive: {
    backgroundColor: '#FFFDF9',
    borderColor: '#FED7AA',
    borderBottomWidth: 3,
    borderBottomColor: '#FDBA74',
  },
  pillIcon: {
    marginRight: 6,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#78350F',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  pillBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pillBadgeActive: {
    backgroundColor: '#9A3412',
  },
  pillBadgeInactive: {
    backgroundColor: '#FEF3C7',
  },
  pillBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#78350F',
  },
  pillBadgeTextActive: {
    color: '#FFFFFF',
  },
});
