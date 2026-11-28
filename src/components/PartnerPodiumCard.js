import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { ScalePressable } from './UiPrimitives';

/**
 * PartnerPodiumCard — Podium 3 Kantin Terlaris berbasis data titipan nyata.
 * Hanya merangking mitra yang sudah punya catatan titipan; nol angka palsu.
 */
export const PartnerPodiumCard = ({ rankedPartners = [], onSelectPartner }) => {
  const qualified = (rankedPartners || []).filter(
    (p) => p && p.hasHistory && p.realDropped > 0
  );

  if (qualified.length === 0) return null;

  const sorted = [...qualified]
    .sort((a, b) => {
      if (b.realAbsorption !== a.realAbsorption) {
        return b.realAbsorption - a.realAbsorption;
      }
      return b.realSold - a.realSold;
    })
    .slice(0, 3);

  const ordered =
    sorted.length === 3
      ? [
          { rank: 2, item: sorted[1] },
          { rank: 1, item: sorted[0] },
          { rank: 3, item: sorted[2] },
        ]
      : sorted.map((item, idx) => ({ rank: idx + 1, item }));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Podium Kantin Terlaris</Text>
      <Text style={styles.subtitle}>Urutan serapan kue dari catatan titipan nyata</Text>

      <View style={styles.podiumRow}>
        {ordered.map(({ rank, item }) => {
          const isFirst = rank === 1;
          return (
            <ScalePressable
              key={item.id}
              scaleTo={0.96}
              onPress={() => onSelectPartner && onSelectPartner(item)}
              style={styles.colWrap}
              accessibilityLabel={`Peringkat ${rank} ${item.name}`}
            >
              <View
                style={[
                  styles.slot,
                  isFirst ? styles.slotFirst : styles.slotSide,
                ]}
              >
                <View
                  style={[
                    styles.rankBadge,
                    isFirst ? styles.rankBadgeFirst : styles.rankBadgeSide,
                  ]}
                >
                  <Text
                    style={[
                      styles.rankText,
                      isFirst ? styles.rankTextFirst : styles.rankTextSide,
                    ]}
                  >
                    #{rank}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.pctText,
                    isFirst && { color: COLORS.inkInverse },
                  ]}
                  numberOfLines={1}
                >
                  {item.realAbsorption}%
                </Text>

                <Text
                  style={[
                    styles.nameText,
                    isFirst && { color: COLORS.inkInverse },
                  ]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>

                <Text
                  style={[
                    styles.avgText,
                    isFirst && { color: '#D1D5DB' },
                  ]}
                  numberOfLines={1}
                >
                  {item.realSold}/{item.realDropped} pcs
                </Text>
              </View>
            </ScalePressable>
          );
        })}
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
  title: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  subtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  colWrap: {
    flex: 1,
  },
  slot: {
    borderRadius: RADIUS.lg,
    paddingHorizontal: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotFirst: {
    backgroundColor: COLORS.charcoal,
    minHeight: 138,
  },
  slotSide: {
    backgroundColor: COLORS.bgCanvas,
    minHeight: 118,
  },
  rankBadge: {
    minWidth: 30,
    height: 24,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  rankBadgeFirst: {
    backgroundColor: COLORS.charcoalSoft,
  },
  rankBadgeSide: {
    backgroundColor: COLORS.bgPure,
  },
  rankText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  rankTextFirst: {
    color: COLORS.inkInverse,
  },
  rankTextSide: {
    color: COLORS.inkPrimary,
  },
  pctText: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 23,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  nameText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    textAlign: 'center',
    marginTop: 4,
  },
  avgText: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
});
