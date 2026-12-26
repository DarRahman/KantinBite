import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { EDITORIAL_ASSETS } from '../assets';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import {
  formatRupiah,
  groupActivitiesByDate,
  normalizeTime24,
} from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { EmptyStateView, ScalePressable } from './UiPrimitives';

/**
 * FinanceTransactionList — Daftar riwayat transaksi kas bersih bergaya Finora:
 * mengalir ringan di atas kanvas putih dengan header tanggal (Hari Ini / Kemarin / 27 Nov),
 * garis pemisah tipis, dan nominal tanpa teks terpotong.
 */
export const FinanceTransactionList = ({
  title = 'Riwayat Transaksi',
  activities = [],
  emptyTitle = 'Belum Ada Transaksi',
  emptyDescription = 'Belum ada catatan di tanggal ini.',
  grouped = true,
  onPressActivity,
}) => {
  const sections = useMemo(() => {
    if (!grouped) {
      return [{ dateKey: 'flat', label: '', items: activities }];
    }
    return groupActivitiesByDate(activities);
  }, [activities, grouped]);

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
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.countText}>{activities.length} catatan</Text>
      </View>

      <View style={styles.listCard}>
      {sections.map((section, sIdx) => {
        const secKey = section.dateKey || `sec_${sIdx}`;
        return (
        <View key={secKey} style={styles.sectionBlock}>
          {section.label ? (
            <Text style={styles.dateGroupHeader}>{section.label}</Text>
          ) : null}

          {section.items.map((item, idx) => {
            const isIncome = item.type !== 'expense';
            const isLast = idx === section.items.length - 1;

            return (
              <ScalePressable
                key={item.id || `${secKey}_${idx}`}
                scaleTo={0.985}
                onPress={() => {
                  triggerLightHaptic();
                  onPressActivity && onPressActivity(item);
                }}
                accessibilityLabel={`Rincian transaksi ${item.title}`}
              >
                <View style={[styles.row, !isLast && styles.divider]}>
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: isIncome
                          ? COLORS.tileSage
                          : COLORS.tileRose,
                      },
                    ]}
                  >
                    <AppIcon
                      name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
                      size={17}
                      color={
                        isIncome ? COLORS.accentEmerald : COLORS.accentDanger
                      }
                    />
                  </View>

                  <View style={styles.infoWrap}>
                    <Text style={styles.txTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.txSub} numberOfLines={2}>
                      {item.subtitle || item.tag || 'Catatan kas'}
                    </Text>
                  </View>

                  <View style={styles.amountCol}>
                    <Text
                      style={[
                        styles.amount,
                        {
                          color: isIncome
                            ? COLORS.accentEmerald
                            : COLORS.accentDanger,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {isIncome ? '+' : '-'}
                      {formatRupiah(item.amount)}
                    </Text>
                    <View style={styles.timeMetaRow}>
                      {item.paymentMethod === 'qris' ? (
                        <View style={styles.qrisTag}>
                          <Text style={styles.qrisTagText}>QRIS</Text>
                        </View>
                      ) : null}
                      <Text style={styles.txTime} numberOfLines={1}>
                        {normalizeTime24(item.time, item.dateISO) || '09:00'}
                      </Text>
                    </View>
                  </View>
                </View>
              </ScalePressable>
            );
          })}
        </View>
        );
      })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.inkPrimary,
  },
  countText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  listCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    paddingVertical: 6,
    ...SHADOWS.card,
  },
  sectionBlock: {
    marginBottom: 4,
  },
  dateGroupHeader: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 8,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoWrap: {
    flex: 1,
    paddingRight: 4,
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
  amountCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  amount: {
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
  },
  timeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  qrisTag: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.badgeNeutral,
  },
  qrisTagText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
  },
  txTime: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
});
