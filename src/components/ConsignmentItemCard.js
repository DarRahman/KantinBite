import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable } from './UiPrimitives';

/**
 * Stepper angka dengan tombol -1 / +1 Deep Pandan dan input manual langsung lewat number-pad.
 */
const QtyStepperInput = ({
  value,
  max = 9999,
  accentColor = COLORS.inkPrimary,
  onChangeValue,
  minusLabel,
  plusLabel,
  inputLabel,
}) => {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const handleTextChange = (raw) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    setDraft(cleaned);
    if (cleaned === '') {
      onChangeValue(0);
      return;
    }
    const parsed = Math.min(max, Math.max(0, parseInt(cleaned, 10) || 0));
    onChangeValue(parsed);
  };

  const handleBlur = () => {
    const parsed = Math.min(max, Math.max(0, parseInt(draft, 10) || 0));
    setDraft(String(parsed));
    if (parsed !== value) {
      onChangeValue(parsed);
    }
  };

  return (
    <View style={styles.stepperRow}>
      <ScalePressable
        scaleTo={0.9}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 4 }}
        onPress={() => {
          triggerLightHaptic();
          onChangeValue(Math.max(0, value - 1));
        }}
        accessibilityLabel={minusLabel}
      >
        <View style={styles.stepBtnMinus}>
          <AppIcon name="minus" size={15} strokeWidth={2.2} color={COLORS.inkPrimary} />
        </View>
      </ScalePressable>

      <TextInput
        value={draft}
        onChangeText={handleTextChange}
        onBlur={handleBlur}
        keyboardType="number-pad"
        returnKeyType="done"
        selectTextOnFocus
        maxLength={4}
        accessibilityLabel={inputLabel}
        style={[styles.stepInput, { color: accentColor }]}
      />

      <ScalePressable
        scaleTo={0.9}
        hitSlop={{ top: 6, bottom: 6, left: 4, right: 6 }}
        onPress={() => {
          triggerLightHaptic();
          onChangeValue(Math.min(max, value + 1));
        }}
        accessibilityLabel={plusLabel}
      >
        <View style={styles.stepBtnPlus}>
          <AppIcon name="plus" size={15} strokeWidth={2.2} color={COLORS.inkInverse} />
        </View>
      </ScalePressable>
    </View>
  );
};

/**
 * ConsignmentItemCard — Baris 1 jenis kue dalam sesi titipan multi-kue kantin.
 * Stepper pipih langsung di permukaan kartu putih tanpa kotak-dalam-kotak.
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
          size={44}
          borderRadius={13}
        />
        <View style={styles.titleWrap}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.netPrice}>
            Setor {formatRupiah(unitNet)}/pcs
          </Text>
        </View>
        {canRemove ? (
          <TouchableOpacity
            onPress={onRemove}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.removeBtn}
            accessibilityLabel={`Hapus ${item.name}`}
          >
            <AppIcon name="x" size={15} color={COLORS.inkSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.controlCol}>
          <Text style={styles.controlLabel}>Titip Pagi</Text>
          <QtyStepperInput
            value={initQty}
            max={9999}
            accentColor={COLORS.inkPrimary}
            onChangeValue={onChangeInitial}
            minusLabel={`Kurangi titip ${item.name}`}
            plusLabel={`Tambah titip ${item.name}`}
            inputLabel={`Jumlah titip pagi ${item.name}`}
          />
        </View>

        <View style={styles.colDivider} />

        {mode === 'afternoon' ? (
          <View style={styles.controlCol}>
            <Text style={styles.controlLabel}>Sisa Retur</Text>
            <QtyStepperInput
              value={retQty}
              max={initQty}
              accentColor={retQty > 0 ? COLORS.accentDanger : COLORS.inkPrimary}
              onChangeValue={onChangeReturn}
              minusLabel={`Kurangi retur ${item.name}`}
              plusLabel={`Tambah retur ${item.name}`}
              inputLabel={`Jumlah sisa retur ${item.name}`}
            />
          </View>
        ) : (
          <View style={styles.estCol}>
            <Text style={styles.controlLabel}>Nilai Titipan</Text>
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
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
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
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  controlCol: {
    flex: 1,
    alignItems: 'center',
  },
  colDivider: {
    width: 1,
    height: 44,
    backgroundColor: COLORS.borderSubtle,
  },
  estCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginBottom: 6,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 4,
  },
  stepBtnMinus: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPlus: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepInput: {
    flex: 1,
    minWidth: 36,
    minHeight: 38,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.md,
    textAlign: 'center',
    fontFamily: FONT.extraBold,
    fontSize: 15,
    lineHeight: 20,
    paddingVertical: 4,
    paddingHorizontal: 4,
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
    paddingTop: 9,
    marginTop: 10,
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
