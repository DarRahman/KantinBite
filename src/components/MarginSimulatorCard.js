import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { calculateMarginSuggestion } from '../utils/calculations';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const MARGIN_LEVELS = [30, 40, 50];

/**
 * MarginSimulatorCard — Fitur unggulan v2.0: Kalkulasi HPP real-time & Simulator Margin 30% / 40% / 50%
 * dengan tombol 1 ketuk "Terapkan Harga".
 */
export const MarginSimulatorCard = ({
  unitHpp = 0,
  canteenCut = 0,
  currentPrice = 0,
  selectedMargin = 40,
  onSelectMargin,
  onApplyPrice,
}) => {
  const currentNetProfit = Math.round(currentPrice - unitHpp - canteenCut);
  const currentProfitPositive = currentNetProfit >= 0;
  const sim = calculateMarginSuggestion(unitHpp, canteenCut, selectedMargin);
  const alreadyApplied = currentPrice === sim.suggestedPrice && sim.suggestedPrice > 0;

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Simulasi Modal & Untung</Text>
      <Text style={styles.subheading}>
        Hitung otomatis modal per kue dan saran harga jual
      </Text>

      {/* Ringkasan Modal vs Untung Saat Ini */}
      <View style={styles.liveRow}>
        <View style={[styles.liveTile, { backgroundColor: COLORS.tileSand }]}>
          <Text style={styles.tileLabel}>Modal per Kue (HPP)</Text>
          <Text style={styles.tileVal}>{formatRupiah(unitHpp)}</Text>
        </View>

        <View
          style={[
            styles.liveTile,
            {
              backgroundColor: currentProfitPositive
                ? COLORS.tileSage
                : COLORS.tileRose,
            },
          ]}
        >
          <Text style={styles.tileLabel}>Untung Bersih/pcs</Text>
          <Text
            style={[
              styles.tileVal,
              {
                color: currentProfitPositive
                  ? COLORS.accentEmerald
                  : COLORS.accentDanger,
              },
            ]}
          >
            {currentProfitPositive ? '+' : '-'}
            {formatRupiah(Math.abs(currentNetProfit))}
          </Text>
        </View>
      </View>

      {/* Pilihan Target Margin 30% / 40% / 50% */}
      <Text style={styles.simLabel}>Pilih Target Untung</Text>
      <View style={styles.pillRow}>
        {MARGIN_LEVELS.map((pct) => {
          const active = selectedMargin === pct;
          return (
            <ScalePressable
              key={pct}
              scaleTo={0.95}
              onPress={() => onSelectMargin && onSelectMargin(pct)}
              style={styles.pillWrap}
              accessibilityLabel={`Simulasi margin ${pct} persen`}
            >
              <View style={[styles.pill, active && styles.pillActive]}>
                <Text style={[styles.pillText, active && styles.pillTextActive]}>
                  Margin {pct}%
                </Text>
              </View>
            </ScalePressable>
          );
        })}
      </View>

      {/* Hasil Simulasi + 1 Ketuk Terapkan Harga */}
      <View style={styles.resultBox}>
        <View style={styles.resultInfo}>
          <Text style={styles.resultCaption}>Saran Harga Jual</Text>
          <Text style={styles.resultPrice}>
            {formatRupiah(sim.suggestedPrice)}
          </Text>
          <Text style={styles.resultProfit}>
            Untung bersih +{formatRupiah(sim.netProfit)}/pcs
          </Text>
        </View>

        <ScalePressable
          scaleTo={0.95}
          disabled={sim.suggestedPrice <= 0}
          onPress={() => onApplyPrice && onApplyPrice(sim.suggestedPrice)}
          accessibilityLabel={`Terapkan harga ${formatRupiah(sim.suggestedPrice)}`}
        >
          <View
            style={[
              styles.applyBtn,
              alreadyApplied && styles.applyBtnApplied,
              sim.suggestedPrice <= 0 && { opacity: 0.45 },
            ]}
          >
            <AppIcon
              name={alreadyApplied ? 'check' : 'arrow-right'}
              size={15}
              color={alreadyApplied ? COLORS.accentEmerald : COLORS.inkInverse}
            />
            <Text
              style={[
                styles.applyBtnText,
                alreadyApplied && { color: COLORS.accentEmerald },
              ]}
            >
              {alreadyApplied ? 'Terpasang' : 'Terapkan Harga'}
            </Text>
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
    padding: 16,
    ...SHADOWS.card,
  },
  heading: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  subheading: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  liveRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  liveTile: {
    flex: 1,
    borderRadius: RADIUS.lg,
    padding: 12,
  },
  tileLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  tileVal: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  simLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    marginBottom: 8,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  pillWrap: {
    flex: 1,
  },
  pill: {
    minHeight: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pillActive: {
    backgroundColor: COLORS.charcoal,
  },
  pillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  pillTextActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    padding: 13,
    gap: 10,
  },
  resultInfo: {
    flex: 1,
  },
  resultCaption: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  resultPrice: {
    fontFamily: FONT.extraBold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  resultProfit: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentEmerald,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  applyBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  applyBtnApplied: {
    backgroundColor: COLORS.tileSage,
  },
  applyBtnText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
});
