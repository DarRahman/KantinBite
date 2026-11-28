import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Linking,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EDITORIAL_ASSETS } from '../assets';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { PartnerAddModal } from '../components/PartnerAddModal';
import { PartnerPodiumCard } from '../components/PartnerPodiumCard';
import { EmptyStateView, ScalePressable } from '../components/UiPrimitives';
import { addCanteen, getCanteens } from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

const formatWaNumber = (rawPhone) => {
  const digits = String(rawPhone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
};

export const PartnerDirectoryScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [canteens, setCanteens] = useState([]);
  const [addVisible, setAddVisible] = useState(false);

  const loadData = useCallback(async () => {
    const list = await getCanteens();
    setCanteens(Array.isArray(list) ? list : []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleAddPartner = useCallback(async (payload) => {
    const updated = await addCanteen(payload);
    setCanteens(Array.isArray(updated) ? updated : []);
  }, []);

  const handleOpenWa = useCallback(async (partner) => {
    const phone = formatWaNumber(partner.phone);
    if (!phone) {
      Alert.alert('Nomor WA kosong', 'Nomor WhatsApp pengurus kantin belum diisi.');
      return;
    }
    const text = encodeURIComponent(
      `Halo ${partner.pic}, salam dari Dapur Berkah Bunda. Mau konfirmasi titipan kue untuk ${partner.name} hari ini.`
    );
    const url = `https://wa.me/${phone}?text=${text}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Gagal membuka WhatsApp', 'Pastikan aplikasi WhatsApp terpasang di HP Anda.');
    }
  }, []);

  const handleOpenConsignment = useCallback(
    (partner) => {
      navigation.navigate('Consignment', { canteenId: partner.id });
    },
    [navigation]
  );

  const addAction = (
    <ScalePressable
      scaleTo={0.95}
      onPress={() => setAddVisible(true)}
      accessibilityLabel="Tambah mitra kantin baru"
    >
      <View style={styles.headerActionPill}>
        <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
        <Text style={styles.headerActionText}>Mitra</Text>
      </View>
    </ScalePressable>
  );

  return (
    <View style={styles.root}>
      <AppHeader
        title="Mitra Kantin"
        subtitle="Daftar gerai, pengurus & serapan kue"
        onBack={() => navigation.goBack()}
        rightAction={addAction}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
      >
        {/* Kartu Hero Editorial Putih Murni */}
        <View style={styles.heroCard}>
          <Image
            source={EDITORIAL_ASSETS.partnerHandshake}
            style={styles.heroImage}
            resizeMode="contain"
            accessibilityLabel="Ilustrasi kerja sama mitra kantin"
          />
          <Text style={styles.heroTitle}>Jaringan Mitra Kantin</Text>
          <Text style={styles.heroSub}>
            {canteens.length} gerai aktif siap menerima titipan pagi setiap hari
          </Text>
        </View>

        {/* Podium 3 Kantin Terlaris */}
        <PartnerPodiumCard
          canteens={canteens}
          onSelectPartner={handleOpenConsignment}
        />

        {/* Daftar Lengkap Mitra Kantin */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daftar Lengkap Gerai</Text>
          <Text style={styles.sectionCount}>{canteens.length} kantin</Text>
        </View>

        {canteens.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.partnerHandshake}
            title="Belum Ada Mitra Kantin"
            description="Tambahkan gerai kantin atau warung tempat Anda menitipkan jajanan setiap pagi."
            actionLabel="Tambah Mitra Baru"
            onAction={() => setAddVisible(true)}
          />
        ) : (
          canteens.map((partner) => {
            const debtVal = Math.round(Number(partner.debt) || 0);
            const hasDebt = debtVal > 0;
            return (
              <ScalePressable
                key={partner.id}
                scaleTo={0.985}
                onPress={() => handleOpenConsignment(partner)}
                accessibilityLabel={`Buka titip kue di ${partner.name}`}
              >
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

                    <View style={styles.statusCol}>
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: hasDebt
                              ? COLORS.accentDanger
                              : COLORS.accentEmerald,
                          },
                        ]}
                      >
                        {hasDebt ? `Piutang ${formatRupiah(debtVal)}` : 'Setoran Lancar'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaBox}>
                    <Text style={styles.metaLine} numberOfLines={1}>
                      Lokasi: {partner.address || 'Area Kantin Mitra'}
                    </Text>
                    <Text style={styles.metaLine} numberOfLines={1}>
                      Antar {partner.dropSchedule || '06:30 Pagi'} (Pot.{' '}
                      {formatRupiah(partner.fee || 300)}/pcs)
                    </Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <ScalePressable
                      scaleTo={0.96}
                      onPress={() => handleOpenWa(partner)}
                      style={styles.actionWrap}
                      accessibilityLabel={`Hubungi WhatsApp ${partner.pic}`}
                    >
                      <View style={styles.waBtn}>
                        <AppIcon
                          name="message-circle"
                          size={15}
                          color={COLORS.inkPrimary}
                        />
                        <Text style={styles.waBtnText}>Hubungi WA</Text>
                      </View>
                    </ScalePressable>

                    <ScalePressable
                      scaleTo={0.96}
                      onPress={() => handleOpenConsignment(partner)}
                      style={styles.actionWrap}
                      accessibilityLabel={`Catat titipan ${partner.name}`}
                    >
                      <View style={styles.dropBtn}>
                        <Text style={styles.dropBtnText}>Catat Titipan</Text>
                        <AppIcon
                          name="chevron-right"
                          size={15}
                          color={COLORS.inkInverse}
                        />
                      </View>
                    </ScalePressable>
                  </View>
                </View>
              </ScalePressable>
            );
          })
        )}
      </ScrollView>

      <PartnerAddModal
        visible={addVisible}
        onClose={() => setAddVisible(false)}
        onAddPartner={handleAddPartner}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  content: {
    paddingHorizontal: SPACING.base,
    paddingTop: 10,
    gap: 14,
  },
  headerActionPill: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  headerActionText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkInverse,
  },
  heroCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  heroImage: {
    width: 210,
    height: 132,
  },
  heroTitle: {
    fontFamily: FONT.bold,
    fontSize: 17,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    marginTop: 6,
  },
  heroSub: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.inkPrimary,
  },
  sectionCount: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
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
  statusCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  statusText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  metaBox: {
    marginTop: 11,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 3,
  },
  metaLine: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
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
