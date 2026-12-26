import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';

/**
 * PeriodBarChart — Grafik batang membulat interaktif serasi keluarga Deep Pandan (#115E48):
 * Batang harian sage lembut (#B8D4C9), batang aktif Deep Pandan (#115E48),
 * hari bernilai Rp 0 tampil rata tipis, serta kartu callout putih bersih.
 */
export const PeriodBarChart = ({
  data = [],
  title = 'Tren Pemasukan',
  subtitle = '7 hari terakhir',
  onPressDetail,
}) => {
  const safeData = useMemo(
    () =>
      data.length > 0
        ? data
        : [
            { day: 'Sen', amount: 240000 },
            { day: 'Sel', amount: 310000 },
            { day: 'Rab', amount: 280000 },
            { day: 'Kam', amount: 350000 },
            { day: 'Jum', amount: 390000 },
            { day: 'Sab', amount: 420000 },
            { day: 'Min', amount: 358000 },
          ],
    [data]
  );

  const peakIndex = useMemo(() => {
    let bestIdx = safeData.length - 1;
    let bestVal = -1;
    safeData.forEach((item, idx) => {
      const val = Number(item.amount) || 0;
      if (val >= bestVal) {
        bestVal = val;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [safeData]);

  const [selectedIndex, setSelectedIndex] = useState(peakIndex);
  useEffect(() => {
    setSelectedIndex(peakIndex);
  }, [peakIndex]);
  const activeIdx = selectedIndex < safeData.length ? selectedIndex : peakIndex;
  const activeItem = safeData[activeIdx] || { day: '-', amount: 0 };

  const maxAmount = Math.max(
    ...safeData.map((d) => Number(d.amount) || 0),
    100000
  );
  const avgAmount = Math.round(
    safeData.reduce((sum, d) => sum + (Number(d.amount) || 0), 0) / safeData.length
  );
  const deltaPct =
    avgAmount > 0
      ? Math.round((((Number(activeItem.amount) || 0) - avgAmount) / avgAmount) * 100)
      : 0;
  const isPositive = deltaPct >= 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.eyebrow}>{subtitle}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>

        {onPressDetail ? (
          <TouchableOpacity
            onPress={onPressDetail}
            activeOpacity={0.75}
            style={styles.detailCircleBtn}
            accessibilityRole="button"
            accessibilityLabel="Buka laporan laba lengkap"
          >
            <AppIcon name="arrow-up-right" size={18} color={COLORS.inkPrimary} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Callout Ringkas ala Sales Management */}
      <View style={styles.calloutRow}>
        <View style={styles.calloutCard}>
          <View style={styles.calloutTop}>
            <Text style={styles.calloutDay}>Pemasukan {activeItem.day}</Text>
            <View
              style={[
                styles.deltaPill,
                {
                  backgroundColor: isPositive
                    ? COLORS.badgeMint
                    : COLORS.badgeCoral,
                },
              ]}
            >
              <Text
                style={[
                  styles.deltaText,
                  { color: COLORS.inkPrimary },
                ]}
              >
                {isPositive ? `+${deltaPct}%` : `${deltaPct}%`}
              </Text>
            </View>
          </View>
          <Text
            style={styles.calloutAmount}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {formatRupiah(activeItem.amount)}
          </Text>
        </View>

        <View style={styles.legendCol}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.chartBar }]} />
            <Text style={styles.legendText}>Harian</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.chartActive }]} />
            <Text style={styles.legendText}>Dipilih</Text>
          </View>
        </View>
      </View>

      {/* Batang Grafik Membulat */}
      <View style={styles.chartStage}>
        {safeData.map((item, idx) => {
          const val = Number(item.amount) || 0;
          const isZero = val <= 0;
          const barHeight = isZero
            ? 4
            : Math.max(14, Math.round(Math.min(1, val / maxAmount) * 116));
          const isSelected = idx === activeIdx;

          return (
            <TouchableOpacity
              key={`${item.day}_${idx}`}
              onPress={() => setSelectedIndex(idx)}
              activeOpacity={0.8}
              style={styles.barCol}
              accessibilityRole="button"
              accessibilityLabel={`${item.day} ${formatRupiah(val)}`}
            >
              <View style={styles.barTrackArea}>
                <View
                  style={[
                    isZero ? styles.barFlatZero : styles.barPill,
                    {
                      height: barHeight,
                      backgroundColor: isZero
                        ? isSelected
                          ? COLORS.accentPandan
                          : COLORS.borderStrong
                        : isSelected
                        ? COLORS.chartActive
                        : COLORS.chartBar,
                    },
                  ]}
                >
                  {isSelected && !isZero ? <View style={styles.activeTopDot} /> : null}
                </View>
              </View>

              <View style={styles.tickRow}>
                <View
                  style={[
                    styles.tickLine,
                    isSelected && styles.tickLineActive,
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.dayLabel,
                  isSelected && styles.dayLabelActive,
                ]}
              >
                {item.day}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const IncomeDonutCard = ({
  posAmount = 0,
  consignmentAmount = 0,
  title = 'Porsi Sumber Pemasukan',
}) => {
  const total = Math.max(1, posAmount + consignmentAmount);
  const posPct = Math.round((posAmount / total) * 100);
  const consPct = Math.max(0, 100 - posPct);

  const size = 112;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const consStroke = (consPct / 100) * circumference;

  return (
    <View style={styles.card}>
      <Text style={[styles.title, { marginBottom: 14 }]}>{title}</Text>
      <View style={styles.donutRow}>
        <View style={styles.donutWrap}>
          <Svg width={size} height={size}>
            <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={COLORS.chartBar}
                strokeWidth={strokeWidth}
                fill="none"
              />
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={COLORS.accentPandan}
                strokeWidth={strokeWidth}
                strokeDasharray={`${consStroke} ${circumference}`}
                strokeLinecap="round"
                fill="none"
              />
            </G>
          </Svg>
          <View style={styles.donutCenter}>
            <Text style={styles.donutPct}>{consPct}%</Text>
            <Text style={styles.donutSub}>Kantin</Text>
          </View>
        </View>

        <View style={styles.donutLegend}>
          <View style={styles.donutLegendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.accentPandan }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.donutLegendLabel}>Setoran Titip Kantin</Text>
              <Text style={styles.donutLegendVal}>
                {formatRupiah(consignmentAmount)} ({consPct}%)
              </Text>
            </View>
          </View>
          <View style={styles.donutLegendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.chartBar }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.donutLegendLabel}>Kasir Lapak Langsung</Text>
              <Text style={styles.donutLegendVal}>
                {formatRupiah(posAmount)} ({posPct}%)
              </Text>
            </View>
          </View>
        </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTextWrap: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: COLORS.inkPrimary,
    marginTop: 2,
  },
  detailCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calloutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  calloutCard: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  calloutTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  calloutDay: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  deltaPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  deltaText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    fontVariant: ['tabular-nums'],
  },
  calloutAmount: {
    fontFamily: FONT.extraBold,
    fontSize: 20,
    lineHeight: 26,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
  legendCol: {
    gap: 8,
    paddingRight: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  chartStage: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 6,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
  },
  barTrackArea: {
    width: '100%',
    height: 124,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barPill: {
    width: '86%',
    minWidth: 26,
    maxWidth: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  barFlatZero: {
    width: '86%',
    minWidth: 26,
    maxWidth: 40,
    borderRadius: 2,
    alignItems: 'center',
  },
  activeTopDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accentPandan,
    borderWidth: 2,
    borderColor: COLORS.bgPure,
    marginTop: -5,
  },
  tickRow: {
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  tickLine: {
    width: 1.5,
    height: 6,
    borderRadius: 1,
    backgroundColor: COLORS.borderStrong,
  },
  tickLineActive: {
    height: 10,
    width: 2,
    backgroundColor: COLORS.accentPandan,
  },
  dayLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  dayLabelActive: {
    fontFamily: FONT.bold,
    color: COLORS.accentPandan,
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  donutWrap: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPct: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  donutSub: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  donutLegend: {
    flex: 1,
    gap: 12,
  },
  donutLegendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  donutLegendLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  donutLegendVal: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
});
