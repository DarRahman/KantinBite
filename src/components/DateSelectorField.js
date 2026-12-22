import React, { useMemo, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatShortDateIndo, toDateKeyLocal } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';

const MONTHS_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const makeDateISO = (year, month, day) => {
  const now = new Date();
  const d = new Date(year, month, day, now.getHours(), now.getMinutes(), 0, 0);
  return d.toISOString();
};

/**
 * DateSelectorField — Pemilih tanggal transaksi (Hari Ini, Kemarin, atau Tanggal Mundur)
 * yang 100% stabil lintas platform Android, iOS, dan Expo Web.
 */
export const DateSelectorField = ({
  valueISO,
  onChange,
  label = 'Tanggal Catatan',
  compact = false,
  inlinePill = false,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);

  const today = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }, []);

  const yesterday = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    return d;
  }, [today]);

  const selectedDate = useMemo(() => {
    const parsed = valueISO ? new Date(valueISO) : new Date();
    if (isNaN(parsed.getTime())) return today;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }, [valueISO, today]);

  const [viewCursor, setViewCursor] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );

  const todayKey = toDateKeyLocal(today);
  const yesterdayKey = toDateKeyLocal(yesterday);
  const selectedKey = toDateKeyLocal(selectedDate);

  const isToday = selectedKey === todayKey;
  const isYesterday = selectedKey === yesterdayKey;
  const isCustomPast = !isToday && !isYesterday;

  const calendarCells = useMemo(() => {
    const y = viewCursor.getFullYear();
    const m = viewCursor.getMonth();
    const firstWeekday = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ empty: true, key: `e-${i}` });
    }
    for (let d = 1; d <= totalDays; d += 1) {
      const cellDate = new Date(y, m, d);
      const key = toDateKeyLocal(cellDate);
      const isFuture = cellDate.getTime() > today.getTime();
      cells.push({
        empty: false,
        key,
        day: d,
        year: y,
        month: m,
        isFuture,
        isSelected: key === selectedKey,
        isToday: key === todayKey,
      });
    }
    return cells;
  }, [viewCursor, today, selectedKey, todayKey]);

  const selectDateObj = (d) => {
    triggerLightHaptic();
    onChange(makeDateISO(d.getFullYear(), d.getMonth(), d.getDate()));
  };

  const canGoNextMonth =
    viewCursor.getFullYear() < today.getFullYear() ||
    (viewCursor.getFullYear() === today.getFullYear() &&
      viewCursor.getMonth() < today.getMonth());

  const inlinePillText = isToday
    ? 'Hari Ini'
    : isYesterday
    ? 'Kemarin'
    : formatShortDateIndo(selectedDate);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact, inlinePill && styles.wrapInline]}>
      {inlinePill ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            triggerLightHaptic();
            setViewCursor(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
            setPickerOpen(true);
          }}
          style={[styles.inlineDatePill, !isToday && styles.inlineDatePillActive]}
          accessibilityRole="button"
          accessibilityLabel={`Tanggal titipan ${inlinePillText}`}
        >
          <AppIcon
            name="calendar"
            size={14}
            color={!isToday ? COLORS.inkInverse : COLORS.accentPandan}
          />
          <Text
            style={[
              styles.inlineDatePillText,
              !isToday && styles.inlineDatePillTextActive,
            ]}
            numberOfLines={1}
          >
            {inlinePillText}
          </Text>
        </TouchableOpacity>
      ) : (
        <>
          {label ? (
            <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
          ) : null}
          <View style={styles.chipRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => selectDateObj(today)}
              style={[styles.chip, compact && styles.chipCompact, isToday && styles.chipActive]}
              accessibilityLabel="Pilih tanggal hari ini"
            >
              <Text style={[styles.chipText, isToday && styles.chipTextActive]}>
                Hari Ini
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => selectDateObj(yesterday)}
              style={[styles.chip, compact && styles.chipCompact, isYesterday && styles.chipActive]}
              accessibilityLabel="Pilih tanggal kemarin"
            >
              <Text style={[styles.chipText, isYesterday && styles.chipTextActive]}>
                Kemarin
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                triggerLightHaptic();
                setViewCursor(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
                setPickerOpen(true);
              }}
              style={[
                styles.chip,
                compact && styles.chipCompact,
                styles.chipCalendar,
                isCustomPast && styles.chipActive,
              ]}
              accessibilityLabel="Pilih tanggal lain"
            >
              <AppIcon
                name="calendar"
                size={14}
                color={isCustomPast ? COLORS.inkInverse : COLORS.inkSecondary}
              />
              <Text
                style={[styles.chipText, isCustomPast && styles.chipTextActive]}
                numberOfLines={1}
              >
                {isCustomPast ? formatShortDateIndo(selectedDate) : 'Pilih Tanggal'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      <Modal
        visible={pickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setPickerOpen(false)}
          />
          <View style={styles.calendarCard}>
            <View style={styles.modalQuickRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  selectDateObj(today);
                  setPickerOpen(false);
                }}
                style={[styles.modalQuickChip, isToday && styles.chipActive]}
              >
                <Text style={[styles.chipText, isToday && styles.chipTextActive]}>
                  Hari Ini
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  selectDateObj(yesterday);
                  setPickerOpen(false);
                }}
                style={[styles.modalQuickChip, isYesterday && styles.chipActive]}
              >
                <Text style={[styles.chipText, isYesterday && styles.chipTextActive]}>
                  Kemarin
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.calHeader}>
              <TouchableOpacity
                onPress={() =>
                  setViewCursor(
                    new Date(viewCursor.getFullYear(), viewCursor.getMonth() - 1, 1)
                  )
                }
                style={styles.monthNavBtn}
                accessibilityLabel="Bulan sebelumnya"
              >
                <AppIcon name="chevron-left" size={18} color={COLORS.inkPrimary} />
              </TouchableOpacity>
              <Text style={styles.calMonthTitle}>
                {MONTHS_FULL[viewCursor.getMonth()]} {viewCursor.getFullYear()}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  canGoNextMonth &&
                  setViewCursor(
                    new Date(viewCursor.getFullYear(), viewCursor.getMonth() + 1, 1)
                  )
                }
                disabled={!canGoNextMonth}
                style={[styles.monthNavBtn, !canGoNextMonth && styles.navDisabled]}
                accessibilityLabel="Bulan berikutnya"
              >
                <AppIcon name="chevron-right" size={18} color={COLORS.inkPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((w) => (
                <Text key={w} style={styles.weekText}>
                  {w}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {calendarCells.map((cell) => {
                if (cell.empty) {
                  return <View key={cell.key} style={styles.dayCell} />;
                }
                return (
                  <TouchableOpacity
                    key={cell.key}
                    disabled={cell.isFuture}
                    activeOpacity={0.75}
                    onPress={() => {
                      triggerLightHaptic();
                      onChange(makeDateISO(cell.year, cell.month, cell.day));
                      setPickerOpen(false);
                    }}
                    style={[
                      styles.dayCell,
                      cell.isSelected && styles.dayCellSelected,
                      cell.isToday && !cell.isSelected && styles.dayCellToday,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        cell.isFuture && styles.dayTextDisabled,
                        cell.isSelected && styles.dayTextSelected,
                      ]}
                    >
                      {cell.day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={() => setPickerOpen(false)}
              style={styles.closeFooterBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.closeFooterText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 14,
  },
  wrapCompact: {
    marginBottom: 2,
  },
  wrapInline: {
    marginBottom: 0,
  },
  inlineDatePill: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandanSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  inlineDatePillActive: {
    backgroundColor: COLORS.accentPandan,
  },
  inlineDatePillText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentPandan,
  },
  inlineDatePillTextActive: {
    color: COLORS.inkInverse,
  },
  modalQuickRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  modalQuickChip: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginBottom: 8,
  },
  labelCompact: {
    marginBottom: 5,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chipCompact: {
    minHeight: 34,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipCalendar: {
    flexShrink: 1,
  },
  chipActive: {
    backgroundColor: COLORS.accentPandan,
  },
  chipText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  chipTextActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  calendarCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    ...SHADOWS.floating,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthNavBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDisabled: {
    opacity: 0.35,
  },
  calMonthTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekText: {
    width: '14.285%',
    textAlign: 'center',
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  dayCellSelected: {
    backgroundColor: COLORS.accentPandan,
  },
  dayCellToday: {
    backgroundColor: COLORS.bgSurfaceSubtle,
  },
  dayText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  dayTextDisabled: {
    color: COLORS.borderStrong,
  },
  dayTextSelected: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  closeFooterBtn: {
    marginTop: 12,
    minHeight: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeFooterText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
});
