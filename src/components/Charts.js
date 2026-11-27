import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, RADIUS, SPACING, TABULAR_NUMS, TYPOGRAPHY } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

/**
 * PeriodBarChart — Grafik Batang Bersih (Ref 2 & Ref 5)
 * Menyorot puncak omzet dengan Deep Pandan (#115E48) + callout pill.
 */
export const PeriodBarChart = ({ data = [], title = 'Tren Omzet', subtitle }) => {
  const safeData = data.length > 0 ? data : [{ label: 'Hari Ini', amount: 0 }];
  const maxVal = Math.max(...safeData.map((d) => Number(d.amount) || 0), 1);
  const peakIndex = safeData.reduce(
    (bestIdx, item, idx, arr) => ((item.amount || 0) >= (arr[bestIdx]?.amount || 0) ? idx : bestIdx),
    0
  );
  const peakItem = safeData[peakIndex] || safeData[0];

  const compactLabel = (val) => {
    const n = Number(val) || 0;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}jt`;
    if (n >= 1000) return `${Math.round(n / 1000)}rb`;
    return `${n}`;
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <View style={styles.peakPill}>
          <Text style={styles.peakPillText}>
            Puncak {formatRupiah(peakItem?.amount || 0)}
          </Text>
        </View>
      </View>

      <View style={styles.barsArea}>
        {safeData.map((item, idx) => {
          const isPeak = idx === peakIndex && (item.amount || 0) > 0;
          const pct = Math.max(14, Math.round(((Number(item.amount) || 0) / maxVal) * 100));
          return (
            <View key={`${item.label}_${idx}`} style={styles.barCol}>
              <Text style={[styles.barTopVal, isPeak && styles.barTopValPeak]}>
                {compactLabel(item.amount)}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${pct}%`,
                      backgroundColor: isPeak ? COLORS.brandPrimary : COLORS.brandPrimaryMuted,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barDay, isPeak && styles.barDayPeak]} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

/**
 * IncomeDonutCard — Grafik Donat Porsi Sumber Pemasukan (Ref 5 Finora)
 * Membandingkan Kasir Lapak vs Titip Kantin berdampingan rapi.
 */
export const IncomeDonutCard = ({ posAmount = 0, consignmentAmount = 0 }) => {
  const pos = Math.max(0, Number(posAmount) || 0);
  const cons = Math.max(0, Number(consignmentAmount) || 0);
  const total = pos + cons;
  const consPct = total > 0 ? Math.round((cons / total) * 100) : 50;
  const posPct = total > 0 ? 100 - consPct : 50;

  const size = 104;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const consDash = (consPct / 100) * circumference;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Porsi Sumber Pemasukan</Text>
      <Text style={styles.subtitle}>Perbandingan Kasir Lapak & Setoran Kantin</Text>

      <View style={styles.donutRow}>
        <View style={styles.donutWrap}>
          <Svg width={size} height={size}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={COLORS.inkPrimary}
              strokeWidth={stroke}
              fill="none"
            />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={COLORS.brandPrimary}
              strokeWidth={stroke}
              strokeDasharray={`${consDash} ${circumference}`}
              strokeLinecap="round"
              rotation="-90"
              origin={`${size / 2}, ${size / 2}`}
              fill="none"
            />
          </Svg>
          <View style={styles.donutCenter}>
            <Text style={styles.donutPct}>{consPct}%</Text>
            <Text style={styles.donutLabel}>Kantin</Text>
          </View>
        </View>

        <View style={styles.legendCol}>
          <View style={styles.legendRow}>
            <View style={[styles.legendBar, { backgroundColor: COLORS.brandPrimary }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.legendName}>Titip Kantin ({consPct}%)</Text>
              <Text style={styles.legendAmount}>{formatRupiah(cons)}</Text>
            </View>
          </View>

          <View style={styles.legendDivider} />

          <View style={styles.legendRow}>
            <View style={[styles.legendBar, { backgroundColor: COLORS.inkPrimary }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.legendName}>Kasir Lapak ({posPct}%)</Text>
              <Text style={styles.legendAmount}>{formatRupiah(pos)}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    padding: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  peakPill: {
    backgroundColor: COLORS.surfacePandanSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  peakPillText: {
    ...TYPOGRAPHY.label,
    color: COLORS.brandPrimary,
    ...TABULAR_NUMS,
  },
  barsArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 152,
    gap: 8,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 6,
  },
  barTopVal: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkSecondary,
    ...TABULAR_NUMS,
  },
  barTopValPeak: {
    color: COLORS.brandPrimary,
    fontWeight: '700',
  },
  barTrack: {
    width: '72%',
    maxWidth: 28,
    height: 102,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceTonal,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 10,
  },
  barDay: {
    ...TYPOGRAPHY.label,
    color: COLORS.inkSecondary,
    fontWeight: '500',
  },
  barDayPeak: {
    color: COLORS.inkPrimary,
    fontWeight: '700',
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginTop: 14,
  },
  donutWrap: {
    width: 104,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPct: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.inkPrimary,
    ...TABULAR_NUMS,
  },
  donutLabel: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkSecondary,
  },
  legendCol: {
    flex: 1,
    gap: 10,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendBar: {
    width: 4,
    height: 34,
    borderRadius: 4,
  },
  legendName: {
    ...TYPOGRAPHY.label,
    color: COLORS.inkSecondary,
  },
  legendAmount: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.inkPrimary,
    fontWeight: '700',
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  legendDivider: {
    height: 1,
    backgroundColor: COLORS.dividerLight,
  },
});
