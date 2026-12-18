import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, Platform } from 'react-native';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * useSwipeDismiss — Hook PanResponder aman (Android, iOS & Web) untuk menarik
 * modal lembar bawah (bottom sheet) ke bawah guna menutupnya.
 */
export const useSwipeDismiss = (visibleOrOnClose, maybeOnClose, threshold = 78) => {
  const isSingleArg = typeof visibleOrOnClose === 'function';
  const visible = isSingleArg ? true : Boolean(visibleOrOnClose);
  const onClose = isSingleArg ? visibleOrOnClose : maybeOnClose;

  const dragY = useRef(new Animated.Value(0)).current;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const resetDrag = useCallback(() => {
    dragY.setValue(0);
  }, [dragY]);

  useEffect(() => {
    if (visible) {
      dragY.setValue(0);
    }
  }, [visible, dragY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            dragY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy >= threshold || gesture.vy >= 0.65) {
            Animated.timing(dragY, {
              toValue: 320,
              duration: 180,
              useNativeDriver: USE_NATIVE_DRIVER,
            }).start(() => {
              dragY.setValue(0);
              onCloseRef.current?.();
            });
          } else {
            Animated.spring(dragY, {
              toValue: 0,
              tension: 110,
              friction: 14,
              useNativeDriver: USE_NATIVE_DRIVER,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragY, {
            toValue: 0,
            tension: 110,
            friction: 14,
            useNativeDriver: USE_NATIVE_DRIVER,
          }).start();
        },
      }),
    [dragY, threshold]
  );

  return {
    dragY,
    panHandlers: panResponder.panHandlers,
    resetDrag,
  };
};
