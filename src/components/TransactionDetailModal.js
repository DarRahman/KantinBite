import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatDateIndo, formatRupiah, normalizeTime24 } from '../utils/formatters';
import { showConfirm, showToast } from './AppFeedback';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { useSwipeDismiss } from './useSwipeDismiss';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * TransactionDetailModal — Rincian catatan kas & aksi Hapus Transaksi (koreksi saldo otomatis).
 */
export const TransactionDetailModal = ({
  visible,
  activity,
  onClose,
  onDelete,
  onOpenReceipt,
}) => {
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

  if (!activity) return null;

  const isIncome = activity.type !== 'expense';
  const dateObj = activity.dateISO ? new Date(activity.dateISO) : null;
  const normalizedTime = normalizeTime24(activity.time, activity.dateISO) || '09:00';
  const formattedDate =
    dateObj && !isNaN(dateObj.getTime())
      ? `${formatDateIndo(dateObj)} (${normalizedTime})`
      : normalizedTime;

  const isQris = isIncome && activity.paymentMethod === 'qris';

  const confirmDelete = () => {
    showConfirm({
      title: 'Hapus Transaksi Ini?',
      message: isQris
        ? `Catatan QRIS "${activity.title}" sebesar ${formatRupiah(
            activity.amount
          )} akan dihapus dari laporan pemasukan.`
        : `Catatan "${activity.title}" sebesar ${formatRupiah(
            activity.amount
          )} akan dihapus dan saldo Uang Kas di Laci ikut disesuaikan.`,
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
      destructive: true,
      icon: 'trash',
      onConfirm: async () => {
        if (onDelete) {
          await onDelete(activity.id);
        }
        onClose();
        showToast({
          title: 'Transaksi dihapus',
          message: `Catatan "${activity.title}" sudah dihapus.`,
          tone: 'info',
        });
      },
    });
  };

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
              paddingBottom: Math.max(insets.bottom, 16) + 14,
              transform: [{ translateY: Animated.add(slideY, dragY) }],
            },
          ]}
        >
          <View style={styles.handleTouch} {...panHandlers}>
            <View style={styles.handle} />
          </View>

          <View style={styles.headerRow}>
            <View
              style={[
                styles.typeBadge,
                {
                  backgroundColor: isIncome ? COLORS.tileSage : COLORS.tileRose,
                },
              ]}
            >
              <AppIcon
                name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
                size={15}
                color={isIncome ? COLORS.accentEmerald : COLORS.accentDanger}
              />
              <Text
                style={[
                  styles.typeBadgeText,
                  {
                    color: isIncome ? COLORS.accentEmerald : COLORS.accentDanger,
                  },
                ]}
              >
                {isIncome ? 'Uang Masuk' : 'Uang Keluar'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup rincian transaksi"
            >
              <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.amountBig,
              { color: isIncome ? COLORS.accentEmerald : COLORS.accentDanger },
            ]}
          >
            {isIncome ? '+' : '-'}
            {formatRupiah(activity.amount)}
          </Text>

          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Judul</Text>
              <Text style={styles.detailValue}>{activity.title}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Catatan</Text>
              <Text style={styles.detailValue}>
                {activity.subtitle || '-'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Kategori</Text>
              <Text style={styles.detailValue}>
                {activity.tag || (isIncome ? 'Pemasukan' : 'Pengeluaran')}
              </Text>
            </View>
            {isIncome ? (
              <>
                <View style={styles.divider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Pembayaran</Text>
                  <Text style={styles.detailValue}>
                    {isQris ? 'QRIS (Non-Tunai)' : 'Tunai'}
                  </Text>
                </View>
              </>
            ) : null}
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Waktu</Text>
              <Text style={styles.detailValue}>{formattedDate}</Text>
            </View>
          </View>

          <View style={styles.actionsWrap}>
            {activity.receiptData && onOpenReceipt ? (
              <ScalePressable
                scaleTo={0.97}
                onPress={() => onOpenReceipt(activity.receiptData)}
                accessibilityLabel="Lihat dan kirim ulang nota"
              >
                <View style={styles.receiptBtn}>
                  <AppIcon name="file-text" size={17} color={COLORS.inkInverse} />
                  <Text style={styles.receiptBtnText}>Lihat & Kirim Ulang Nota</Text>
                </View>
              </ScalePressable>
            ) : null}

            <ScalePressable
              scaleTo={0.97}
              onPress={confirmDelete}
              accessibilityLabel="Hapus transaksi ini"
            >
              <View style={styles.deleteBtn}>
                <AppIcon name="trash" size={17} color={COLORS.accentDanger} />
                <Text style={styles.deleteBtnText}>Hapus Transaksi</Text>
              </View>
            </ScalePressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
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
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
    maxHeight: '85%',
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
    marginBottom: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  typeBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountBig: {
    fontFamily: FONT.extraBold,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.7,
    fontVariant: ['tabular-nums'],
    marginBottom: 16,
  },
  detailCard: {
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 18,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 11,
    gap: 12,
  },
  detailLabel: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  actionsWrap: {
    gap: 10,
  },
  receiptBtn: {
    minHeight: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  receiptBtnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkInverse,
  },
  deleteBtn: {
    minHeight: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteBtnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.accentDanger,
  },
});
