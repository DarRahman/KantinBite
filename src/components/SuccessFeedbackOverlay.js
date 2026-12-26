import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';

/**
 * SuccessFeedbackOverlay — Animasi centang sukses singkat (SVG spring pop)
 * saat pembayaran Kasir selesai atau Piutang ditandai Lunas.
 */
export const SuccessFeedbackOverlay = ({
  visible,
  title = 'Berhasil Disimpan',
  subtitle = '',
  duration = 820,
  onDone,
}) => {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.65)).current;
  const checkPop = useRef(new Animated.Value(0.35)).current;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!visible) return;
    fade.setValue(0);
    scale.setValue(0.72);
    checkPop.setValue(0.35);

    const useNativeDriver = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 160,
        useNativeDriver,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 115,
        friction: 10,
        useNativeDriver,
      }),
      Animated.sequence([
        Animated.delay(70),
        Animated.spring(checkPop, {
          toValue: 1,
          tension: 140,
          friction: 7,
          useNativeDriver,
        }),
      ]),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(fade, {
        toValue: 0,
        duration: 170,
        useNativeDriver,
      }).start(() => {
        onDoneRef.current?.();
      });
    }, duration);

    return () => clearTimeout(timer);
  }, [visible, duration, fade, scale, checkPop]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity: fade }]}>
        <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
          <Animated.View
            style={[styles.iconRing, { transform: [{ scale: checkPop }] }]}
          >
            <Svg width={58} height={58} viewBox="0 0 58 58">
              <Circle cx={29} cy={29} r={28} fill={COLORS.accentPandan} />
              <Path
                d="M18.5 29.8L25.6 36.8L39.8 22.2"
                fill="none"
                stroke={COLORS.inkInverse}
                strokeWidth={3.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  card: {
    width: '100%',
    maxWidth: 260,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xxl,
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    ...SHADOWS.floating,
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});
