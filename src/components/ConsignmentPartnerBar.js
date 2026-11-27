import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * ConsignmentPartnerBar — Deretan kartu mitra kantin lega + kartu detail mitra aktif
 * lengkap dengan jadwal antar, pengurus kantin, dan tombol Hubungi WA.
 */
export const ConsignmentPartnerBar = ({
  canteens = [],
  selectedId,
  onSelect,
  onOpenDirectory,
  onContactWa,
}) => {
  const activeCanteen =
    canteens.find((c) => c.id === selectedId) || canteens[0] || null;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Text style={styles.sectionTitle}>Pilih Mitra Kantin</Text>
        <ScalePressable
          scaleTo={0.94}
          onPress={onOpenDirectory}
          accessibilityLabel="Kelola mitra kantin"
        >
          <View style={styles.dirPill}>
            <Text style={styles.dirPillText}>Direktori</Text>
            <AppIcon name="chevron-right" size={14} color={COLORS.inkPrimary} />
          </View>
        </ScalePressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cardsRow}
        style={styles.scroll}
      >
        {canteens.map((c) => {
          const isSelected = activeCanteen && c.id === activeCanteen.id;
          const hasDebt = (Number(c.debt) || 0) > 0;
          return (
            <ScalePressable
              key={c.id}
              scaleTo={0.96}
              onPress={() => onSelect && onSelect(c.id)}
              accessibilityLabel={c.name}
            >
              <View
                style={[
                  styles.partnerCard,
                  isSelected && styles.partnerCardActive,
                ]}
              >
                <Text
                  style={[
                    styles.partnerName,
                    isSelected && styles.partnerNameActive,
                  ]}
                  numberOfLines={1}
                >
                  {c.name}
                </Text>
                <Text
                  style={[
                    styles.partnerPic,
                    isSelected && styles.partnerPicActive,
                  ]}
                  numberOfLines={1}
                >
                  {c.pic}
                </Text>
                <Text
                  style={[
                    styles.partnerStatus,
                    {
                      color: isSelected
                        ? hasDebt
                          ? '#FCA5A5'
                          : '#86EFAC'
                        : hasDebt
                        ? COLORS.accentDanger
                        : COLORS.accentEmerald,
                    },
                  ]}
                >
                  {hasDebt ? `Piutang ${formatRupiah(c.debt)}` : 'Setoran Lancar'}
                </Text>
              </View>
            </ScalePressable>
          );
        })}
      </ScrollView>

      {activeCanteen ? (
        <View style={styles.activeInfoCard}>
          <View style={styles.infoIconCircle}>
            <AppIcon name="store" size={19} color={COLORS.inkPrimary} />
          </View>
          <View style={styles.infoBody}>
            <Text style={styles.infoTitle}>{activeCanteen.name}</Text>
            <Text style={styles.infoSub} numberOfLines={1}>
              Pengurus: {activeCanteen.pic}
            </Text>
            <Text style={styles.infoMeta} numberOfLines={1}>
              Antar {activeCanteen.dropSchedule} ({activeCanteen.phone})
            </Text>
          </View>
          <ScalePressable
            scaleTo={0.92}
            onPress={() => onContactWa && onContactWa(activeCanteen)}
            accessibilityLabel={`Hubungi WhatsApp ${activeCanteen.pic}`}
          >
            <View style={styles.waBtn}>
              <AppIcon name="message-circle" size={17} color={COLORS.inkInverse} />
              <Text style={styles.waBtnText}>WA</Text>
            </View>
          </ScalePressable>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  dirPill: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 11,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
  },
  dirPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
  scroll: {
    marginHorizontal: -SPACING.base,
  },
  cardsRow: {
    paddingHorizontal: SPACING.base,
    gap: 10,
    paddingBottom: 6,
  },
  partnerCard: {
    width: 186,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 14,
    ...SHADOWS.subtle,
  },
  partnerCardActive: {
    backgroundColor: COLORS.charcoal,
  },
  partnerName: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  partnerNameActive: {
    color: COLORS.inkInverse,
  },
  partnerPic: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 3,
  },
  partnerPicActive: {
    color: '#D1D5DB',
  },
  partnerStatus: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  activeInfoCard: {
    marginTop: 10,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.card,
  },
  infoIconCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBody: {
    flex: 1,
  },
  infoTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  infoSub: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  infoMeta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  waBtn: {
    minHeight: 40,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  waBtnText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
});
