import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { EDITORIAL_ASSETS } from '../assets';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatDateIndo, formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { EmptyStateView, ScalePressable } from './UiPrimitives';

/**
 * FinanceTransactionList — Daftar riwayat transaksi kas bersih dengan
 * pemasukan hijau emerald (#15803D) dan pengeluaran merah tegas (#DC2626).
 */
export const FinanceTransactionList = ({
  title = 'Riwayat Transaksi',
  activities = [],
  emptyTitle = 'Belum Ada Transaksi',
  emptyDescription = 'Belum ada catatan pemasukan atau pengeluaran pada periode yang dipilih.',
  showDateBadge = true,
  onPressActivity,
}) => {
  if (!activities.length) {
    return (
      <EmptyStateView
        imageSource={EDITORIAL_ASSETS.emptyLedger}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.countText}>{activities.length} catatan</Text>
      </View>

      {activities.map((item, idx) => {
        const isIncome = item.type !== 'expense';
        const isLast = idx === activities.length - 1;
        const dateObj = item.dateISO ? new Date(item.dateISO) : null;
        const dateLabel =
          showDateBadge && dateObj && !isNaN(dateObj.getTime())
            ? `${formatDateIndo(dateObj)} (${item.time || '09:00'})`
            : item.time || 'Hari ini';

        return (
          <ScalePressable
            key={item.id || `tx_${idx}`}
            scaleTo={0.985}
            onPress={() => onPressActivity && onPressActivity(item)}
            accessibilityLabel={`Rincian transaksi ${item.title}`}
          >
            <View style={[styles.row, !isLast && styles.divider]}>
              <View style={styles.iconCircle}>
                <AppIcon
                  name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
                  size={17}
                  color={isIncome ? COLORS.accentEmerald : COLORS.accentDanger}
                />
              </View>

              <View style={styles.infoWrap}>
                <Text style={styles.txTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.txSub} numberOfLines={1}>
                  {item.subtitle || item.tag || 'Catatan kas'}
                </Text>
                <Text style={styles.txMeta} numberOfLines={1}>
                  {item.tag || (isIncome ? 'Pemasukan' : 'Pengeluaran')} {dateLabel}
                </Text>
              </View>

              <Text
                style={[
                  styles.amount,
                  {
                    color: isIncome ? COLORS.accentEmerald : COLORS.accentDanger,
                  },
                ]}
              >
                {isIncome ? '+' : '-'}
                {formatRupiah(item.amount)}
              </Text>
            </View>
          </ScalePressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  countText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 11,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoWrap: {
    flex: 1,
  },
  txTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  txSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  txMeta: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  amount: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
    flexShrink: 0,
  },
});
