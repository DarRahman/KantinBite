import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const formatCompactTime = (checkedAt) => {
  if (!checkedAt) return '';
  return String(checkedAt)
    .replace(/^Hari ini\s*•\s*/i, '')
    .replace(':', '.')
    .trim();
};

/**
 * HeroBalanceCard — Kartu prioritas Uang Kas di Laci dengan sentuhan Deep Pandan (#115E48)
 * yang terukur (60-30-10) dan tombol aksi cepat Catat Kas & Cek Laci Sore.
 */
export const HeroBalanceCard = ({
  balance = 0,
  hideBalance = false,
  onToggleHide,
  drawerCheck,
  onOpenDrawerCheck,
  onOpenCashEntry,
}) => {
  const isMatched = !drawerCheck || drawerCheck.status === 'matched';
  const diffVal = Math.abs(Number(drawerCheck?.diff) || 0);
  const compactTime = formatCompactTime(drawerCheck?.checkedAt);
  const statusText = isMatched
    ? compactTime
      ? `Laci cocok (${compactTime})`
      : 'Laci belum dicek hari ini'
    : drawerCheck.diff > 0
    ? `Laci lebih ${formatRupiah(diffVal)}`
    : `Laci kurang ${formatRupiah(diffVal)}`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={styles.walletBadge}>
            <AppIcon name="wallet" size={16} color={COLORS.accentPandan} />
          </View>
          <Text style={styles.labelText}>Uang Kas di Laci</Text>
        </View>

        <ScalePressable
          onPress={() => {
            triggerLightHaptic();
            onToggleHide && onToggleHide();
          }}
          scaleTo={0.92}
          accessibilityLabel={
            hideBalance ? 'Tampilkan saldo kas' : 'Sembunyikan saldo kas'
          }
        >
          <View style={styles.eyeBtn}>
            <AppIcon
              name={hideBalance ? 'eye-off' : 'eye'}
              size={18}
              color={COLORS.inkSecondary}
            />
          </View>
        </ScalePressable>
      </View>

      <Text
        style={styles.balanceValue}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.68}
      >
        {hideBalance ? 'Rp •••••••' : formatRupiah(balance)}
      </Text>

      <Text
        style={[
          styles.statusText,
          !isMatched && { color: COLORS.accentAmber },
        ]}
        numberOfLines={1}
      >
        {statusText}
      </Text>

      <View style={styles.divider} />

      <View style={styles.actionRow}>
        <ScalePressable
          onPress={() => {
            triggerLightHaptic();
            onOpenCashEntry && onOpenCashEntry();
          }}
          scaleTo={0.96}
          style={styles.actionFlex}
          accessibilityLabel="Catat kas manual"
        >
          <View style={styles.cashPill}>
            <AppIcon name="plus" size={14} color={COLORS.inkInverse} />
            <Text style={styles.cashPillText} numberOfLines={1}>
              Catat Kas
            </Text>
          </View>
        </ScalePressable>

        <ScalePressable
          onPress={() => {
            triggerLightHaptic();
            onOpenDrawerCheck && onOpenDrawerCheck();
          }}
          scaleTo={0.96}
          style={styles.actionFlex}
          accessibilityLabel="Cek Laci Sore"
        >
          <View style={styles.checkPill}>
            <Text style={styles.checkPillText} numberOfLines={1}>
              Cek Laci Sore
            </Text>
            <AppIcon name="chevron-right" size={14} color={COLORS.inkPrimary} />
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
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletBadge: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandanSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  eyeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceValue: {
    fontFamily: FONT.extraBold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.9,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  statusText: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionFlex: {
    flex: 1,
  },
  cashPill: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
  },
  cashPillText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  checkPill: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  checkPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
});
