import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { MenuDuotoneIcon } from './MenuDuotoneIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const MENU_GROUPS = [
  {
    title: 'Jualan & Konsinyasi',
    items: [
      { key: 'Pos', label: 'Kasir\nLapak', icon: 'kasir' },
      { key: 'Consignment', label: 'Titip\nKantin', icon: 'titip' },
      { key: 'PartnerDirectory', label: 'Mitra\nKantin', icon: 'mitra' },
      { key: 'DebtLedger', label: 'Buku\nPiutang', icon: 'piutang' },
    ],
  },
  {
    title: 'Dapur & Modal HPP',
    items: [
      { key: 'Hpp', label: 'Katalog\nResep', icon: 'hpp' },
      { key: 'RecipeEditor', label: 'Racik\nResep', icon: 'racik' },
      { key: 'Stock', label: 'Gudang\nStok', icon: 'stok' },
      { key: 'MarketShopping', label: 'Belanja\nSubuh', icon: 'belanja' },
    ],
  },
  {
    title: 'Keuangan & Toko',
    items: [
      { key: 'FinanceReport', label: 'Laporan\nLaba', icon: 'laporan' },
      { key: 'ACTION_DRAWER', label: 'Cek Laci\nSore', icon: 'laci' },
      { key: 'Settings', label: 'Akun\nToko', icon: 'pengaturan' },
      { key: 'ACTION_LOCK', label: 'Kunci\nLayar', icon: 'kunci' },
    ],
  },
];

/**
 * AllMenuSheet — Lembar bawah "Semua Menu" bersih dengan grab handle swipe-down
 * dan pengelompokan 3 bagian tanpa kotak bertumpuk.
 */
export const AllMenuSheet = ({
  visible,
  onClose,
  onSelectRoute,
  onOpenDrawerCheck,
  onLockScreen,
}) => {
  const insets = useSafeAreaInsets();
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(420)).current;

  useEffect(() => {
    if (visible) {
      backdropOpacity.setValue(0);
      sheetTranslateY.setValue(420);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 210,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: USE_NATIVE_DRIVER,
          damping: 22,
          stiffness: 230,
          mass: 0.9,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, sheetTranslateY]);

  const handleClose = (afterClose) => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 440,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onClose && onClose();
      if (afterClose) afterClose();
    });
  };

  const { dragY, panHandlers } = useSwipeDismiss(visible, () => onClose && onClose());

  const handleItemPress = (key) => {
    triggerLightHaptic();
    handleClose(() => {
      if (key === 'ACTION_DRAWER') {
        onOpenDrawerCheck && onOpenDrawerCheck();
      } else if (key === 'ACTION_LOCK') {
        onLockScreen && onLockScreen();
      } else {
        onSelectRoute && onSelectRoute(key);
      }
    });
  };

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
              paddingBottom: Math.max(insets.bottom, 18) + 12,
              transform: [{ translateY: Animated.add(sheetTranslateY, dragY) }],
            },
          ]}
        >
          <View style={styles.handleTouch} {...panHandlers}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>Semua Menu</Text>
            <TouchableOpacity
              onPress={() => handleClose()}
              activeOpacity={0.75}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Tutup semua menu"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {MENU_GROUPS.map((group, gIdx) => (
              <View
                key={group.title}
                style={[styles.groupSection, gIdx > 0 && styles.groupDivider]}
              >
                <Text style={styles.groupTitle}>{group.title}</Text>
                <View style={styles.groupGrid}>
                  {group.items.map((item) => (
                    <ScalePressable
                      key={item.key}
                      scaleTo={0.92}
                      onPress={() => handleItemPress(item.key)}
                      style={styles.cellWrap}
                      accessibilityLabel={item.label.replace('\n', ' ')}
                    >
                      <View style={styles.cellInner}>
                        <View style={styles.iconStage}>
                          <MenuDuotoneIcon name={item.icon} size={22} containerSize={48} />
                        </View>
                        <Text style={styles.cellLabel} numberOfLines={2}>
                          {item.label}
                        </Text>
                      </View>
                    </ScalePressable>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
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
    paddingTop: 4,
    maxHeight: '85%',
  },
  handleTouch: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginBottom: 8,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: COLORS.inkPrimary,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 8,
  },
  groupSection: {
    paddingVertical: 14,
  },
  groupDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  groupTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginBottom: 14,
  },
  groupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  cellWrap: {
    width: '25%',
  },
  cellInner: {
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  iconStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  cellLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
});
