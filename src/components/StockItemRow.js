import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, FONT, RADIUS } from '../theme/tokens';
import { sanitizeDecimalInput } from '../utils/formatters';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

/**
 * StockItemRow — Baris bahan baku dapur dengan bar kapasitas, status Aman/Menipis,
 * tombol update cepat -1/+1, dan input ketik manual (number-pad).
 */
export const StockItemRow = ({
  item,
  isLast = false,
  onUpdateQty,
  onDelete,
}) => {
  const numQty = Math.max(0, Number(item.numQty) || 0);
  const minNum = Math.max(0.1, Number(item.minNum) || 1);
  const isCritical = item.status === 'critical' || numQty <= minNum;
  const pct = Math.min(
    100,
    Math.max(6, Math.round((numQty / (minNum * 2.5)) * 100))
  );

  const [draft, setDraft] = useState(String(numQty));

  useEffect(() => {
    setDraft((prev) => {
      if (prev.endsWith('.') && parseFloat(prev) === numQty) return prev;
      return String(numQty);
    });
  }, [numQty]);

  const commitValue = (val) => {
    const clean = Math.max(0, Math.round(val * 10) / 10);
    onUpdateQty && onUpdateQty(item.id, clean);
  };

  const handleTextChange = (raw) => {
    const cleaned = sanitizeDecimalInput(raw, 1, 4);
    setDraft(cleaned);
    if (cleaned === '') {
      commitValue(0);
      return;
    }
    if (cleaned.endsWith('.')) {
      const base = parseFloat(cleaned);
      if (!isNaN(base) && base !== numQty) {
        commitValue(base);
      }
      return;
    }
    const parsed = parseFloat(cleaned);
    if (!isNaN(parsed)) {
      commitValue(parsed);
    }
  };

  const handleBlur = () => {
    const parsed = parseFloat(draft);
    const safe = isNaN(parsed) ? 0 : Math.max(0, Math.round(parsed * 10) / 10);
    setDraft(String(safe));
    if (safe !== numQty) {
      commitValue(safe);
    }
  };

  return (
    <View style={[styles.row, !isLast && styles.divider]}>
      <View style={styles.topRow}>
        <View style={styles.iconCircle}>
          <AppIcon name="package" size={18} color={COLORS.inkPrimary} />
        </View>

        <View style={styles.infoWrap}>
          <Text style={styles.name}>
            {item.name}
          </Text>
          <Text style={styles.meta}>
            {item.category || 'Bahan Dapur'} (Min {item.minNum} {item.unit})
          </Text>
        </View>

        <Text
          style={[
            styles.statusText,
            { color: isCritical ? COLORS.accentDanger : COLORS.accentEmerald },
          ]}
        >
          {isCritical ? 'Menipis' : 'Aman'}
        </Text>

        {onDelete ? (
          <TouchableOpacity
            onPress={() => onDelete(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.delBtn}
            accessibilityLabel={`Hapus ${item.name}`}
          >
            <AppIcon name="trash" size={14} color={COLORS.accentDanger} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Bar Kapasitas */}
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            {
              width: `${pct}%`,
              backgroundColor: isCritical
                ? COLORS.accentDanger
                : COLORS.accentEmerald,
            },
          ]}
        />
      </View>

      {/* Baris Stepper -1 / Input Manual Desimal / +1 */}
      <View style={styles.bottomRow}>
        <Text
          style={styles.unitHint}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.88}
        >
          Stok saat ini ({item.unit})
        </Text>

        <View style={styles.stepperWrap}>
          <ScalePressable
            scaleTo={0.9}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 4 }}
            onPress={() => commitValue(Math.max(0, numQty - 1))}
            accessibilityLabel={`Kurangi stok ${item.name}`}
          >
            <View style={styles.stepBtn}>
              <AppIcon name="minus" size={15} strokeWidth={2.2} color={COLORS.inkPrimary} />
            </View>
          </ScalePressable>

          <TextInput
            value={draft}
            onChangeText={handleTextChange}
            onBlur={handleBlur}
            keyboardType="decimal-pad"
            inputMode="decimal"
            returnKeyType="done"
            selectTextOnFocus
            maxLength={6}
            accessibilityLabel={`Jumlah stok ${item.name}`}
            style={[
              styles.stepInput,
              isCritical && { color: COLORS.accentDanger },
            ]}
          />

          <ScalePressable
            scaleTo={0.9}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 6 }}
            onPress={() => commitValue(numQty + 1)}
            accessibilityLabel={`Tambah stok ${item.name}`}
          >
            <View style={[styles.stepBtn, styles.stepBtnDark]}>
              <AppIcon name="plus" size={15} strokeWidth={2.2} color={COLORS.inkInverse} />
            </View>
          </ScalePressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingVertical: 14,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoWrap: {
    flex: 1,
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  meta: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  statusText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
  },
  delBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EFEFF3',
    marginTop: 11,
    marginBottom: 11,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  unitHint: {
    flex: 1,
    minWidth: 0,
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 6,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDark: {
    backgroundColor: COLORS.accentPandan,
  },
  stepInput: {
    width: 56,
    height: 36,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.md,
    textAlign: 'center',
    fontFamily: FONT.extraBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontVariant: ['tabular-nums'],
  },
});
