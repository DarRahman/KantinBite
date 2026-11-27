import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { EDITORIAL_ASSETS } from '../assets';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { BottomDockNav } from '../components/BottomDockNav';
import { HeroBalanceCard } from '../components/HeroBalanceCard';
import { SnackThumbnail } from '../components/SnackThumbnail';
import {
  EmptyStateView,
  PrimaryButton,
  StatusBadge,
  SurfaceCard,
} from '../components/UiPrimitives';
import {
  getCanteens,
  getCashflow,
  getConsignment,
  getDebts,
  getDrawerCheck,
  getProducts,
  getProfile,
  saveDrawerCheck,
} from '../db/storage';
import { COLORS, RADIUS, SHADOWS, SPACING, TABULAR_NUMS, TYPOGRAPHY } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

const SHORTCUTS = [
  { key: 'Pos', label: 'Kasir Lapak', icon: 'cashier', highlight: true },
  { key: 'Consignment', label: 'Titip Kantin', icon: 'store', highlight: true },
  { key: 'Hpp', label: 'Hitung HPP', icon: 'recipe' },
  { key: 'Stock', label: 'Gudang Stok', icon: 'package' },
  { key: 'MarketShopping', label: 'Belanja Subuh', icon: 'shopping-basket' },
  { key: 'DebtLedger', label: 'Buku Piutang', icon: 'file-text' },
  { key: 'PartnerDirectory', label: 'Mitra Kantin', icon: 'users' },
  { key: 'FinanceReport', label: 'Laporan Laba', icon: 'bar-chart' },
];

export const DashboardScreen = ({ navigation }) => {
  const [profile, setProfile] = useState({
    businessName: 'Dapur Berkah Bunda',
    ownerName: 'Bunda Sumiati',
  });
  const [cashflow, setCashflow] = useState({
    walletBalance: 0,
    totalIncomeToday: 0,
    totalExpenseToday: 0,
    activities: [],
  });
  const [products, setProducts] = useState([]);
  const [canteens, setCanteens] = useState([]);
  const [consignmentMap, setConsignmentMap] = useState({});
  const [debts, setDebts] = useState([]);
  const [drawerCheck, setDrawerCheck] = useState(null);

  const [hideBalance, setHideBalance] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Modal Cek Laci Sore
  const [drawerModalOpen, setDrawerModalOpen] = useState(false);
  const [physicalInput, setPhysicalInput] = useState('');

  const loadAll = useCallback(async () => {
    const [prof, cash, prods, cants, cons, debtList, drawer] = await Promise.all([
      getProfile(),
      getCashflow(),
      getProducts(),
      getCanteens(),
      getConsignment(),
      getDebts(),
      getDrawerCheck(),
    ]);
    setProfile(prof);
    setCashflow(cash);
    setProducts(prods);
    setCanteens(cants);
    setConsignmentMap(cons);
    setDebts(debtList);
    setDrawerCheck(drawer);
  }, []);

  useEffect(() => {
    loadAll();
    const unsub = navigation.addListener('focus', loadAll);
    return unsub;
  }, [navigation, loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  // Statistik Serapan Kue Hari Ini dari data konsinyasi riil
  const absorptionStats = useMemo(() => {
    const sessions = Object.values(consignmentMap || {});
    const totalTitip = sessions.reduce((acc, s) => acc + (Number(s?.initialQty) || 0), 0);
    const totalLaku = sessions.reduce((acc, s) => acc + (Number(s?.soldQty) || 0), 0);
    const pct = totalTitip > 0 ? Math.round((totalLaku / totalTitip) * 100) : 0;
    return { totalTitip, totalLaku, pct };
  }, [consignmentMap]);

  const totalDebtAmount = useMemo(
    () => (debts || []).reduce((acc, d) => acc + (Number(d.amount) || 0), 0),
    [debts]
  );

  // Pencarian Global (Fitur Baru v2.0): Kue/Resep + Mitra Kantin sekaligus
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;

  const matchedProducts = useMemo(() => {
    if (!isSearching) return [];
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(trimmedQuery) ||
        (p.category || '').toLowerCase().includes(trimmedQuery) ||
        (p.ingredientsSummary || '').toLowerCase().includes(trimmedQuery)
    );
  }, [products, trimmedQuery, isSearching]);

  const matchedCanteens = useMemo(() => {
    if (!isSearching) return [];
    return canteens.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(trimmedQuery) ||
        (c.pic || '').toLowerCase().includes(trimmedQuery) ||
        (c.address || '').toLowerCase().includes(trimmedQuery)
    );
  }, [canteens, trimmedQuery, isSearching]);

  const initials = useMemo(() => {
    const words = (profile.ownerName || 'KB').trim().split(/\s+/);
    return words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
  }, [profile.ownerName]);

  const openDrawerModal = () => {
    setPhysicalInput(String(cashflow.walletBalance || 0));
    setDrawerModalOpen(true);
  };

  const handleSaveDrawerCheck = async () => {
    const cleaned = Number(String(physicalInput).replace(/[^0-9]/g, '')) || 0;
    const saved = await saveDrawerCheck(cashflow.walletBalance, cleaned);
    setDrawerCheck(saved);
    setDrawerModalOpen(false);
  };

  const parsedPhysical = Number(String(physicalInput).replace(/[^0-9]/g, '')) || 0;
  const previewDiff = parsedPhysical - (Number(cashflow.walletBalance) || 0);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <AppHeader
        title={profile.businessName}
        subtitle={`Halo ${profile.ownerName}`}
        leftSlot={
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.8}
            style={styles.avatarCircle}
            accessibilityRole="button"
            accessibilityLabel="Buka profil toko"
          >
            <Text style={styles.avatarText}>{initials || 'KB'}</Text>
          </TouchableOpacity>
        }
        rightSlot={
          <TouchableOpacity
            onPress={() => navigation.replace('Auth')}
            activeOpacity={0.75}
            style={styles.iconCircleBtn}
            accessibilityRole="button"
            accessibilityLabel="Kunci layar PIN"
          >
            <AppIcon name="lock" size={18} color={COLORS.inkPrimary} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.brandPrimary}
          />
        }
      >
        {/* Pencarian Global Instan (Kue & Mitra Kantin) */}
        <View style={styles.searchBar}>
          <AppIcon name="search" size={18} color={COLORS.inkSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari kue, resep, atau mitra kantin..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {isSearching ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
            >
              <AppIcon name="x" size={18} color={COLORS.inkSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {isSearching ? (
          <View style={styles.searchResultsWrap}>
            {matchedProducts.length === 0 && matchedCanteens.length === 0 ? (
              <EmptyStateView
                imageSource={EDITORIAL_ASSETS.emptySearch}
                title="Belum ditemukan"
                description={`Tidak ada kue atau mitra kantin yang cocok dengan "${searchQuery}".`}
                actionLabel="Hapus Pencarian"
                onAction={() => setSearchQuery('')}
              />
            ) : (
              <>
                {matchedProducts.length > 0 ? (
                  <View style={styles.sectionBlock}>
                    <Text style={styles.sectionHeading}>
                      Kue & Resep ({matchedProducts.length})
                    </Text>
                    <SurfaceCard noPadding>
                      {matchedProducts.map((item, idx) => (
                        <TouchableOpacity
                          key={item.id}
                          activeOpacity={0.75}
                          onPress={() =>
                            navigation.navigate('RecipeEditor', { product: item })
                          }
                          style={[
                            styles.listRow,
                            idx > 0 && styles.listRowBorder,
                          ]}
                        >
                          <SnackThumbnail
                            icon={item.icon}
                            customImageUri={item.customImageUri}
                            size={46}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.rowTitle} numberOfLines={1}>
                              {item.name}
                            </Text>
                            <Text style={styles.rowSub} numberOfLines={1}>
                              Modal {formatRupiah(item.unitHpp || item.cost)} • Jual{' '}
                              {formatRupiah(item.retailPrice || item.price)}
                            </Text>
                          </View>
                          <AppIcon name="chevron-right" size={18} color={COLORS.inkMuted} />
                        </TouchableOpacity>
                      ))}
                    </SurfaceCard>
                  </View>
                ) : null}

                {matchedCanteens.length > 0 ? (
                  <View style={styles.sectionBlock}>
                    <Text style={styles.sectionHeading}>
                      Mitra Kantin ({matchedCanteens.length})
                    </Text>
                    <SurfaceCard noPadding>
                      {matchedCanteens.map((c, idx) => (
                        <TouchableOpacity
                          key={c.id}
                          activeOpacity={0.75}
                          onPress={() =>
                            navigation.navigate('Consignment', { partnerId: c.id })
                          }
                          style={[
                            styles.listRow,
                            idx > 0 && styles.listRowBorder,
                          ]}
                        >
                          <View style={styles.partnerIconBox}>
                            <AppIcon name="store" size={20} color={COLORS.brandPrimary} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.rowTitle} numberOfLines={1}>
                              {c.name}
                            </Text>
                            <Text style={styles.rowSub} numberOfLines={1}>
                              Pengurus: {c.pic}
                            </Text>
                          </View>
                          <StatusBadge
                            label={c.debt > 0 ? `Piutang ${formatRupiah(c.debt)}` : 'Lancar'}
                            tone={c.debt > 0 ? 'danger' : 'success'}
                          />
                        </TouchableOpacity>
                      ))}
                    </SurfaceCard>
                  </View>
                ) : null}
              </>
            )}
          </View>
        ) : (
          <>
            {/* 1. Hero Card Uang Kas di Laci (Deep Pandan Forest) */}
            <HeroBalanceCard
              walletBalance={cashflow.walletBalance}
              incomeToday={cashflow.totalIncomeToday}
              expenseToday={cashflow.totalExpenseToday}
              hideBalance={hideBalance}
              onToggleHide={() => setHideBalance((prev) => !prev)}
              drawerCheck={drawerCheck}
              onOpenDrawerCheck={openDrawerModal}
            />

            {/* 2. Strip Serapan Kue Hari Ini (Terinspirasi GoFood Merchant Ref 4) */}
            <SurfaceCard style={styles.perfCard}>
              <View style={styles.perfTopRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.perfLabel}>Serapan Kue Hari Ini</Text>
                  <Text style={styles.perfMain}>
                    {absorptionStats.totalLaku} dari {absorptionStats.totalTitip} kue laku
                  </Text>
                </View>
                <StatusBadge
                  label={`${absorptionStats.pct}% • ${
                    absorptionStats.pct >= 80 ? 'Laris' : 'Berjalan'
                  }`}
                  tone={absorptionStats.pct >= 80 ? 'softSuccess' : 'softWarning'}
                />
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.min(100, Math.max(8, absorptionStats.pct))}%` },
                  ]}
                />
              </View>

              {totalDebtAmount > 0 ? (
                <TouchableOpacity
                  onPress={() => navigation.navigate('DebtLedger')}
                  activeOpacity={0.78}
                  style={styles.debtNoticeRow}
                >
                  <View style={styles.debtNoticeLeft}>
                    <AppIcon name="alert-circle" size={16} color={COLORS.semanticWarningInk} />
                    <Text style={styles.debtNoticeText} numberOfLines={1}>
                      {debts.length} kantin belum setor • {formatRupiah(totalDebtAmount)}
                    </Text>
                  </View>
                  <Text style={styles.debtNoticeAction}>Tagih</Text>
                </TouchableOpacity>
              ) : null}
            </SurfaceCard>

            {/* 3. Grid 8 Pintasan Operasional (2×4 Bersih Tanpa Kotak Tebal) */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeading}>Operasional Dapur</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('FinanceReport')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.sectionLink}>Laporan Laba</Text>
                </TouchableOpacity>
              </View>

              <SurfaceCard style={styles.gridCard}>
                <View style={styles.shortcutGrid}>
                  {SHORTCUTS.map((sc) => (
                    <TouchableOpacity
                      key={sc.key}
                      activeOpacity={0.75}
                      onPress={() => navigation.navigate(sc.key)}
                      style={styles.shortcutCell}
                      accessibilityRole="button"
                      accessibilityLabel={sc.label}
                    >
                      <View
                        style={[
                          styles.shortcutIconWrap,
                          sc.highlight && styles.shortcutIconWrapHighlight,
                        ]}
                      >
                        <AppIcon
                          name={sc.icon}
                          size={21}
                          color={sc.highlight ? COLORS.brandPrimary : COLORS.inkPrimary}
                        />
                      </View>
                      <Text style={styles.shortcutLabel} numberOfLines={2}>
                        {sc.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </SurfaceCard>
            </View>

            {/* 4. Etalase Jajanan Pagi Ini */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeading}>Etalase Jajanan Pagi</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Hpp')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.sectionLink}>Semua Resep</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.snackStrip}
              >
                {products.slice(0, 6).map((item) => {
                  const profit = Math.max(
                    0,
                    (Number(item.retailPrice || item.price) || 0) -
                      (Number(item.unitHpp || item.cost) || 0)
                  );
                  return (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.8}
                      onPress={() =>
                        navigation.navigate('RecipeEditor', { product: item })
                      }
                      style={styles.snackCard}
                    >
                      <SnackThumbnail
                        icon={item.icon}
                        customImageUri={item.customImageUri}
                        size={56}
                        style={{ marginBottom: 10 }}
                      />
                      <Text style={styles.snackName} numberOfLines={2}>
                        {item.name}
                      </Text>
                      <Text style={styles.snackPrice}>
                        {formatRupiah(item.retailPrice || item.price)}
                      </Text>
                      <View style={styles.snackProfitPill}>
                        <Text style={styles.snackProfitText}>
                          Untung +{formatRupiah(profit)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* 5. Catatan Kas Terbaru (Pemisah Garis Halus, Anti-Borderitis) */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeading}>Catatan Kas Terbaru</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('FinanceReport')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.sectionLink}>Lihat Semua</Text>
                </TouchableOpacity>
              </View>

              <SurfaceCard noPadding>
                {(cashflow.activities || []).slice(0, 4).map((act, idx) => {
                  const isIncome = act.type === 'income';
                  return (
                    <View
                      key={act.id || idx}
                      style={[styles.listRow, idx > 0 && styles.listRowBorder]}
                    >
                      <View
                        style={[
                          styles.txIconBox,
                          {
                            backgroundColor: isIncome
                              ? COLORS.surfacePandanSoft
                              : COLORS.semanticDangerSoft,
                          },
                        ]}
                      >
                        <AppIcon
                          name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
                          size={18}
                          color={isIncome ? COLORS.brandPrimary : COLORS.semanticDanger}
                        />
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle} numberOfLines={1}>
                          {act.title}
                        </Text>
                        <Text style={styles.rowSub} numberOfLines={1}>
                          {act.subtitle} • {act.time}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.txAmount,
                          {
                            color: isIncome
                              ? COLORS.brandPrimary
                              : COLORS.semanticDanger,
                          },
                        ]}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(act.amount)}
                      </Text>
                    </View>
                  );
                })}
              </SurfaceCard>
            </View>
          </>
        )}
      </ScrollView>

      {/* Modal Cek Laci Sore */}
      <Modal
        visible={drawerModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cek Laci Sore</Text>
              <TouchableOpacity
                onPress={() => setDrawerModalOpen(false)}
                style={styles.modalCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Tutup"
              >
                <AppIcon name="x" size={20} color={COLORS.inkSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDesc}>
              Hitung uang tunai fisik di laci sekarang lalu bandingkan dengan catatan aplikasi.
            </Text>

            <View style={styles.modalSummaryRow}>
              <Text style={styles.modalSummaryLabel}>Catatan Aplikasi</Text>
              <Text style={styles.modalSummaryVal}>
                {formatRupiah(cashflow.walletBalance)}
              </Text>
            </View>

            <Text style={styles.inputLabel}>Uang Fisik di Laci (Rp)</Text>
            <TextInput
              value={physicalInput}
              onChangeText={(txt) => setPhysicalInput(txt.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              placeholder="Contoh: 888000"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.modalInput}
            />

            <View
              style={[
                styles.diffBox,
                {
                  backgroundColor:
                    previewDiff === 0
                      ? COLORS.surfacePandanSoft
                      : COLORS.semanticWarningSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.diffText,
                  {
                    color:
                      previewDiff === 0
                        ? COLORS.brandPrimary
                        : COLORS.semanticWarningInk,
                  },
                ]}
              >
                {previewDiff === 0
                  ? 'Uang fisik cocok 100% dengan catatan laci.'
                  : previewDiff > 0
                  ? `Uang fisik lebih ${formatRupiah(previewDiff)} dari catatan.`
                  : `Uang fisik kurang ${formatRupiah(Math.abs(previewDiff))} dari catatan.`}
              </Text>
            </View>

            <View style={styles.modalBtnRow}>
              <PrimaryButton
                label="Batal"
                variant="outline"
                onPress={() => setDrawerModalOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Simpan Hasil"
                variant="primary"
                onPress={handleSaveDrawerCheck}
                style={{ flex: 1.3 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <BottomDockNav activeTab="Home" navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.white,
    fontWeight: '700',
  },
  iconCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    paddingBottom: 116,
    gap: 18,
  },
  searchBar: {
    minHeight: 48,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.inkPrimary,
    paddingVertical: 10,
  },
  searchResultsWrap: {
    gap: 18,
  },
  perfCard: {
    gap: 12,
  },
  perfTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  perfLabel: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkSecondary,
  },
  perfMain: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.inkPrimary,
    fontWeight: '700',
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  progressTrack: {
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceTonal,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brandPrimary,
  },
  debtNoticeRow: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.semanticWarningSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  debtNoticeLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  debtNoticeText: {
    flex: 1,
    ...TYPOGRAPHY.label,
    color: COLORS.semanticWarningInk,
    ...TABULAR_NUMS,
  },
  debtNoticeAction: {
    ...TYPOGRAPHY.label,
    color: COLORS.semanticWarningInk,
    fontWeight: '800',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.inkPrimary,
  },
  sectionLink: {
    ...TYPOGRAPHY.label,
    color: COLORS.brandPrimary,
    fontWeight: '700',
  },
  gridCard: {
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  shortcutGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
  },
  shortcutCell: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 7,
  },
  shortcutIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.surfaceTonal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutIconWrapHighlight: {
    backgroundColor: COLORS.surfacePandanSoft,
  },
  shortcutLabel: {
    ...TYPOGRAPHY.label,
    fontWeight: '500',
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  snackStrip: {
    gap: 12,
    paddingRight: 4,
  },
  snackCard: {
    width: 148,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    padding: 12,
    ...SHADOWS.subtle,
  },
  snackName: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.inkPrimary,
    fontWeight: '600',
    minHeight: 38,
  },
  snackPrice: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.inkPrimary,
    fontWeight: '800',
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  snackProfitPill: {
    marginTop: 8,
    backgroundColor: COLORS.surfacePandanSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  snackProfitText: {
    ...TYPOGRAPHY.label,
    color: COLORS.brandPrimary,
    ...TABULAR_NUMS,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    minHeight: 62,
  },
  listRowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.dividerLight,
  },
  txIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.surfacePandanSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.inkPrimary,
  },
  rowSub: {
    ...TYPOGRAPHY.labelRegular,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  txAmount: {
    ...TYPOGRAPHY.cardTitle,
    fontWeight: '700',
    ...TABULAR_NUMS,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 21, 18, 0.48)',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  modalSheet: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    ...TYPOGRAPHY.screenTitle,
    color: COLORS.inkPrimary,
  },
  modalCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDesc: {
    ...TYPOGRAPHY.body,
    color: COLORS.inkSecondary,
    marginBottom: 16,
  },
  modalSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceTonal,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    marginBottom: 14,
  },
  modalSummaryLabel: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.inkSecondary,
  },
  modalSummaryVal: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.inkPrimary,
    ...TABULAR_NUMS,
  },
  inputLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.inkSecondary,
    marginBottom: 6,
  },
  modalInput: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderHairline,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 14,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.inkPrimary,
    ...TABULAR_NUMS,
  },
  diffBox: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  diffText: {
    ...TYPOGRAPHY.label,
    ...TABULAR_NUMS,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
});
