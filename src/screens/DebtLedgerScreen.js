import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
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
import { DebtItemCard } from '../components/DebtItemCard';
import { EmptyStateView } from '../components/UiPrimitives';
import { getDebts, settleDebtRecord } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

const formatWaNumber = (rawPhone) => {
  const digits = String(rawPhone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
};

export const DebtLedgerScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [debts, setDebts] = useState([]);
  const [bannerMsg, setBannerMsg] = useState('');

  const loadData = useCallback(async () => {
    const list = await getDebts();
    setDebts(Array.isArray(list) ? list : []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const { totalDebt, canteenCount } = useMemo(() => {
    let sum = 0;
    const unique = new Set();
    for (const d of debts) {
      sum += Math.round(Number(d.amount) || 0);
      unique.add(d.canteenId || d.canteenName);
    }
    return { totalDebt: sum, canteenCount: unique.size };
  }, [debts]);

  const handleRemindWa = useCallback(async (debt) => {
    const phone = formatWaNumber(debt.phone);
    if (!phone) {
      Alert.alert('Nomor WA kosong', 'Nomor WhatsApp pengurus kantin belum tersedia.');
      return;
    }
    const text = encodeURIComponent(
      `Halo ${debt.pic}, salam hangat dari Dapur Berkah Bunda. Mohon izin mengingatkan setoran titipan kue di ${debt.canteenName} (${debt.items}) sebesar ${formatRupiah(
        debt.amount
      )}. Terima kasih banyak.`
    );
    const url = `https://wa.me/${phone}?text=${text}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Gagal membuka WhatsApp', 'Pastikan aplikasi WhatsApp terpasang di HP Anda.');
    }
  }, []);

  const handleSettleDebt = useCallback((debt) => {
    Alert.alert(
      'Tandai Piutang Lunas?',
      `Konfirmasi setoran tunai dari ${debt.canteenName} sebesar ${formatRupiah(
        debt.amount
      )} sudah diterima? Uang otomatis masuk ke Kas di Laci.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Sudah Diterima',
          onPress: async () => {
            const updated = await settleDebtRecord(debt.id);
            setDebts(Array.isArray(updated) ? updated : []);
            setBannerMsg(
              `Pelunasan +${formatRupiah(debt.amount)} dari ${debt.canteenName} masuk ke Kas di Laci.`
            );
          },
        },
      ]
    );
  }, []);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Buku Piutang"
        subtitle="Tagihan setoran kantin tertunda"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
      >
        {/* Banner Konfirmasi Pelunasan */}
        {bannerMsg ? (
          <View style={styles.successBanner}>
            <AppIcon name="check-circle" size={17} color={COLORS.accentEmerald} />
            <Text style={styles.successText}>{bannerMsg}</Text>
          </View>
        ) : null}

        {/* 2 Kartu Ringkasan Piutang */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileRose }]}>
            <Text style={styles.summaryLabel}>Total Piutang</Text>
            <Text
              style={[
                styles.summaryValue,
                { color: totalDebt > 0 ? COLORS.accentDanger : COLORS.accentEmerald },
              ]}
            >
              {formatRupiah(totalDebt)}
            </Text>
            <Text style={styles.summaryHint}>
              {totalDebt > 0 ? 'Belum disetor kantin' : 'Tidak ada tertunda'}
            </Text>
          </View>

          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileLilac }]}>
            <Text style={styles.summaryLabel}>Gerai Belum Setor</Text>
            <Text style={styles.summaryValue}>{canteenCount} kantin</Text>
            <Text style={styles.summaryHint}>
              {debts.length > 0 ? `${debts.length} nota aktif` : 'Semua lancar'}
            </Text>
          </View>
        </View>

        {/* Daftar Piutang atau State Lunas Bersih */}
        {debts.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptyLedger}
            title="Semua Piutang Lunas"
            description="Mantap! Seluruh setoran titipan dari mitra kantin sudah diterima dan masuk ke Uang Kas di Laci."
            actionLabel="Kembali ke Beranda"
            onAction={() => navigation.navigate('Dashboard')}
          />
        ) : (
          <View style={styles.listWrap}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Daftar Tagihan Aktif</Text>
              <Text style={styles.sectionCount}>{debts.length} nota</Text>
            </View>

            {debts.map((debt) => (
              <DebtItemCard
                key={debt.id}
                debt={debt}
                onRemindWa={handleRemindWa}
                onSettle={handleSettleDebt}
              />
            ))}
          </View>
        )}
      </ScrollView>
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
  successBanner: {
    backgroundColor: COLORS.tileSage,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  successText: {
    flex: 1,
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryTile: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: 15,
  },
  summaryLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  summaryValue: {
    fontFamily: FONT.extraBold,
    fontSize: 19,
    lineHeight: 25,
    color: COLORS.inkPrimary,
    marginTop: 5,
    fontVariant: ['tabular-nums'],
  },
  summaryHint: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  listWrap: {
    gap: 12,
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
