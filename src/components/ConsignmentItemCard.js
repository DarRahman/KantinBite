import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable } from './UiPrimitives';

/**
 * ConsignmentItemCard — Baris 1 jenis kue dalam sesi titipan multi-kue kantin.
 * Mendukung mode Antar Pagi (atur titip -5/+5) dan Rekap Sore (atur titip & retur -1/+1).
 */
export const ConsignmentItemCard = ({
  item,
  mode = 'morning',
  canRemove = false,
  onChangeInitial,
  onChangeReturn,
  onRemove,
}) => {
  const initQty = Math.max(0, Number(item.initialQty) || 0);
  const retQty = Math.min(initQty, Math.max(0, Number(item.returnQty) || 0));
  const soldQty = Math.max(0, initQty - retQty);
  const unitNet = Number(item.unitNetPrice) || 1000;
  const subtotal = Math.round(soldQty * unitNet);
  const estMorning = Math.round(initQty * unitNet);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <SnackThumbnail
          icon={item.icon || 'risoles_rogout'}
          customImageUri={item.customImageUri}
          size={48}
          borderRadius={14}
        />
        <View style={styles.titleWrap}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.netPrice}>
            Setor bersih {formatRupiah(unitNet)}/pcs
          </Text>
        </View>
        {canRemove ? (
          <TouchableOpacity
            onPress={onRemove}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.removeBtn}
            accessibilityLabel={`Hapus ${item.name}`}
          >
            <AppIcon name="x" size={16} color={COLORS.inkSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.controlBox}>
          <Text style={styles.controlLabel}>Titip Pagi</Text>
          <View style={styles.stepperRow}>
            <ScalePressable
              scaleTo={0.9}
              onPress={() => onChangeInitial(Math.max(0, initQty - 5))}
              accessibilityLabel={`Kurangi titip ${item.name}`}
            >
              <View style={styles.stepBtn}>
                <AppIcon name="minus" size={15} color={COLORS.inkPrimary} />
              </View>
            </ScalePressable>
            <Text style={styles.stepVal}>{initQty}</Text>
            <ScalePressable
              scaleTo={0.9}
              onPress={() => onChangeInitial(initQty + 5)}
              accessibilityLabel={`Tambah titip ${item.name}`}
            >
              <View style={[styles.stepBtn, styles.stepBtnDark]}>
                <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
              </View>
            </ScalePressable>
          </View>
        </View>

        {mode === 'afternoon' ? (
          <View style={styles.controlBox}>
            <Text style={styles.controlLabel}>Sisa Retur</Text>
            <View style={styles.stepperRow}>
              <ScalePressable
                scaleTo={0.9}
                onPress={() => onChangeReturn(Math.max(0, retQty - 1))}
                accessibilityLabel={`Kurangi retur ${item.name}`}
              >
                <View style={styles.stepBtn}>
                  <AppIcon name="minus" size={15} color={COLORS.inkPrimary} />
                </View>
              </ScalePressable>
              <Text
                style={[
                  styles.stepVal,
                  retQty > 0 && { color: COLORS.accentDanger },
                ]}
              >
                {retQty}
              </Text>
              <ScalePressable
                scaleTo={0.9}
                onPress={() => onChangeReturn(Math.min(initQty, retQty + 1))}
                accessibilityLabel={`Tambah retur ${item.name}`}
              >
                <View style={[styles.stepBtn, styles.stepBtnDark]}>
                  <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
                </View>
              </ScalePressable>
            </View>
          </View>
        ) : (
          <View style={styles.estBox}>
            <Text style={styles.controlLabel}>Perkiraan Setor</Text>
            <Text style={styles.estVal}>{formatRupiah(estMorning)}</Text>
          </View>
        )}
      </View>

      {mode === 'afternoon' ? (
        <View style={styles.footerRow}>
          <Text style={styles.soldText}>Laku {soldQty} pcs</Text>
          <Text style={styles.subtotalText}>{formatRupiah(subtotal)}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 14,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 12,
  },
  titleWrap: {
    flex: 1,
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  netPrice: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  controlBox: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  estBox: {
    flex: 1,
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginBottom: 8,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 2,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDark: {
    backgroundColor: COLORS.charcoal,
  },
  stepVal: {
    fontFamily: FONT.extraBold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  estVal: {
    fontFamily: FONT.extraBold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 10,
    marginTop: 12,
  },
  soldText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  subtotalText: {
    fontFamily: FONT.extraBold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
  },
});
