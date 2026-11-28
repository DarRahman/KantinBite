import React from 'react';
import { View, Text, Image, Switch, StyleSheet } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOWS } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { ScalePressable } from './UiPrimitives';

const getInitials = (name = 'Dapur Bunda') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

/**
 * SettingsProfileCard — Kartu identitas dapur/toko aktif di bagian atas Pengaturan.
 * Mendukung logo foto toko pilihan sendiri atau monogram Charcoal bawaan.
 */
export const SettingsProfileCard = ({ profile, onEditProfile }) => {
  const biz = profile?.businessName || 'Dapur Kue';
  const owner = profile?.ownerName || 'Pemilik Toko';
  const phone = profile?.phone || 'Belum diisi';
  const address = profile?.address || 'Belum diisi';

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        {profile?.logoUri ? (
          <Image
            source={{ uri: profile.logoUri }}
            style={styles.avatarImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(biz)}</Text>
          </View>
        )}

        <View style={styles.identity}>
          <View style={styles.nameRow}>
            <Text style={styles.bizName} numberOfLines={1}>
              {biz}
            </Text>
            {profile?.isDemoMode ? (
              <View style={styles.demoBadge}>
                <Text style={styles.demoBadgeText}>Mode Demo</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.ownerName} numberOfLines={1}>
            {owner}
          </Text>
        </View>

        <ScalePressable
          scaleTo={0.95}
          onPress={onEditProfile}
          accessibilityLabel="Ubah profil dapur"
        >
          <View style={styles.editPill}>
            <Text style={styles.editPillText}>Ubah</Text>
          </View>
        </ScalePressable>
      </View>

      <View style={styles.divider} />

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <AppIcon name="message-circle" size={14} color={COLORS.inkSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {phone}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <AppIcon name="store" size={14} color={COLORS.inkSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {address}
          </Text>
        </View>
      </View>
    </View>
  );
};

/**
 * SettingsMenuRow — Baris menu pengaturan monokrom bersih ala aplikasi POS komersial.
 */
export const SettingsMenuRow = ({
  icon,
  title,
  subtitle,
  rightBadgeText,
  danger = false,
  onPress,
  showDivider = true,
}) => (
  <View>
    <ScalePressable
      scaleTo={0.985}
      onPress={onPress}
      accessibilityLabel={title}
    >
      <View style={styles.row}>
        <View style={styles.rowIconWrap}>
          <AppIcon
            name={icon}
            size={18}
            color={danger ? COLORS.accentDanger : COLORS.charcoal}
          />
        </View>
        <View style={styles.rowBody}>
          <Text
            style={[styles.rowTitle, danger && styles.rowTitleDanger]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.rowSub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rightBadgeText ? (
          <View style={styles.rightBadge}>
            <Text style={styles.rightBadgeText}>{rightBadgeText}</Text>
          </View>
        ) : null}
        <AppIcon name="chevron-right" size={17} color={COLORS.inkMuted} />
      </View>
    </ScalePressable>
    {showDivider ? <View style={styles.rowDivider} /> : null}
  </View>
);

/**
 * SettingsSwitchRow — Baris pengaturan langsung dengan sakelar (Switch) aktif Charcoal.
 */
export const SettingsSwitchRow = ({
  icon,
  title,
  subtitle,
  value,
  onValueChange,
  showDivider = true,
}) => (
  <View>
    <View style={styles.row}>
      <View style={styles.rowIconWrap}>
        <AppIcon name={icon} size={18} color={COLORS.charcoal} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.rowSub} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Switch
        value={Boolean(value)}
        onValueChange={onValueChange}
        trackColor={{ false: '#E2E2E6', true: COLORS.charcoal }}
        thumbColor={COLORS.bgPure}
        accessibilityLabel={title}
      />
    </View>
    {showDivider ? <View style={styles.rowDivider} /> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: 16,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
  },
  avatarText: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 22,
    color: COLORS.inkInverse,
  },
  identity: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bizName: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.inkPrimary,
    flexShrink: 1,
  },
  demoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tileSand,
  },
  demoBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkPrimary,
  },
  ownerName: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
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
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 14,
  },
  metaGrid: {
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 62,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  rowIconWrap: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  rowTitleDanger: {
    color: COLORS.accentDanger,
  },
  rowSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  rightBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
  },
  rightBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginLeft: 66,
  },
});
