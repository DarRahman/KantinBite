import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * DebtItemCard — Kartu tagihan piutang mitra kantin dengan nominal merah tegas (#DC2626),
 * tombol Ingatkan WA, dan tombol Tandai Lunas.
 */
export const DebtItemCard = ({ debt, onRemindWa, onSettle }) => {
  const cleanDueDate = String(debt.dueDate || 'Sesi Sore').replace(/\s*•\s*/g, ' ');

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconCircle}>
          <AppIcon name="store" size={18} color={COLORS.inkPrimary} />
        </View>

        <View style={styles.infoWrap}>
          <Text style={styles.name}>{debt.canteenName}</Text>
          <Text style={styles.pic} numberOfLines={1}>
            Pengurus: {debt.pic}
          </Text>
        </View>

        <View style={styles.amountCol}>
          <Text style={styles.amount}>
            {formatRupiah(debt.amount)}
          </Text>
          <Text style={styles.dueText} numberOfLines={1}>
            {cleanDueDate}
          </Text>
        </View>
      </View>

      <View style={styles.detailStrip}>
        <Text style={styles.detailLabel}>Rincian titipan</Text>
        <Text style={styles.detailVal}>{debt.items || 'Setoran kue titipan'}</Text>
      </View>

      <View style={styles.actionsRow}>
        <ScalePressable
          scaleTo={0.96}
          onPress={() => onRemindWa && onRemindWa(debt)}
          style={styles.actionWrap}
          accessibilityLabel={`Ingatkan lewat WhatsApp ke ${debt.pic}`}
        >
          <View style={styles.waBtn}>
            <AppIcon name="message-circle" size={16} color={COLORS.inkPrimary} />
            <Text style={styles.waBtnText}>Ingatkan WA</Text>
          </View>
        </ScalePressable>

        <ScalePressable
          scaleTo={0.96}
          onPress={() => onSettle && onSettle(debt)}
          style={styles.actionWrap}
          accessibilityLabel={`Tandai lunas piutang ${debt.canteenName}`}
        >
          <View style={styles.settleBtn}>
            <AppIcon name="check" size={16} color={COLORS.inkInverse} />
            <Text style={styles.settleBtnText}>Tandai Lunas</Text>
          </View>
        </ScalePressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 15,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoWrap: {
    flex: 1,
    paddingRight: 4,
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  pic: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  amountCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  amount: {
    fontFamily: FONT.extraBold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.accentDanger,
    fontVariant: ['tabular-nums'],
  },
  dueText: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  detailStrip: {
    marginTop: 12,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  detailLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkMuted,
  },
  detailVal: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionWrap: {
    flex: 1,
  },
  waBtn: {
    minHeight: 46,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  waBtnText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkPrimary,
  },
  settleBtn: {
    minHeight: 46,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  settleBtnText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
});
