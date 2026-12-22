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
 * HeroBalanceCard — Jangkar warna brand Deep Pandan (#115E48) di Beranda ala DANA/BRImo
 * dengan saldo Uang Kas di Laci kontras putih murni dan aksi cepat Catat Kas & Cek Laci Sore.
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
      <View pointerEvents="none" style={styles.decorCircleLarge} />
      <View pointerEvents="none" style={styles.decorCircleSmall} />

      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={styles.walletBadge}>
            <AppIcon name="wallet" size={16} color={COLORS.inkInverse} />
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
              color={COLORS.inkInverse}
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

      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: isMatched
                ? COLORS.badgeMint
                : COLORS.badgeCoral,
            },
          ]}
        />
        <Text style={styles.statusText} numberOfLines={2}>
          {statusText}
        </Text>
      </View>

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
            <AppIcon name="plus" size={15} color={COLORS.accentPandan} />
            <Text
              style={styles.cashPillText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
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
            <Text
              style={styles.checkPillText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              Cek Laci Sore
            </Text>
            <AppIcon name="chevron-right" size={14} color={COLORS.inkInverse} />
          </View>
        </ScalePressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.accentPandan,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    top: -64,
    right: -46,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    bottom: -36,
    left: -24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletBadge: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  eyeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceValue: {
    fontFamily: FONT.extraBold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.9,
    color: COLORS.inkInverse,
    fontVariant: ['tabular-nums'],
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 6,
    marginBottom: 15,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(255, 255, 255, 0.9)',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginBottom: 13,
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
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
  },
  cashPillText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.accentPandan,
  },
  checkPill: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  checkPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
});
