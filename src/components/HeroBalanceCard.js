import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING, TABULAR_NUMS, TYPOGRAPHY } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';

/**
 * HeroBalanceCard — Kartu Saldo Utama Deep Pandan Forest (#115E48)
 * Terinspirasi Finora (Ref 5) + GoFood Merchant (Ref 4):
 * 3-second glanceability, angka tabular tajam, nol kotak bersarang tebal.
 */
export const HeroBalanceCard = ({
  walletBalance = 0,
  incomeToday = 0,
  expenseToday = 0,
  hideBalance = false,
  onToggleHide,
  drawerCheck,
  onOpenDrawerCheck,
}) => {
  const drawerStatusLabel = (() => {
    if (!drawerCheck) return 'Belum dicek hari ini';
    if (drawerCheck.diff === 0) return `Cocok • ${drawerCheck.checkedAt || 'Hari ini'}`;
    if (drawerCheck.diff > 0) return `Lebih ${formatRupiah(drawerCheck.diff)}`;
    return `Kurang ${formatRupiah(Math.abs(drawerCheck.diff))}`;
  })();

  return (
    <View style={styles.card}>
      {/* Aksen organik halus di pojok kanan atas, tetap tenang & tidak mengganggu teks */}
      <View style={styles.decorCircleLarge} pointerEvents="none" />
      <View style={styles.decorCircleSmall} pointerEvents="none" />

      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={styles.walletBadge}>
            <AppIcon name="wallet" size={16} color={COLORS.brandPrimaryTint} />
          </View>
          <Text style={styles.balanceCaption}>Uang Kas di Laci</Text>
        </View>

        <TouchableOpacity
          onPress={onToggleHide}
          activeOpacity={0.75}
          style={styles.eyeBtn}
          accessibilityRole="button"
          accessibilityLabel={hideBalance ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
        >
          <AppIcon
            name={hideBalance ? 'eye-off' : 'eye'}
            size={19}
            color={COLORS.brandPrimaryTint}
          />
        </TouchableOpacity>
      </View>

      <Text
        style={styles.balanceAmount}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {hideBalance ? 'Rp ••••••' : formatRupiah(walletBalance)}
      </Text>

      <View style={styles.metricsRow}>
        <View style={styles.metricCol}>
          <View style={styles.metricLabelRow}>
            <AppIcon name="arrow-down-left" size={14} color={COLORS.brandPrimaryMuted} />
            <Text style={styles.metricLabel}>Masuk Hari Ini</Text>
          </View>
          <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>
            {hideBalance ? '••••••' : `+${formatRupiah(incomeToday)}`}
          </Text>
        </View>

        <View style={styles.verticalDivider} />

        <View style={styles.metricCol}>
          <View style={styles.metricLabelRow}>
            <AppIcon name="arrow-up-right" size={14} color="#F5C2C2" />
            <Text style={styles.metricLabel}>Belanja Subuh</Text>
          </View>
          <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>
            {hideBalance ? '••••••' : `-${formatRupiah(expenseToday)}`}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onOpenDrawerCheck}
        activeOpacity={0.82}
        style={styles.drawerStrip}
        accessibilityRole="button"
        accessibilityLabel="Buka cek laci sore"
      >
        <View style={styles.drawerLeft}>
          <AppIcon
            name={drawerCheck?.diff === 0 ? 'check-circle' : 'alert-circle'}
            size={16}
            color={drawerCheck?.diff === 0 ? '#7EE2B8' : '#FCD34D'}
          />
          <Text style={styles.drawerText} numberOfLines={1}>
            Cek Laci Sore: {drawerStatusLabel}
          </Text>
        </View>
        <View style={styles.drawerAction}>
          <Text style={styles.drawerActionText}>Cek</Text>
          <AppIcon name="chevron-right" size={15} color={COLORS.white} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.brandPrimary,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    overflow: 'hidden',
    ...SHADOWS.hero,
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#166F56',
    top: -64,
    right: -42,
    opacity: 0.55,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#0E4F3C',
    bottom: -24,
    left: -18,
    opacity: 0.45,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCaption: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.brandPrimaryTint,
  },
  eyeBtn: {
    width: 44,
    height: 44,
    marginRight: -10,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceAmount: {
    ...TYPOGRAPHY.displayHero,
    color: COLORS.white,
    marginTop: 6,
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
    gap: 14,
  },
  metricCol: {
    flex: 1,
  },
  metricLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  metricLabel: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.brandPrimaryTint,
  },
  metricValue: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.white,
    ...TABULAR_NUMS,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  drawerStrip: {
    marginTop: 16,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.brandPrimaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  drawerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  drawerText: {
    flex: 1,
    ...TYPOGRAPHY.label,
    color: COLORS.white,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
  drawerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  drawerActionText: {
    ...TYPOGRAPHY.label,
    color: COLORS.brandPrimaryTint,
    fontWeight: '700',
  },
});
