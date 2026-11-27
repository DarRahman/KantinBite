import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AppIcon } from './AppIcon';
import { PrimaryButton, ScalePressable } from './UiPrimitives';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

const CYCLE_STEPS = ['Dapur', 'Antar', 'Rekap', 'Setor'];

/**
 * Indikator progres siklus harian Titip Jual Kantin (Dapur -> Antar -> Rekap -> Setor).
 */
export const ConsignmentCycleBar = ({ activeIndex = 1 }) => (
  <View style={styles.cycleRow}>
    {CYCLE_STEPS.map((step, idx) => {
      const reached = idx <= activeIndex;
      return (
        <View key={step} style={styles.cycleItem}>
          <View style={[styles.cycleBar, reached && styles.cycleBarActive]} />
          <Text style={[styles.cycleLabel, reached && styles.cycleLabelActive]}>
            {step}
          </Text>
        </View>
      );
    })}
  </View>
);

/**
 * Kartu ringkasan setoran Titip Jual Kantin (Titip Pagi / Retur Sore / Terjual / Wajib Setor)
 * beserta pilihan penyelesaian Lunas Tunai atau Catat Piutang.
 */
export const ConsignmentSummaryCard = ({
  mode,
  totals,
  settlementChoice,
  savedBanner,
  onChangeSettlement,
  onPressAction,
}) => {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryStats}>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Titip Pagi</Text>
          <Text style={styles.statVal}>{totals.totalInit} pcs</Text>
        </View>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Retur Sore</Text>
          <Text
            style={[
              styles.statVal,
              totals.totalRet > 0 && { color: COLORS.accentDanger },
            ]}
          >
            {totals.totalRet} pcs
          </Text>
        </View>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Terjual</Text>
          <Text style={[styles.statVal, { color: COLORS.accentEmerald }]}>
            {totals.totalSold} pcs
          </Text>
        </View>
      </View>

      <View style={styles.summaryDivider} />

      <View style={styles.dueRow}>
        <Text style={styles.dueLabel}>
          {mode === 'morning' ? 'Perkiraan Setoran' : 'Wajib Setor Bersih'}
        </Text>
        <Text style={styles.dueVal}>{formatRupiah(totals.totalDue)}</Text>
      </View>

      {mode === 'afternoon' ? (
        <View style={styles.settleToggleRow}>
          <ScalePressable
            scaleTo={0.96}
            onPress={() => onChangeSettlement('paid')}
            style={styles.settleChoiceWrap}
          >
            <View
              style={[
                styles.settleChoice,
                settlementChoice === 'paid' && styles.settleChoicePaid,
              ]}
            >
              <AppIcon
                name="check-circle"
                size={16}
                color={
                  settlementChoice === 'paid'
                    ? COLORS.accentEmerald
                    : COLORS.inkSecondary
                }
              />
              <Text
                style={[
                  styles.settleChoiceText,
                  settlementChoice === 'paid' && { color: COLORS.accentEmerald },
                ]}
              >
                Lunas Tunai
              </Text>
            </View>
          </ScalePressable>

          <ScalePressable
            scaleTo={0.96}
            onPress={() => onChangeSettlement('debt')}
            style={styles.settleChoiceWrap}
          >
            <View
              style={[
                styles.settleChoice,
                settlementChoice === 'debt' && styles.settleChoiceDebt,
              ]}
            >
              <AppIcon
                name="file-text"
                size={16}
                color={
                  settlementChoice === 'debt'
                    ? COLORS.accentDanger
                    : COLORS.inkSecondary
                }
              />
              <Text
                style={[
                  styles.settleChoiceText,
                  settlementChoice === 'debt' && { color: COLORS.accentDanger },
                ]}
              >
                Catat Piutang
              </Text>
            </View>
          </ScalePressable>
        </View>
      ) : null}

      {savedBanner ? (
        <View style={styles.savedBanner}>
          <AppIcon name="check" size={16} color={COLORS.accentEmerald} />
          <Text style={styles.savedBannerText}>{savedBanner}</Text>
        </View>
      ) : null}

      <PrimaryButton
        label={
          mode === 'morning'
            ? 'Simpan Titipan Pagi'
            : settlementChoice === 'paid'
            ? 'Terima Tunai & Buat Nota'
            : 'Catat Piutang & Buat Nota'
        }
        icon={mode === 'morning' ? 'check' : 'arrow-right'}
        onPress={onPressAction}
        style={styles.actionBtn}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    marginTop: 16,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    ...SHADOWS.card,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  statVal: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: 3,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 14,
  },
  dueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  dueLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkSecondary,
  },
  dueVal: {
    fontFamily: FONT.extraBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  settleToggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  settleChoiceWrap: {
    flex: 1,
  },
  settleChoice: {
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCanvas,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  settleChoicePaid: {
    backgroundColor: COLORS.tileSage,
  },
  settleChoiceDebt: {
    backgroundColor: COLORS.tileRose,
  },
  settleChoiceText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  savedBannerText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.accentEmerald,
  },
  actionBtn: {
    minHeight: 54,
  },
  cycleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  cycleItem: {
    flex: 1,
    alignItems: 'center',
  },
  cycleBar: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
    marginBottom: 5,
  },
  cycleBarActive: {
    backgroundColor: COLORS.charcoal,
  },
  cycleLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkMuted,
  },
  cycleLabelActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkPrimary,
  },
});
