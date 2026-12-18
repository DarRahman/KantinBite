import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const getInitials = (name = 'KB') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

/**
 * SavedShopsModal — Lembar pilih akun toko tersimpan dari WelcomeScreen.
 */
export const SavedShopsModal = ({ visible, shops = [], onClose, onSelectShop }) => {
  const insets = useSafeAreaInsets();
  const slideY = useRef(new Animated.Value(280)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { dragY, panHandlers } = useSwipeDismiss(visible, onClose);

  useEffect(() => {
    if (visible) {
      slideY.setValue(280);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 190,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible, fade, slideY]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlayWrap}>
        <Animated.View style={[styles.backdrop, { opacity: fade }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onClose}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 12,
              transform: [{ translateY: Animated.add(slideY, dragY) }],
            },
          ]}
        >
          <View style={styles.handleTouch} {...panHandlers}>
            <View style={styles.handle} />
          </View>

          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>Masuk ke Toko Tersimpan</Text>
              <Text style={styles.subtitle}>
                Pilih buku kas toko yang ingin dibuka
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup daftar toko"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {shops.map((shop) => (
              <ScalePressable
                key={shop.id}
                scaleTo={0.98}
                onPress={() => onSelectShop(shop)}
              >
                <View style={styles.shopRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {getInitials(shop.businessName)}
                    </Text>
                  </View>

                  <View style={styles.shopMeta}>
                    <View style={styles.nameRow}>
                      <Text style={styles.shopName} numberOfLines={1}>
                        {shop.businessName}
                      </Text>
                      {shop.isDemoMode ? (
                        <View style={styles.demoChip}>
                          <Text style={styles.demoChipText}>Toko Contoh</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.shopOwner} numberOfLines={1}>
                      {shop.ownerName}
                    </Text>
                  </View>

                  <View style={styles.rightCluster}>
                    {shop.pinEnabled ? (
                      <AppIcon name="lock" size={15} color={COLORS.inkMuted} />
                    ) : null}
                    <AppIcon
                      name="chevron-right"
                      size={18}
                      color={COLORS.inkSecondary}
                    />
                  </View>
                </View>
              </ScalePressable>
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  sheet: {
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
    maxHeight: '72%',
  },
  handleTouch: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    gap: 10,
    paddingBottom: 6,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    padding: 13,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.inkInverse,
  },
  shopMeta: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shopName: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    flexShrink: 1,
  },
  demoChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
  },
  demoChipText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  shopOwner: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
