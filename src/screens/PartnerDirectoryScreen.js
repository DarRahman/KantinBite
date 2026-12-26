import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Linking,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EDITORIAL_ASSETS } from '../assets';
import { showConfirm, showToast } from '../components/AppFeedback';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { PartnerAddModal } from '../components/PartnerAddModal';
import { PartnerListCard } from '../components/PartnerListCard';
import { PartnerPodiumCard } from '../components/PartnerPodiumCard';
import { EmptyStateView, ScalePressable } from '../components/UiPrimitives';
import {
  addCanteen,
  deleteCanteen,
  getCanteens,
  getConsignment,
  getProfile,
  updateCanteen,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';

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
  const [consignmentMap, setConsignmentMap] = useState({});
  const [profile, setProfile] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);

  const loadData = useCallback(async () => {
    const [list, cons, prof] = await Promise.all([
      getCanteens(),
      getConsignment(),
      getProfile(),
    ]);
    setCanteens(Array.isArray(list) ? list : []);
    setConsignmentMap(cons || {});
    setProfile(prof);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // Hitung statistik serapan nyata dari sesi titipan per mitra (nol angka buatan)
  const enrichedPartners = useMemo(
    () =>
      canteens.map((partner) => {
        const session = consignmentMap[partner.id];
        const dropped = Number(session?.initialQty) || 0;
        const sold = Number(session?.soldQty) || 0;
        const hasHistory = Boolean(session && dropped > 0);
        const realAbsorption = hasHistory
          ? Math.min(100, Math.round((sold / dropped) * 100))
          : 0;
        return {
          ...partner,
          realDropped: dropped,
          realSold: sold,
          realAbsorption,
          hasHistory,
        };
      }),
    [canteens, consignmentMap]
  );

  const handleSavePartner = useCallback(async (payload, partnerId) => {
    const updated = partnerId
      ? await updateCanteen(partnerId, payload)
      : await addCanteen(payload);
    setCanteens(Array.isArray(updated) ? updated : []);
    setEditingPartner(null);
  }, []);

  const handleDeletePartner = useCallback((partner) => {
    showConfirm({
      title: 'Hapus Mitra Kantin?',
      message: `Yakin menghapus "${partner.name}" dari daftar mitra kantin?`,
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
      destructive: true,
      icon: 'trash',
      onConfirm: async () => {
        const updated = await deleteCanteen(partner.id);
        setCanteens(Array.isArray(updated) ? updated : []);
        showToast({
          title: 'Mitra dihapus',
          message: `"${partner.name}" telah dihapus dari daftar mitra.`,
          tone: 'info',
        });
      },
    });
  }, []);

  const handleOpenWa = useCallback(
    async (partner) => {
      const phone = formatWaNumber(partner.phone);
      if (!phone) {
        showToast({
          title: 'Nomor WA kosong',
          message: 'Nomor WhatsApp pengurus kantin belum diisi.',
          tone: 'warning',
        });
        return;
      }
      const shopName = profile?.businessName || 'Dapur Kami';
      const text = encodeURIComponent(
        `Halo ${partner.pic}, salam dari ${shopName}. Mau konfirmasi titipan kue untuk ${partner.name} hari ini.`
      );
      try {
        await Linking.openURL(`https://wa.me/${phone}?text=${text}`);
      } catch {
        showToast({
          title: 'Gagal membuka WhatsApp',
          message: 'Pastikan aplikasi WhatsApp terpasang di HP Anda.',
          tone: 'warning',
        });
      }
    },
    [profile]
  );

  const handleOpenConsignment = useCallback(
    (partner) => {
      navigation.navigate('Consignment', { canteenId: partner.id });
    },
    [navigation]
  );

  const addAction = (
    <ScalePressable
      scaleTo={0.95}
      onPress={() => {
        setEditingPartner(null);
        setModalVisible(true);
      }}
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
        <View style={styles.summaryStrip}>
          <Image
            source={EDITORIAL_ASSETS.partnerHandshake}
            style={styles.stripImage}
            resizeMode="contain"
            accessibilityLabel="Ilustrasi kerja sama mitra kantin"
          />
          <View style={styles.stripBody}>
            <Text style={styles.stripTitle}>
              {canteens.length} Gerai Mitra Aktif
            </Text>
            <Text style={styles.stripSub}>
              Siap menerima titipan pagi setiap hari
            </Text>
          </View>
        </View>

        <PartnerPodiumCard
          rankedPartners={enrichedPartners}
          onSelectPartner={handleOpenConsignment}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daftar Lengkap Gerai</Text>
          <Text style={styles.sectionCount}>{canteens.length} kantin</Text>
        </View>

        {enrichedPartners.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.partnerHandshake}
            title="Belum Ada Mitra Kantin"
            description="Tambahkan gerai kantin atau warung tempat Anda menitipkan jajanan setiap pagi."
            actionLabel="Tambah Mitra Baru"
            onAction={() => {
              setEditingPartner(null);
              setModalVisible(true);
            }}
          />
        ) : (
          enrichedPartners.map((partner) => (
            <PartnerListCard
              key={partner.id}
              partner={partner}
              onEdit={(item) => {
                setEditingPartner(item);
                setModalVisible(true);
              }}
              onDelete={handleDeletePartner}
              onOpenWa={handleOpenWa}
              onOpenConsignment={handleOpenConsignment}
            />
          ))
        )}
      </ScrollView>

      <PartnerAddModal
        visible={modalVisible}
        editingPartner={editingPartner}
        defaultFee={profile?.defaultCanteenCut ?? 300}
        defaultDropSchedule={profile?.defaultDropSchedule || '06:30 Pagi'}
        onClose={() => {
          setModalVisible(false);
          setEditingPartner(null);
        }}
        onSavePartner={handleSavePartner}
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
    paddingTop: 12,
    gap: 14,
  },
  headerActionPill: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  headerActionText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  summaryStrip: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.card,
  },
  stripImage: {
    width: 68,
    height: 52,
  },
  stripBody: {
    flex: 1,
  },
  stripTitle: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  stripSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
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
});
