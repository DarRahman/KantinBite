import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiahCompact } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const toDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatDateKeyLong = (key) => {
  const parts = String(key || '').split('-');
  if (parts.length !== 3) return key;
  const y = Number(parts[0]);
  const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  const d = Number(parts[2]);
  return `${d} ${MONTH_NAMES[mIdx]} ${y}`;
};

/**
 * FinanceCalendarCard — Kalender Harian Interaktif untuk menelusuri arus kas per tanggal.
 * Menampilkan penanda halus pada tanggal yang memiliki transaksi serta ringkasan harian saat diketuk.
 */
export const FinanceCalendarCard = ({
  viewYear,
  viewMonth,
  selectedDateKey,
  activityMap = {},
  daySummary = { income: 0, expense: 0, net: 0, count: 0 },
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onSelectToday,
}) => {
  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const cells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      list.push({ key: `blank_${i}`, blank: true });
    }
    for (let day = 1; day <= totalDays; day += 1) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const key = toDateKey(dateObj);
      const flags = activityMap[key] || null;
      list.push({
        key,
        day,
        blank: false,
        hasIncome: Boolean(flags && flags.income > 0),
        hasExpense: Boolean(flags && flags.expense > 0),
      });
    }
    while (list.length % 7 !== 0) {
      list.push({ key: `tail_${list.length}`, blank: true });
    }
    return list;
  }, [viewYear, viewMonth, activityMap]);

  const rows = useMemo(() => {
    const out = [];
    for (let i = 0; i < cells.length; i += 7) {
      out.push(cells.slice(i, i + 7));
    }
    return out;
  }, [cells]);

  const isPositiveNet = daySummary.net >= 0;

  return (
    <View style={styles.card}>
      {/* Header Navigasi Bulan */}
      <View style={styles.monthHeader}>
        <ScalePressable
          scaleTo={0.92}
          onPress={() => {
            triggerLightHaptic();
            onPrevMonth && onPrevMonth();
          }}
          accessibilityLabel="Bulan sebelumnya"
        >
          <View style={styles.navCircle}>
            <AppIcon name="chevron-left" size={18} color={COLORS.inkPrimary} />
          </View>
        </ScalePressable>

        <View style={styles.monthCenter}>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
          {selectedDateKey !== todayKey ? (
            <TouchableOpacity
              onPress={() => {
                triggerLightHaptic();
                onSelectToday && onSelectToday();
              }}
              hitSlop={{ top: 6, bottom: 6, left: 10, right: 10 }}
              accessibilityLabel="Kembali ke tanggal hari ini"
            >
              <Text style={styles.todayLink}>Ke Hari Ini</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <ScalePressable
          scaleTo={0.92}
          onPress={() => {
            triggerLightHaptic();
            onNextMonth && onNextMonth();
          }}
          accessibilityLabel="Bulan berikutnya"
        >
          <View style={styles.navCircle}>
            <AppIcon name="chevron-right" size={18} color={COLORS.inkPrimary} />
          </View>
        </ScalePressable>
      </View>

      {/* Nama Hari */}
      <View style={styles.weekRow}>
        {WEEKDAYS.map((wd) => (
          <View key={wd} style={styles.weekCell}>
            <Text style={styles.weekLabel}>{wd}</Text>
          </View>
        ))}
      </View>

      {/* Grid Tanggal */}
      <View style={styles.daysGrid}>
        {rows.map((week, rIdx) => (
          <View key={`row_${rIdx}`} style={styles.dayRow}>
            {week.map((cell) => {
              if (cell.blank) {
                return <View key={cell.key} style={styles.dayCell} />;
              }
              const isSelected = cell.key === selectedDateKey;
              const isToday = cell.key === todayKey;

              return (
                <TouchableOpacity
                  key={cell.key}
                  activeOpacity={0.75}
                  onPress={() => {
                    triggerLightHaptic();
                    onSelectDate && onSelectDate(cell.key);
                  }}
                  style={styles.dayCell}
                  accessibilityRole="button"
                  accessibilityLabel={`Tanggal ${cell.day} ${MONTH_NAMES[viewMonth]}`}
                >
                  <View
                    style={[
                      styles.dayPill,
                      isToday && !isSelected && styles.dayPillToday,
                      isSelected && styles.dayPillSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNum,
                        isToday && !isSelected && styles.dayNumToday,
                        isSelected && styles.dayNumSelected,
                      ]}
                    >
                      {cell.day}
                    </Text>

                    <View style={styles.dotRow}>
                      {cell.hasIncome ? (
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: isSelected
                                ? COLORS.inkInverse
                                : COLORS.accentEmerald,
                            },
                          ]}
                        />
                      ) : null}
                      {cell.hasExpense ? (
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: isSelected
                                ? '#FCA5A5'
                                : COLORS.accentDanger,
                            },
                          ]}
                        />
                      ) : null}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {/* Strip Ringkasan Tanggal Terpilih */}
      <View style={styles.summaryWrap}>
        <View style={styles.summaryHead}>
          <Text style={styles.summaryDate}>
            {formatDateKeyLong(selectedDateKey)}
          </Text>
          <Text style={styles.summaryCount}>
            {daySummary.count} transaksi
          </Text>
        </View>

        <View style={styles.metricGrid}>
          <View style={styles.metricRowTop}>
            <View style={[styles.metricBox, { backgroundColor: COLORS.tileSage }]}>
              <Text style={styles.metricLabel}>Masuk</Text>
              <Text
                style={[styles.metricVal, { color: COLORS.accentEmerald }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.78}
              >
                +{formatRupiahCompact(daySummary.income)}
              </Text>
            </View>

            <View style={[styles.metricBox, { backgroundColor: COLORS.tileRose }]}>
              <Text style={styles.metricLabel}>Keluar</Text>
              <Text
                style={[
                  styles.metricVal,
                  {
                    color:
                      daySummary.expense > 0
                        ? COLORS.accentDanger
                        : COLORS.inkPrimary,
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.78}
              >
                {daySummary.expense > 0
                  ? `-${formatRupiahCompact(daySummary.expense)}`
                  : 'Rp 0'}
              </Text>
            </View>
          </View>

          <View style={[styles.metricBoxNet, { backgroundColor: COLORS.tileSand }]}>
            <Text style={styles.metricNetLabel}>Selisih Bersih</Text>
            <Text
              style={[
                styles.metricNetVal,
                {
                  color: isPositiveNet
                    ? COLORS.accentEmerald
                    : COLORS.accentDanger,
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {isPositiveNet
                ? `+${formatRupiahCompact(daySummary.net)}`
                : `-${formatRupiahCompact(Math.abs(daySummary.net))}`}
            </Text>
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
    padding: 16,
    ...SHADOWS.card,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  navCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCenter: {
    alignItems: 'center',
  },
  monthTitle: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.inkPrimary,
  },
  todayLink: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentPandan,
    marginTop: 2,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
  },
  daysGrid: {
    gap: 4,
  },
  dayRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  dayPill: {
    width: 38,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillToday: {
    backgroundColor: COLORS.bgPure,
    borderWidth: 1.5,
    borderColor: COLORS.accentPandan,
  },
  dayPillSelected: {
    backgroundColor: COLORS.accentPandan,
  },
  dayNum: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  dayNumToday: {
    fontFamily: FONT.bold,
    color: COLORS.accentPandan,
  },
  dayNumSelected: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 6,
    marginTop: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  summaryWrap: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryDate: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  summaryCount: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  metricGrid: {
    gap: 8,
  },
  metricRowTop: {
    flexDirection: 'row',
    gap: 8,
  },
  metricBox: {
    flex: 1,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  metricBoxNet: {
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  metricLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  metricVal: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  metricNetLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  metricNetVal: {
    fontFamily: FONT.extraBold,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
});
