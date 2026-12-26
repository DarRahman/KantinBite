import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable } from './UiPrimitives';

/**
 * ConsignmentAddSnackModal — Lembar pilih kue untuk menambah item baru ke titipan multi-kue kantin.
 */
export const ConsignmentAddSnackModal = ({
  visible,
  products = [],
  existingProductIds = [],
  onClose,
  onPickProduct,
}) => {
  const insets = useSafeAreaInsets();
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(420)).current;

  useEffect(() => {
    if (visible) {
      const useNativeDriver = Platform.OS !== 'web';
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(420);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver,
          damping: 22,
          stiffness: 230,
          mass: 0.9,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    const useNativeDriver = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 440,
        duration: 170,
        useNativeDriver,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const existingSet = new Set(existingProductIds);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => handleClose()}
    >
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => handleClose()} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 20) + 12,
              transform: [{ translateY: sheetTranslateY }],
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Tambah Kue Titipan</Text>
              <Text style={styles.subtitle}>Pilih dari katalog resep dapur Anda</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleClose()}
              style={styles.closeBtn}
              accessibilityLabel="Tutup daftar kue"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {products.map((prod, idx) => {
              const alreadyAdded = existingSet.has(prod.id);
              const unitNet = Math.max(
                100,
                (Number(prod.price) || 1000) - (Number(prod.canteenCut) || 0)
              );
              return (
                <ScalePressable
                  key={prod.id}
                  disabled={alreadyAdded}
                  scaleTo={0.98}
                  onPress={() => handleClose(() => onPickProduct && onPickProduct(prod))}
                >
                  <View
                    style={[
                      styles.row,
                      idx < products.length - 1 && styles.rowDivider,
                      alreadyAdded && styles.rowDisabled,
                    ]}
                  >
                    <SnackThumbnail
                      icon={prod.icon || prod.type}
                      customImageUri={prod.customImageUri}
                      size={48}
                      borderRadius={13}
                    />
                    <View style={styles.rowBody}>
                      <Text style={styles.rowTitle}>{prod.name}</Text>
                      <Text style={styles.rowSub}>
                        Setor bersih {formatRupiah(unitNet)}/pcs
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.pickPill,
                        alreadyAdded && styles.pickPillAdded,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickPillText,
                          alreadyAdded && styles.pickPillTextAdded,
                        ]}
                      >
                        {alreadyAdded ? 'Sudah Ada' : '+ Tambah'}
                      </Text>
                    </View>
                  </View>
                </ScalePressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 18, 18, 0.44)',
  },
  sheet: {
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
    maxHeight: '78%',
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontFamily: FONT.bold,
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
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  rowDisabled: {
    opacity: 0.55,
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  rowSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  pickPill: {
    minHeight: 34,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickPillAdded: {
    backgroundColor: COLORS.bgCanvas,
  },
  pickPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  pickPillTextAdded: {
    color: COLORS.inkMuted,
  },
});
