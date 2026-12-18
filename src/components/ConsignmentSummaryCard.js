import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AppIcon } from './AppIcon';
import { PrimaryButton, ScalePressable } from './UiPrimitives';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

/**
 * Kartu ringkasan setoran Titip Jual Kantin.
 * - Mode Antar Pagi: hanya menampilkan Total Titip Pagi & Perkiraan Nilai Titipan (tanpa retur lama).
 * - Mode Rekap Sore: menampilkan Titip Pagi, Retur Sore, Terjual, Wajib Setor Bersih & Lunas/Piutang.
 */
export const ConsignmentSummaryCard = ({
  mode,
  totals,
  settlementChoice,
  savedBanner,
  onChangeSettlement,
  onPressAction,
}) => {
  const isMorning = mode === 'morning';

  return (
    <View style={styles.summaryCard}>
      {isMorning ? (
        <View style={styles.morningTopRow}>
          <Text style={styles.morningLabel}>Total Titip Pagi</Text>
          <Text style={styles.morningQty}>{totals.totalInit} pcs</Text>
        </View>
      ) : (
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
      )}

      <View style={styles.summaryDivider} />

      <View style={styles.dueRow}>
        <Text style={styles.dueLabel}>
          {isMorning ? 'Perkiraan Nilai Titipan' : 'Wajib Setor Bersih'}
        </Text>
        <Text style={styles.dueVal}>
          {formatRupiah(isMorning ? totals.totalMorningValue : totals.totalDue)}
        </Text>
      </View>

      {!isMorning ? (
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
          isMorning
            ? 'Simpan Titipan Pagi'
            : settlementChoice === 'paid'
            ? 'Terima Tunai & Buat Nota'
            : 'Catat Piutang & Buat Nota'
        }
        icon={isMorning ? 'check' : 'arrow-right'}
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
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  morningTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  morningLabel: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  morningQty: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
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
});
