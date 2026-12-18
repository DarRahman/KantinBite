import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { buildSalesHeatmap28Days } from '../utils/calculations';
import { formatRupiah, formatRupiahCompact } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';

const HEAT_COLORS = [
  COLORS.heat0,
  COLORS.heat1,
  COLORS.heat2,
  COLORS.heat3,
  COLORS.heat4,
];

/**
 * SalesHeatmapCard — Kartu "Peta Ramai Jualan" 28 hari (4 pekan x 7 hari)
 * terinspirasi langsung dari Order time tracking di referensi Sales Management.
 */
export const SalesHeatmapCard = ({ activities = [] }) => {
  const heatmap = useMemo(
    () => buildSalesHeatmap28Days(activities),
    [activities]
  );

  const defaultSelectedKey = useMemo(() => {
    if (heatmap.busiestCell?.dateKey) return heatmap.busiestCell.dateKey;
    return heatmap.cells[heatmap.cells.length - 1]?.dateKey || '';
  }, [heatmap]);

  const [selectedKey, setSelectedKey] = useState(defaultSelectedKey);

  const activeCell = useMemo(() => {
    const found = heatmap.cells.find((c) => c.dateKey === selectedKey);
    return (
      found ||
      heatmap.busiestCell ||
      heatmap.cells[heatmap.cells.length - 1] ||
      null
    );
  }, [heatmap, selectedKey]);

  const rows = useMemo(() => {
    const out = [];
    for (let i = 0; i < heatmap.cells.length; i += 7) {
      out.push(heatmap.cells.slice(i, i + 7));
    }
    return out;
  }, [heatmap.cells]);

  const hasActivity = heatmap.totalTx > 0;

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={styles.headLeft}>
          <Text style={styles.eyebrow}>28 hari terakhir</Text>
          <Text style={styles.title}>Peta Ramai Jualan</Text>
        </View>
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: hasActivity
                ? COLORS.badgeMint
                : COLORS.badgeNeutral,
            },
          ]}
        >
          <Text style={styles.statusPillText}>
            {heatmap.activeDays}/28 hari
          </Text>
        </View>
      </View>

      <View style={styles.metricRow}>
        <View style={styles.metricLeft}>
          <Text style={styles.bigMetric}>
            {heatmap.totalTx > 0 ? `+${heatmap.totalTx}` : '0'}
          </Text>
          <Text style={styles.bigMetricUnit}>catatan</Text>
        </View>
        <View style={styles.metricRight}>
          <Text style={styles.peakLabel} numberOfLines={1}>
            {heatmap.busiestCell
              ? `Puncak ${heatmap.busiestCell.shortDate}`
              : 'Belum ada puncak'}
          </Text>
          <Text style={styles.peakValue} numberOfLines={1}>
            {heatmap.busiestCell
              ? formatRupiahCompact(heatmap.busiestCell.income)
              : 'Rp 0'}
          </Text>
        </View>
      </View>

      <View style={styles.gridWrap}>
        {rows.map((week, rIdx) => (
          <View key={`hm_row_${rIdx}`} style={styles.gridRow}>
            {week.map((cell) => {
              const isSelected = activeCell?.dateKey === cell.dateKey;
              const bg = HEAT_COLORS[cell.level] || COLORS.heat0;
              return (
                <TouchableOpacity
                  key={cell.dateKey}
                  activeOpacity={0.78}
                  onPress={() => {
                    triggerLightHaptic();
                    setSelectedKey(cell.dateKey);
                  }}
                  style={[
                    styles.cellTile,
                    { backgroundColor: bg },
                    isSelected && styles.cellTileSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${cell.shortDate}, ${cell.txCount} catatan, pemasukan ${formatRupiah(cell.income)}`}
                />
              );
            })}
          </View>
        ))}
      </View>

      {activeCell ? (
        <View style={styles.detailStrip}>
          <View style={styles.detailLeft}>
            <Text style={styles.detailDate} numberOfLines={1}>
              {activeCell.isToday
                ? `Hari Ini, ${activeCell.shortDate}`
                : activeCell.shortDate}
            </Text>
            <Text style={styles.detailSub} numberOfLines={1}>
              {activeCell.txCount > 0
                ? `${activeCell.txCount} catatan kas`
                : 'Belum ada transaksi'}
            </Text>
          </View>
          <Text style={styles.detailAmount} numberOfLines={1}>
            {activeCell.income > 0
              ? `+${formatRupiah(activeCell.income)}`
              : 'Rp 0'}
          </Text>
        </View>
      ) : null}

      <View style={styles.legendRow}>
        <Text style={styles.legendLabel}>Sepi</Text>
        <View style={styles.legendSwatches}>
          {HEAT_COLORS.map((hex, i) => (
            <View
              key={`swatch_${i}`}
              style={[styles.legendBox, { backgroundColor: hex }]}
            />
          ))}
        </View>
        <Text style={styles.legendLabel}>Ramai</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  headLeft: {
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
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  statusPillText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 14,
    gap: 10,
  },
  metricLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  bigMetric: {
    fontFamily: FONT.extraBold,
    fontSize: 28,
    lineHeight: 33,
    letterSpacing: -0.8,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  bigMetricUnit: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  metricRight: {
    alignItems: 'flex-end',
  },
  peakLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  peakValue: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  gridWrap: {
    gap: 7,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 7,
  },
  cellTile: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 11,
  },
  cellTileSelected: {
    borderWidth: 2,
    borderColor: COLORS.charcoal,
  },
  detailStrip: {
    marginTop: 14,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 13,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  detailLeft: {
    flex: 1,
  },
  detailDate: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  detailSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 1,
  },
  detailAmount: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
  },
  legendRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  legendSwatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  legendLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkMuted,
  },
});
