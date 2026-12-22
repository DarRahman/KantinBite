import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';
import { triggerLightHaptic } from '../utils/haptics';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable } from './UiPrimitives';

/**
 * Stepper angka dengan tombol -1 / +1 dan input manual langsung lewat number-pad.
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
        onPress={() => {
          triggerLightHaptic();
          onChangeValue(Math.max(0, value - 1));
        }}
        accessibilityLabel={minusLabel}
      >
        <View style={styles.stepBtn}>
          <AppIcon name="minus" size={15} color={COLORS.inkPrimary} />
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
        onPress={() => {
          triggerLightHaptic();
          onChangeValue(Math.min(max, value + 1));
        }}
        accessibilityLabel={plusLabel}
      >
        <View style={[styles.stepBtn, styles.stepBtnDark]}>
          <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
        </View>
      </ScalePressable>
    </View>
  );
};

/**
 * ConsignmentItemCard — Baris 1 jenis kue dalam sesi titipan multi-kue kantin.
 * Stepper -1/+1 + ketik manual langsung (number-pad) untuk Titip Pagi maupun Sisa Retur.
 */
export const ConsignmentItemCard = ({
  item,
  mode = 'morning',
  canRemove = false,
  showDivider = true,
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
    <View style={[styles.card, showDivider && styles.cardDivider]}>
      <View style={styles.topRow}>
        <SnackThumbnail
          icon={item.icon || 'risoles_rogout'}
          customImageUri={item.customImageUri}
          size={46}
          borderRadius={13}
        />
        <View style={styles.titleWrap}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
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

        {mode === 'afternoon' ? (
          <View style={styles.controlBox}>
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
          <View style={styles.estBox}>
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
    paddingVertical: 14,
  },
  cardDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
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
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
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
    gap: 4,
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
    backgroundColor: COLORS.accentPandan,
  },
  stepInput: {
    flex: 1,
    minWidth: 38,
    minHeight: 36,
    backgroundColor: COLORS.bgPure,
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
    paddingTop: 9,
    marginTop: 2,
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
