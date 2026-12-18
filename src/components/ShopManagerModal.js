import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const getInitials = (name = 'KB') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

/**
 * ShopManagerModal — Lembar kelola multi-toko lokal (ganti toko, buat toko baru, atau hapus toko).
 */
export const ShopManagerModal = ({
  visible,
  shops = [],
  activeShopId = '',
  onClose,
  onSwitchShop,
  onCreateShop,
  onDeleteShop,
}) => {
  const insets = useSafeAreaInsets();
  const slideY = useRef(new Animated.Value(300)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { dragY, panHandlers, resetDrag } = useSwipeDismiss(visible, onClose);

  useEffect(() => {
    if (visible) {
      resetDrag();
      slideY.setValue(300);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 190,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 92,
          friction: 13,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    }
  }, [visible, fade, slideY, resetDrag]);

  const confirmDelete = (shop) => {
    triggerLightHaptic();
    if (Platform.OS === 'web') {
      onDeleteShop(shop);
      return;
    }
    Alert.alert(
      'Hapus Toko Ini?',
      `Seluruh catatan kas, resep, dan mitra milik "${shop.businessName}" akan dihapus permanen dari HP ini.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Toko',
          style: 'destructive',
          onPress: () => onDeleteShop(shop),
        },
      ]
    );
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlayWrap}>
        <Animated.View style={[styles.backdrop, { opacity: fade }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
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
          <View {...panHandlers} style={styles.handleZone}>
            <View style={styles.handle} />
          </View>

          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Kelola & Ganti Toko</Text>
              <Text style={styles.subtitle}>
                Setiap toko punya catatan kas, resep, dan mitra terpisah
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup pengelola toko"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {shops.map((shop) => {
              const isActive = shop.id === activeShopId;
              return (
                <View
                  key={shop.id}
                  style={[styles.shopRow, isActive && styles.shopRowActive]}
                >
                  <ScalePressable
                    scaleTo={0.985}
                    style={styles.shopMainPress}
                    onPress={() => {
                      triggerLightHaptic();
                      if (!isActive) onSwitchShop(shop);
                      else onClose();
                    }}
                  >
                    <View style={styles.shopMain}>
                      <View
                        style={[
                          styles.avatar,
                          isActive && styles.avatarActive,
                        ]}
                      >
                        <Text style={styles.avatarText}>
                          {getInitials(shop.businessName)}
                        </Text>
                      </View>
                      <View style={styles.shopMeta}>
                        <View style={styles.nameRow}>
                          <Text style={styles.shopName} numberOfLines={1}>
                            {shop.businessName}
                          </Text>
                          {isActive ? (
                            <View style={styles.activeBadge}>
                              <Text style={styles.activeBadgeText}>Aktif</Text>
                            </View>
                          ) : null}
                          {shop.isDemoMode ? (
                            <View style={styles.demoBadge}>
                              <Text style={styles.demoBadgeText}>Toko Contoh</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.shopOwner} numberOfLines={1}>
                          {shop.ownerName}
                          {shop.pinEnabled ? ', PIN Aktif' : ''}
                        </Text>
                      </View>
                    </View>
                  </ScalePressable>

                  {shops.length > 1 ? (
                    <ScalePressable
                      scaleTo={0.9}
                      onPress={() => confirmDelete(shop)}
                      accessibilityLabel={`Hapus ${shop.businessName}`}
                    >
                      <View style={styles.deleteBtn}>
                        <AppIcon name="trash" size={16} color={COLORS.accentDanger} />
                      </View>
                    </ScalePressable>
                  ) : null}
                </View>
              );
            })}
          </ScrollView>

          <ScalePressable
            scaleTo={0.97}
            onPress={() => {
              triggerLightHaptic();
              onClose();
              onCreateShop();
            }}
          >
            <View style={styles.createBtn}>
              <AppIcon name="plus" size={18} color={COLORS.inkInverse} />
              <Text style={styles.createBtnText}>Buat Toko Baru</Text>
            </View>
          </ScalePressable>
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
    paddingTop: 6,
    maxHeight: '80%',
  },
  handleZone: {
    paddingVertical: 10,
    alignItems: 'center',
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
    gap: 10,
  },
  headerLeft: {
    flex: 1,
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
    paddingBottom: 14,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  shopRowActive: {
    borderColor: COLORS.charcoal,
    backgroundColor: COLORS.bgPure,
  },
  shopMainPress: {
    flex: 1,
  },
  shopMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActive: {
    backgroundColor: COLORS.accentPandan,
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
    flexWrap: 'wrap',
    gap: 6,
  },
  shopName: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    flexShrink: 1,
  },
  activeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.badgeMint,
  },
  activeBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
  },
  demoBadge: {
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.badgeNeutral,
  },
  demoBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
  },
  shopOwner: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtn: {
    minHeight: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createBtnText: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkInverse,
  },
});
