import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const getInitials = (name) => {
  const words = String(name || 'DB')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return (words[0] || 'DB').slice(0, 2).toUpperCase();
};

/**
 * SettingsProfileCard — Kartu profil dapur bersih dengan tombol Ubah Profil.
 */
export const SettingsProfileCard = ({ profile, onEdit }) => (
  <View style={styles.profileCard}>
    <View style={styles.profileTop}>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarText}>
          {getInitials(profile?.businessName)}
        </Text>
      </View>

      <View style={styles.profileInfo}>
        <Text style={styles.bizName} numberOfLines={1}>
          {profile?.businessName || 'Dapur Berkah Bunda'}
        </Text>
        <Text style={styles.ownerName} numberOfLines={1}>
          Pemilik: {profile?.ownerName || 'Bunda Sumiati'}
        </Text>
      </View>

      <ScalePressable
        scaleTo={0.95}
        onPress={onEdit}
        accessibilityLabel="Ubah profil dapur"
      >
        <View style={styles.editPill}>
          <Text style={styles.editPillText}>Ubah</Text>
        </View>
      </ScalePressable>
    </View>

    <View style={styles.profileMetaBox}>
      <Text style={styles.profileMetaLine} numberOfLines={1}>
        Telepon: {profile?.phone || '-'}
      </Text>
      <Text style={styles.profileMetaLine} numberOfLines={1}>
        Alamat: {profile?.address || '-'}
      </Text>
    </View>
  </View>
);

/**
 * SettingsMenuRow — Baris menu pengaturan dengan ikon garis monokrom Charcoal di wadah #F3F3F5.
 */
export const SettingsMenuRow = ({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
  isLast = false,
}) => (
  <ScalePressable
    scaleTo={0.985}
    onPress={onPress}
    accessibilityLabel={title}
  >
    <View style={[styles.menuRow, !isLast && styles.menuDivider]}>
      <View style={styles.menuIconCircle}>
        <AppIcon
          name={icon}
          size={18}
          color={danger ? COLORS.accentDanger : COLORS.inkPrimary}
        />
      </View>

      <View style={styles.menuTextWrap}>
        <Text
          style={[styles.menuTitle, danger && { color: COLORS.accentDanger }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text style={styles.menuSub} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <AppIcon
        name="chevron-right"
        size={17}
        color={danger ? COLORS.accentDanger : COLORS.inkMuted}
      />
    </View>
  </ScalePressable>
);

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 16,
    ...SHADOWS.card,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONT.extraBold,
    fontSize: 16,
    lineHeight: 20,
    color: COLORS.inkInverse,
  },
  profileInfo: {
    flex: 1,
  },
  bizName: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.inkPrimary,
  },
  ownerName: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  editPill: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editPillText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
  },
  profileMetaBox: {
    marginTop: 12,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 3,
  },
  profileMetaLine: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
    minHeight: 56,
  },
  menuDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  menuIconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  menuSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
});
