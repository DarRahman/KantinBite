import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

export const PartnerListCard = ({
  partner,
  onEdit,
  onDelete,
  onOpenWa,
  onOpenConsignment,
}) => {
  const debtVal = Math.round(Number(partner.debt) || 0);
  const hasDebt = debtVal > 0;

  return (
    <View style={styles.partnerCard}>
      <View style={styles.partnerTop}>
        <View style={styles.iconCircle}>
          <AppIcon name="store" size={19} color={COLORS.inkPrimary} />
        </View>

        <View style={styles.partnerInfo}>
          <Text style={styles.partnerName}>{partner.name}</Text>
          <Text style={styles.partnerPic} numberOfLines={1}>
            Pengurus: {partner.pic}
          </Text>
        </View>

        <View style={styles.topActionIcons}>
          <ScalePressable
            scaleTo={0.9}
            hitSlop={6}
            onPress={() => onEdit(partner)}
            accessibilityLabel={`Ubah ${partner.name}`}
          >
            <View style={styles.smallIconBtn}>
              <AppIcon name="settings" size={15} color={COLORS.inkPrimary} />
            </View>
          </ScalePressable>
          <ScalePressable
            scaleTo={0.9}
            hitSlop={6}
            onPress={() => onDelete(partner)}
            accessibilityLabel={`Hapus ${partner.name}`}
          >
            <View style={styles.smallIconBtn}>
              <AppIcon name="trash" size={15} color={COLORS.accentDanger} />
            </View>
          </ScalePressable>
        </View>
      </View>

      <View style={styles.metaBox}>
        <View style={styles.metaRow}>
          <Text style={styles.metaLine} numberOfLines={1}>
            Lokasi: {partner.address || 'Area Kantin Mitra'}
          </Text>
          <Text
            style={[
              styles.statusText,
              {
                color: hasDebt
                  ? COLORS.accentDanger
                  : partner.hasHistory
                  ? COLORS.accentEmerald
                  : COLORS.inkSecondary,
              },
            ]}
          >
            {hasDebt
              ? `Piutang ${formatRupiah(debtVal)}`
              : partner.hasHistory
              ? `Serapan ${partner.realAbsorption}%`
              : 'Belum ada setoran'}
          </Text>
        </View>
        <Text style={styles.metaLine} numberOfLines={1}>
          Antar {partner.dropSchedule || '06:30 Pagi'} (Pot.{' '}
          {formatRupiah(partner.fee ?? 300)}/pcs)
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <ScalePressable
          scaleTo={0.96}
          onPress={() => onOpenWa(partner)}
          style={styles.actionWrap}
          accessibilityLabel={`Hubungi WhatsApp ${partner.pic}`}
        >
          <View style={styles.waBtn}>
            <AppIcon name="message-circle" size={15} color={COLORS.inkPrimary} />
            <Text style={styles.waBtnText}>Hubungi WA</Text>
          </View>
        </ScalePressable>

        <ScalePressable
          scaleTo={0.96}
          onPress={() => onOpenConsignment(partner)}
          style={styles.actionWrap}
          accessibilityLabel={`Catat titipan ${partner.name}`}
        >
          <View style={styles.dropBtn}>
            <Text style={styles.dropBtnText}>Catat Titipan</Text>
            <AppIcon name="chevron-right" size={15} color={COLORS.inkInverse} />
          </View>
        </ScalePressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  partnerCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 15,
    ...SHADOWS.card,
  },
  partnerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  partnerPic: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  topActionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallIconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaBox: {
    marginTop: 11,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  metaLine: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  statusText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionWrap: {
    flex: 1,
  },
  waBtn: {
    minHeight: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  waBtnText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkPrimary,
  },
  dropBtn: {
    minHeight: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 10,
  },
  dropBtnText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
});
