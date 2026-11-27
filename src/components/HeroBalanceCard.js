import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';

/**
 * HeroBalanceCard — Kartu Saldo Uang Kas di Laci putih murni bersih di bagian atas Beranda.
 * Menggantikan hero gelap lama agar serasi dengan kompas Sales Management & Sogee POS.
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
  const statusText = isMatched
    ? `Laci cocok • ${drawerCheck?.checkedAt || 'Belum dicek'}`
    : drawerCheck.diff > 0
    ? `Lebih ${formatRupiah(diffVal)}`
    : `Selisih kurang ${formatRupiah(diffVal)}`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={styles.walletBadge}>
            <AppIcon name="wallet" size={16} color={COLORS.inkPrimary} />
          </View>
          <Text style={styles.labelText}>Uang Kas di Laci</Text>
        </View>

        <TouchableOpacity
          onPress={onToggleHide}
          activeOpacity={0.75}
          style={styles.eyeBtn}
          accessibilityRole="button"
          accessibilityLabel={hideBalance ? 'Tampilkan saldo kas' : 'Sembunyikan saldo kas'}
        >
          <AppIcon
            name={hideBalance ? 'eye-off' : 'eye'}
            size={18}
            color={COLORS.inkSecondary}
          />
        </TouchableOpacity>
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

        <TouchableOpacity
          onPress={onOpenDrawerCheck}
          activeOpacity={0.8}
          style={styles.checkPill}
          accessibilityRole="button"
          accessibilityLabel="Cek Laci Sore"
        >
          <Text style={styles.checkPillText}>Cek Laci Sore</Text>
          <AppIcon name="chevron-right" size={15} color={COLORS.inkPrimary} />
        </TouchableOpacity>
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
    marginBottom: 8,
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
    gap: 10,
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
    lineHeight: 17,
    color: COLORS.inkSecondary,
  },
  checkPill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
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
