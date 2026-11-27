import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const formatCompactTime = (checkedAt) => {
  if (!checkedAt) return 'Belum dicek';
  const cleaned = String(checkedAt).replace(/^Hari ini\s*•\s*/i, '').trim();
  return cleaned || 'Belum dicek';
};

/**
 * HeroBalanceCard — Kartu Saldo Uang Kas di Laci putih murni bersih di bagian atas Beranda.
 * Ringkas, jelas, dan bebas teks terpotong di layar HP 360dp.
 */
export const HeroBalanceCard = ({
  balance = 0,
  hideBalance = false,
  onToggleHide,
  drawerCheck,
  onOpenDrawerCheck,
}) => {
  const isMatched = !drawerCheck || drawerCheck.status === 'matched';
  const diffVal = Math.abs(Number(drawerCheck?.diff) || 0);
  const compactTime = formatCompactTime(drawerCheck?.checkedAt);
  const statusText = isMatched
    ? `Laci cocok • ${compactTime}`
    : drawerCheck.diff > 0
    ? `Lebih ${formatRupiah(diffVal)}`
    : `Kurang ${formatRupiah(diffVal)}`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={styles.walletBadge}>
            <AppIcon name="wallet" size={16} color={COLORS.inkPrimary} />
          </View>
          <Text style={styles.labelText}>Uang Kas di Laci</Text>
        </View>

        <ScalePressable
          onPress={onToggleHide}
          scaleTo={0.92}
          accessibilityLabel={hideBalance ? 'Tampilkan saldo kas' : 'Sembunyikan saldo kas'}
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

      <Text style={styles.balanceValue} numberOfLines={1} adjustsFontSizeToFit>
        {hideBalance ? 'Rp •••••••' : formatRupiah(balance)}
      </Text>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <View style={styles.statusWrap}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isMatched
                  ? COLORS.accentEmerald
                  : COLORS.accentAmber,
              },
            ]}
          />
          <Text style={styles.statusText} numberOfLines={1}>
            {statusText}
          </Text>
        </View>

        <ScalePressable
          onPress={onOpenDrawerCheck}
          scaleTo={0.95}
          accessibilityLabel="Cek Laci Sore"
        >
          <View style={styles.checkPill}>
            <Text style={styles.checkPillText}>Cek Laci Sore</Text>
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
    ...SHADOWS.card,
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
    backgroundColor: COLORS.bgSurfaceSubtle,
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
    backgroundColor: COLORS.bgSurfaceSubtle,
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
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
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
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  checkPill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
  },
  checkPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
});
