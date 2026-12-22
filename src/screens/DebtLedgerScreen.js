import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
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
import { DebtAddModal } from '../components/DebtAddModal';
import { DebtItemCard } from '../components/DebtItemCard';
import { SuccessFeedbackOverlay } from '../components/SuccessFeedbackOverlay';
import { EmptyStateView, ScalePressable } from '../components/UiPrimitives';
import {
  addDebtRecord,
  getCanteens,
  getDebts,
  getProfile,
  settleDebtRecord,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { formatRupiah, formatRupiahCompact } from '../utils/formatters';
import { triggerSuccessHaptic } from '../utils/haptics';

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
  const [canteens, setCanteens] = useState([]);
  const [profile, setProfile] = useState(null);
  const [addVisible, setAddVisible] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [settledToast, setSettledToast] = useState('');

  const loadData = useCallback(async () => {
    const [debtList, canteenList, prof] = await Promise.all([
      getDebts(),
      getCanteens(),
      getProfile(),
    ]);
    setDebts(Array.isArray(debtList) ? debtList : []);
    setCanteens(Array.isArray(canteenList) ? canteenList : []);
    setProfile(prof);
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

  const handleAddDebt = useCallback(async (payload) => {
    const updated = await addDebtRecord(payload);
    setDebts(Array.isArray(updated) ? updated : []);
    setBannerMsg(
      `Piutang ${formatRupiah(payload.amount)} untuk ${payload.canteenName} dicatat.`
    );
  }, []);

  const handleRemindWa = useCallback(
    async (debt) => {
      const phone = formatWaNumber(debt.phone);
      if (!phone) {
        showToast({
          title: 'Nomor WA kosong',
          message: 'Nomor WhatsApp pengurus kantin belum tersedia.',
          tone: 'warning',
        });
        return;
      }
      const shopName = profile?.businessName || 'Dapur Kami';
      const text = encodeURIComponent(
        `Halo ${debt.pic}, salam hangat dari ${shopName}. Mohon izin mengingatkan setoran titipan kue di ${debt.canteenName} (${debt.items}) sebesar ${formatRupiah(
          debt.amount
        )}. Terima kasih banyak.`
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

  const executeSettleDebt = useCallback(async (debt) => {
    const updated = await settleDebtRecord(debt.id);
    setDebts(Array.isArray(updated) ? updated : []);
    triggerSuccessHaptic();
    setSettledToast(`${debt.canteenName}, +${formatRupiah(debt.amount)}`);
    setBannerMsg(
      `Pelunasan +${formatRupiah(debt.amount)} dari ${debt.canteenName} masuk ke Kas di Laci.`
    );
  }, []);

  const handleSettleDebt = useCallback(
    (debt) => {
      showConfirm({
        title: 'Tandai Piutang Lunas?',
        message: `Konfirmasi setoran tunai dari ${debt.canteenName} sebesar ${formatRupiah(
          debt.amount
        )} sudah diterima? Uang masuk ke Kas di Laci.`,
        confirmLabel: 'Sudah Diterima',
        cancelLabel: 'Batal',
        icon: 'check-circle',
        onConfirm: () => executeSettleDebt(debt),
      });
    },
    [executeSettleDebt]
  );

  const addAction = (
    <ScalePressable
      scaleTo={0.95}
      onPress={() => setAddVisible(true)}
      accessibilityLabel="Catat piutang baru"
    >
      <View style={styles.headerActionPill}>
        <AppIcon name="plus" size={14} color={COLORS.inkInverse} />
        <Text style={styles.headerActionText}>Piutang</Text>
      </View>
    </ScalePressable>
  );

  return (
    <View style={styles.root}>
      <AppHeader
        title="Buku Piutang"
        subtitle="Tagihan setoran kantin tertunda"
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
        {bannerMsg ? (
          <View style={styles.successBanner}>
            <AppIcon name="check-circle" size={17} color={COLORS.accentEmerald} />
            <Text style={styles.successText}>{bannerMsg}</Text>
          </View>
        ) : null}

        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, { backgroundColor: COLORS.tileRose }]}>
            <Text style={styles.summaryLabel}>Total Piutang</Text>
            <Text
              style={[
                styles.summaryValue,
                { color: totalDebt > 0 ? COLORS.accentDanger : COLORS.accentEmerald },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
            >
              {formatRupiahCompact(totalDebt)}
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

        {debts.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptyLedger}
            title="Semua Piutang Lunas"
            description="Mantap! Seluruh setoran titipan dari mitra kantin sudah diterima, atau ketuk tombol + Piutang untuk mencatat tagihan manual."
            actionLabel="Catat Piutang Manual"
            onAction={() => setAddVisible(true)}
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

      <DebtAddModal
        visible={addVisible}
        canteens={canteens}
        onClose={() => setAddVisible(false)}
        onSaveDebt={handleAddDebt}
      />

      <SuccessFeedbackOverlay
        visible={Boolean(settledToast)}
        title="Piutang Lunas"
        subtitle={settledToast}
        onDone={() => setSettledToast('')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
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
