import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * ConsignmentPartnerBar — Deretan chip/pil kantin horizontal yang ringkas & utuh
 * diikuti 1 kartu detail mitra aktif bersih di bawahnya tanpa duplikasi maupun teks terpotong.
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
          onPress={onOpenDirectory}
          accessibilityLabel="Kelola daftar mitra kantin"
        >
          <View style={styles.dirPill}>
            <Text style={styles.dirPillText}>Daftar Mitra</Text>
            <AppIcon name="chevron-right" size={14} color={COLORS.inkPrimary} />
          </View>
        </ScalePressable>
      </View>

      {/* Chip Pilihan Kantin Utuh Tanpa Terpotong di Tepi Kanan */}
      {canteens.length <= 6 ? (
        <View style={styles.chipsWrap}>
          {canteens.map((c) => {
            const isSelected = activeCanteen && c.id === activeCanteen.id;
            return (
              <ScalePressable
                key={c.id}
                scaleTo={0.95}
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

      {/* 1 Kartu Detail Mitra Aktif — Utuh Tanpa Terpotong */}
      {activeCanteen ? (
        <View style={styles.activeInfoCard}>
          <View style={styles.infoIconCircle}>
            <AppIcon name="store" size={19} color={COLORS.inkPrimary} />
          </View>

          <View style={styles.infoBody}>
            <Text style={styles.infoTitle}>{activeCanteen.name}</Text>
            <Text style={styles.infoSub}>Pengurus: {activeCanteen.pic}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.infoMeta}>
                Antar {activeCanteen.dropSchedule}
              </Text>
              <Text style={styles.infoMeta}>{activeCanteen.phone}</Text>
            </View>
            {activeDebt > 0 ? (
              <Text style={styles.debtNote}>
                Piutang berjalan {formatRupiah(activeDebt)}
              </Text>
            ) : null}
          </View>

          <ScalePressable
            scaleTo={0.92}
            onPress={() => onContactWa && onContactWa(activeCanteen)}
            accessibilityLabel={`Hubungi WhatsApp ${activeCanteen.pic}`}
          >
            <View style={styles.waBtn}>
              <AppIcon
                name="message-circle"
                size={15}
                color={COLORS.inkPrimary}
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
    marginTop: 8,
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
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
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
    paddingBottom: 2,
  },
  chipsRow: {
    paddingLeft: SPACING.base,
    paddingRight: SPACING.xl,
    gap: 6,
    paddingBottom: 4,
  },
  chip: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.charcoal,
    borderColor: COLORS.charcoal,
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
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  infoIconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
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
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 1,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 10,
    rowGap: 2,
    marginTop: 2,
  },
  infoMeta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  debtNote: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  waBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  waBtnText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
});
