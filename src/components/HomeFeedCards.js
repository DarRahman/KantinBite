import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import { formatRupiah, groupActivitiesByDate, normalizeTime24 } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable, SectionHeader } from './UiPrimitives';

/**
 * SnackShowcaseSection — Etalase Jajanan Pagi mengalir bersih di permukaan putih
 * dengan garis pemisah tipis (hairline divider) tanpa kotak bertumpuk.
 */
export const SnackShowcaseSection = ({
  products = [],
  onPressAll,
  onPressItem,
  onAddFirstProduct,
}) => (
  <View style={styles.sectionBlock}>
    <SectionHeader
      title="Etalase Jajanan Pagi"
      subtitle="Harga jual & untung bersih per kue"
      actionLabel={products.length > 0 ? 'Semua' : undefined}
      onAction={products.length > 0 ? onPressAll : undefined}
    />

    <View style={styles.flatListWrap}>
      {products.length === 0 ? (
        <View style={styles.emptyInner}>
          <View style={styles.emptyIconCircle}>
            <AppIcon name="recipe" size={20} color={COLORS.accentPandan} />
          </View>
          <Text style={styles.emptyTitle}>Belum ada menu kue</Text>
          <Text style={styles.emptyDesc}>
            Racik resep kue pertama Anda untuk hitung modal HPP & tampil di Kasir.
          </Text>
          {onAddFirstProduct ? (
            <ScalePressable scaleTo={0.96} onPress={onAddFirstProduct}>
              <View style={styles.emptyCta}>
                <AppIcon name="plus" size={14} color={COLORS.inkInverse} />
                <Text style={styles.emptyCtaText}>Tambah Kue Pertama</Text>
              </View>
            </ScalePressable>
          ) : null}
        </View>
      ) : (
        products.slice(0, 4).map((item, idx, arr) => (
          <ScalePressable
            key={item.id}
            scaleTo={0.985}
            onPress={() => onPressItem(item)}
          >
            <View
              style={[
                styles.productRow,
                idx < arr.length - 1 && styles.rowDivider,
              ]}
            >
              <SnackThumbnail
                icon={item.icon || item.type}
                customImageUri={item.customImageUri}
                size={52}
                borderRadius={14}
              />
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{item.name}</Text>
                <Text style={styles.rowSub}>
                  {item.category}, Sisa {item.stock} pcs
                </Text>
              </View>
              <View style={styles.rowRight}>
                <Text style={styles.rowPrice}>{formatRupiah(item.price)}</Text>
                <Text style={styles.rowProfit}>
                  +{formatRupiah(item.netProfit)}/pcs
                </Text>
              </View>
            </View>
          </ScalePressable>
        ))
      )}
    </View>
  </View>
);

/**
 * RecentCashflowSection — Catatan Kas Terbaru dikelompokkan rapi per tanggal ("Hari Ini", "Kemarin")
 * ala Finora agar catatan mengalir ringan tanpa teks terpotong.
 */
export const RecentCashflowSection = ({
  activities = [],
  onPressAll,
  onPressActivity,
  onOpenCashEntry,
}) => {
  const groupedRecent = useMemo(
    () => groupActivitiesByDate((activities || []).slice(0, 5)),
    [activities]
  );

  return (
    <View style={styles.sectionBlock}>
      <SectionHeader
        title="Catatan Kas Terbaru"
        subtitle={activities.length > 0 ? 'Ketuk baris untuk rincian atau hapus' : undefined}
        actionLabel={activities.length > 0 ? 'Riwayat' : undefined}
        onAction={activities.length > 0 ? onPressAll : undefined}
      />

      <View style={styles.flatListWrap}>
        {activities.length === 0 ? (
          <View style={styles.emptyInner}>
            <View style={styles.emptyIconCircle}>
              <AppIcon name="wallet" size={20} color={COLORS.accentPandan} />
            </View>
            <Text style={styles.emptyTitle}>Belum ada catatan kas</Text>
            <Text style={styles.emptyDesc}>
              Catat uang masuk, belanja pasar, atau mulai berjualan di Kasir Lapak.
            </Text>
            {onOpenCashEntry ? (
              <ScalePressable scaleTo={0.96} onPress={onOpenCashEntry}>
                <View style={styles.emptyCta}>
                  <AppIcon name="plus" size={14} color={COLORS.inkInverse} />
                  <Text style={styles.emptyCtaText}>Catat Kas Sekarang</Text>
                </View>
              </ScalePressable>
            ) : null}
          </View>
        ) : (
          groupedRecent.map((group, gIdx) => (
            <View key={group.dateKey} style={gIdx > 0 && styles.groupSpacer}>
              <Text style={styles.dateGroupHeader}>{group.label}</Text>
              {group.items.map((act, idx) => {
                const isIncome = act.type === 'income';
                const isLastInGroup = idx === group.items.length - 1;
                return (
                  <ScalePressable
                    key={act.id}
                    scaleTo={0.985}
                    onPress={() => onPressActivity && onPressActivity(act)}
                    accessibilityLabel={`Rincian transaksi ${act.title}`}
                  >
                    <View
                      style={[
                        styles.activityRow,
                        !isLastInGroup && styles.rowDivider,
                      ]}
                    >
                      <View
                        style={[
                          styles.activityIcon,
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
                          color={isIncome ? COLORS.accentEmerald : COLORS.accentDanger}
                        />
                      </View>
                      <View style={styles.rowBody}>
                        <Text style={styles.rowTitle} numberOfLines={2}>
                          {act.title}
                        </Text>
                        <Text style={styles.rowSub} numberOfLines={2}>
                          {act.subtitle}
                        </Text>
                      </View>
                      <View style={styles.rowRight}>
                        <Text
                          style={[
                            styles.activityAmount,
                            {
                              color: isIncome
                                ? COLORS.accentEmerald
                                : COLORS.accentDanger,
                            },
                          ]}
                        >
                          {isIncome ? '+' : '-'}
                          {formatRupiah(act.amount)}
                        </Text>
                        <View style={styles.activityMetaRow}>
                          {act.paymentMethod === 'qris' ? (
                            <View style={styles.qrisBadge}>
                              <Text style={styles.qrisBadgeText}>QRIS</Text>
                            </View>
                          ) : null}
                          {normalizeTime24(act.time, act.dateISO) ? (
                            <Text style={styles.activityTime}>
                              {normalizeTime24(act.time, act.dateISO)}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  </ScalePressable>
                );
              })}
            </View>
          ))
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionBlock: {
    marginTop: 22,
  },
  flatListWrap: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  groupSpacer: {
    marginTop: 12,
  },
  dateGroupHeader: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    paddingTop: 10,
    paddingBottom: 2,
  },
  emptyInner: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 12,
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 250,
  },
  emptyCta: {
    marginTop: 14,
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyCtaText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  rowBody: {
    flex: 1,
    paddingRight: 6,
  },
  rowTitle: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  rowSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  rowRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  rowPrice: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  rowProfit: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  activityAmount: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
    flexShrink: 0,
  },
  activityMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  qrisBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.badgeNeutral,
  },
  qrisBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
  },
  activityTime: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
});
