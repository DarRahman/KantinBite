import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { SnackThumbnail } from './SnackThumbnail';
import { ScalePressable } from './UiPrimitives';

const STUDIO_PRESETS = [
  { key: 'risoles_rogout', label: 'Risol' },
  { key: 'pastel_sayur', label: 'Pastel' },
  { key: 'dadar_gulung', label: 'Dadar' },
  { key: 'lemper_ayam', label: 'Lemper' },
  { key: 'klepon_pandan', label: 'Klepon' },
  { key: 'donat_kentang', label: 'Donat' },
  { key: 'tahu_isi', label: 'Tahu Isi' },
  { key: 'bolu_kukus', label: 'Bolu' },
  { key: 'aneka_gorengan', label: 'Gorengan' },
  { key: 'aneka_kue', label: 'Kue Basah' },
];

/**
 * RecipeVisualPicker — Pemilihan foto asli dari HP atau 10 foto studio jajanan seragam (#F5F4F1).
 */
export const RecipeVisualPicker = ({
  selectedIcon,
  customImageUri,
  onSelectPreset,
  onPickGallery,
  onClearCustomPhoto,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.previewRow}>
        <SnackThumbnail
          icon={selectedIcon}
          customImageUri={customImageUri}
          size={76}
          borderRadius={20}
        />

        <View style={styles.previewActions}>
          <Text style={styles.title}>Foto Kue</Text>
          <Text style={styles.subtitle}>
            Pakai foto HP atau galeri studio
          </Text>

          <View style={styles.btnRow}>
            <ScalePressable
              scaleTo={0.95}
              onPress={onPickGallery}
              accessibilityLabel="Unggah foto kue dari HP"
            >
              <View style={styles.uploadBtn}>
                <AppIcon name="camera" size={15} color={COLORS.inkInverse} />
                <Text style={styles.uploadBtnText}>
                  {customImageUri ? 'Ganti Foto' : 'Pilih Foto HP'}
                </Text>
              </View>
            </ScalePressable>

            {customImageUri ? (
              <ScalePressable
                scaleTo={0.95}
                onPress={onClearCustomPhoto}
                accessibilityLabel="Hapus foto kustom"
              >
                <View style={styles.clearBtn}>
                  <AppIcon name="trash" size={14} color={COLORS.accentDanger} />
                  <Text style={styles.clearBtnText}>Hapus</Text>
                </View>
              </ScalePressable>
            ) : null}
          </View>
        </View>
      </View>

      <Text style={styles.presetHeading}>Galeri foto studio (10 pilihan)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.presetsScroll}
        contentContainerStyle={styles.presetsRow}
      >
        {STUDIO_PRESETS.map((preset) => {
          const active = !customImageUri && selectedIcon === preset.key;
          return (
            <ScalePressable
              key={preset.key}
              scaleTo={0.94}
              onPress={() => onSelectPreset && onSelectPreset(preset.key)}
              accessibilityLabel={`Pilih visual ${preset.label}`}
            >
              <View style={[styles.presetItem, active && styles.presetItemActive]}>
                <SnackThumbnail
                  icon={preset.key}
                  size={46}
                  borderRadius={12}
                />
                <Text
                  style={[
                    styles.presetLabel,
                    active && styles.presetLabelActive,
                  ]}
                >
                  {preset.label}
                </Text>
              </View>
            </ScalePressable>
          );
        })}
      </ScrollView>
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
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  previewActions: {
    flex: 1,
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
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  uploadBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  uploadBtnText: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  clearBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  clearBtnText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
  },
  presetHeading: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 14,
    marginBottom: 10,
  },
  presetsScroll: {
    marginHorizontal: -16,
  },
  presetsRow: {
    paddingLeft: 16,
    paddingRight: 24,
    gap: 8,
  },
  presetItem: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCanvas,
    minWidth: 68,
  },
  presetItemActive: {
    backgroundColor: COLORS.accentPandan,
  },
  presetLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    marginTop: 5,
  },
  presetLabelActive: {
    color: COLORS.inkInverse,
  },
});
