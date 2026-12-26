import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { DefaultAvatar } from './DefaultAvatar';
import { ScalePressable } from './UiPrimitives';

/**
 * ConsignmentPartnerBar — Deretan chip kantin ringkas dengan strip info mitra aktif
 * yang padat agar daftar kue titipan langsung terlihat lega di layar 360dp.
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
  const activeDebt = Number(activeCanteen?.debt) || 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Text style={styles.sectionTitle}>Mitra Kantin</Text>
        <ScalePressable
          scaleTo={0.94}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          onPress={onOpenDirectory}
          accessibilityLabel="Kelola daftar mitra kantin"
        >
          <View style={styles.dirPill}>
            <Text style={styles.dirPillText}>Daftar Mitra</Text>
            <AppIcon name="chevron-right" size={14} color={COLORS.accentPandan} />
          </View>
        </ScalePressable>
      </View>

      {canteens.length <= 6 ? (
        <View style={styles.chipsWrap}>
          {canteens.map((c) => {
            const isSelected = activeCanteen && c.id === activeCanteen.id;
            return (
              <ScalePressable
                key={c.id}
                scaleTo={0.95}
                hitSlop={{ top: 5, bottom: 5, left: 3, right: 3 }}
                onPress={() => {
                  triggerLightHaptic();
                  onSelect && onSelect(c.id);
                }}
                accessibilityLabel={c.name}
              >
                <View style={[styles.chip, isSelected && styles.chipActive]}>
                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.chipTextActive,
                    ]}
                  >
                    {c.name}
                  </Text>
                </View>
              </ScalePressable>
            );
          })}
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={styles.scroll}
        >
          {canteens.map((c) => {
            const isSelected = activeCanteen && c.id === activeCanteen.id;
            return (
              <ScalePressable
                key={c.id}
                scaleTo={0.95}
                hitSlop={{ top: 5, bottom: 5, left: 3, right: 3 }}
                onPress={() => {
                  triggerLightHaptic();
                  onSelect && onSelect(c.id);
                }}
                accessibilityLabel={c.name}
              >
                <View style={[styles.chip, isSelected && styles.chipActive]}>
                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.chipTextActive,
                    ]}
                  >
                    {c.name}
                  </Text>
                </View>
              </ScalePressable>
            );
          })}
        </ScrollView>
      )}

      {/* Strip Mitra Aktif Ringkas 1 Baris */}
      {activeCanteen ? (
        <View style={styles.activeInfoCard}>
          <DefaultAvatar size={36} variant="partner" tone="neutral" />

          <View style={styles.infoBody}>
            <Text style={styles.infoTitle}>{activeCanteen.pic}</Text>
            <Text style={styles.infoMeta}>
              Antar {activeCanteen.dropSchedule}
            </Text>
            {activeDebt > 0 ? (
              <Text style={styles.debtNote}>
                Piutang {formatRupiah(activeDebt)}
              </Text>
            ) : activeCanteen.phone ? (
              <Text style={styles.infoMeta}>{activeCanteen.phone}</Text>
            ) : null}
          </View>

          <ScalePressable
            scaleTo={0.92}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            onPress={() => onContactWa && onContactWa(activeCanteen)}
            accessibilityLabel={`Hubungi WhatsApp ${activeCanteen.pic}`}
          >
            <View style={styles.waBtn}>
              <AppIcon
                name="whatsapp"
                size={15}
                color={COLORS.whatsappButton}
              />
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
    marginTop: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  dirPill: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    ...SHADOWS.subtle,
  },
  dirPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentPandan,
  },
  scroll: {
    marginHorizontal: -SPACING.base,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chipsRow: {
    paddingLeft: SPACING.base,
    paddingRight: 32,
    gap: 6,
    paddingBottom: 4,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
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
  activeInfoCard: {
    marginTop: 8,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.subtle,
  },
  infoBody: {
    flex: 1,
  },
  infoTitle: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
  },
  infoMeta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  debtNote: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  waBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  waBtnText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.whatsappText,
  },
});
