import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { calculateMarginSuggestion } from '../utils/calculations';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const MARGIN_LEVELS = [30, 40, 50];

/**
 * MarginSimulatorCard — Kalkulasi HPP real-time & Simulator Margin (30% / 40% / 50% + input bebas %)
 * dengan 1 ketuk "Terapkan Harga" dan seluruh label ringkas 1 baris sejajar.
 */
export const MarginSimulatorCard = ({
  unitHpp = 0,
  canteenCut = 0,
  currentPrice = 0,
  selectedMargin = 40,
  onSelectMargin,
  onApplyPrice,
}) => {
  const [customDraft, setCustomDraft] = useState(
    MARGIN_LEVELS.includes(selectedMargin) ? '' : String(selectedMargin)
  );

  useEffect(() => {
    if (MARGIN_LEVELS.includes(selectedMargin)) {
      setCustomDraft('');
    }
  }, [selectedMargin]);

  const isCustomActive =
    !MARGIN_LEVELS.includes(selectedMargin) && selectedMargin > 0;

  const handleCustomChange = (raw) => {
    const cleaned = raw.replace(/[^0-9]/g, '').slice(0, 3);
    setCustomDraft(cleaned);
    const num = parseInt(cleaned, 10);
    if (!isNaN(num) && num > 0 && onSelectMargin) {
      onSelectMargin(num);
    }
  };

  const currentNetProfit = Math.round(currentPrice - unitHpp - canteenCut);
  const currentProfitPositive = currentNetProfit >= 0;
  const sim = calculateMarginSuggestion(unitHpp, canteenCut, selectedMargin);
  const alreadyApplied =
    currentPrice === sim.suggestedPrice && sim.suggestedPrice > 0;

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Simulasi Modal & Untung</Text>
      <Text style={styles.subheading}>
        Hitung modal & saran harga jual
      </Text>

      {/* Ringkasan Modal vs Untung — Label 1 Baris Sejajar Sempurna */}
      <View style={styles.liveRow}>
        <View style={[styles.liveTile, { backgroundColor: COLORS.tileSand }]}>
          <Text style={styles.tileLabel}>
            Modal / pcs
          </Text>
          <Text style={styles.tileVal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76}>
            {formatRupiah(unitHpp)}
          </Text>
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
          <Text style={styles.tileLabel}>
            Untung / pcs
          </Text>
          <Text
            style={[
              styles.tileVal,
              {
                color: currentProfitPositive
                  ? COLORS.accentEmerald
                  : COLORS.accentDanger,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.76}
          >
            {currentProfitPositive ? '+' : '-'}
            {formatRupiah(Math.abs(currentNetProfit))}
          </Text>
        </View>
      </View>

      {/* Pilihan Target Margin: 30% / 40% / 50% + Input Bebas % */}
      <Text style={styles.simLabel}>Target Untung (%)</Text>
      <View style={styles.pillRow}>
        {MARGIN_LEVELS.map((pct) => {
          const active = selectedMargin === pct && customDraft === '';
          return (
            <ScalePressable
              key={pct}
              scaleTo={0.95}
              onPress={() => {
                setCustomDraft('');
                onSelectMargin && onSelectMargin(pct);
              }}
              style={styles.pillWrap}
              accessibilityLabel={`Target untung ${pct} persen`}
            >
              <View style={[styles.pill, active && styles.pillActive]}>
                <Text style={[styles.pillText, active && styles.pillTextActive]}>
                  {pct}%
                </Text>
              </View>
            </ScalePressable>
          );
        })}

        <View
          style={[
            styles.customInputPill,
            isCustomActive && styles.customInputPillActive,
          ]}
        >
          <TextInput
            value={customDraft}
            onChangeText={handleCustomChange}
            keyboardType="number-pad"
            returnKeyType="done"
            placeholder="Lain"
            placeholderTextColor={
              isCustomActive ? '#D1D5DB' : COLORS.inkMuted
            }
            maxLength={3}
            accessibilityLabel="Ketik persen margin bebas"
            style={[
              styles.customInput,
              isCustomActive && styles.customInputActive,
            ]}
          />
          <Text
            style={[
              styles.percentSign,
              isCustomActive && styles.percentSignActive,
            ]}
          >
            %
          </Text>
        </View>
      </View>

      {/* Hasil Simulasi + 1 Ketuk Terapkan Harga */}
      <View style={styles.resultBox}>
        <View style={styles.resultInfo}>
          <Text style={styles.resultCaption}>
            Saran Harga ({selectedMargin}%)
          </Text>
          <Text style={styles.resultPrice} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76}>
            {formatRupiah(sim.suggestedPrice)}
          </Text>
          <Text style={styles.resultProfit} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78}>
            +{formatRupiah(sim.netProfit)}/pcs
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
    paddingHorizontal: 6,
  },
  pillActive: {
    backgroundColor: COLORS.accentPandan,
  },
  pillText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  pillTextActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  customInputPill: {
    flex: 1.25,
    minHeight: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  customInputPillActive: {
    backgroundColor: COLORS.accentPandan,
  },
  customInput: {
    minWidth: 34,
    textAlign: 'center',
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkPrimary,
    paddingVertical: 4,
    fontVariant: ['tabular-nums'],
  },
  customInputActive: {
    color: COLORS.inkInverse,
  },
  percentSign: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  percentSignActive: {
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
    lineHeight: 16,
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
    backgroundColor: COLORS.accentPandan,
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
