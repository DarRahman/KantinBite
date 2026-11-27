import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from '../components/AppIcon';
import { BottomDockNav } from '../components/BottomDockNav';
import { PeriodBarChart } from '../components/Charts';
import { HeroBalanceCard } from '../components/HeroBalanceCard';
import { SnackThumbnail } from '../components/SnackThumbnail';
import {
  EmptyStateView,
  PrimaryButton,
  SectionHeader,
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
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { formatRupiah } from '../utils/formatters';

const QUICK_PILLS = [
  { key: 'Pos', label: 'Kasir Lapak', icon: 'cashier', primary: true },
  { key: 'Consignment', label: 'Titip Kantin', icon: 'store' },
  { key: 'MarketShopping', label: 'Belanja Subuh', icon: 'shopping-basket' },
  { key: 'Hpp', label: 'Hitung HPP', icon: 'recipe' },
  { key: 'Stock', label: 'Gudang Stok', icon: 'package' },
  { key: 'DebtLedger', label: 'Buku Piutang', icon: 'file-text' },
  { key: 'PartnerDirectory', label: 'Mitra Kantin', icon: 'users' },
  { key: 'FinanceReport', label: 'Laporan Laba', icon: 'bar-chart' },
];

const getInitials = (name = 'Dapur Bunda') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};

export const DashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState({
    businessName: 'Dapur Berkah Bunda',
    ownerName: 'Bunda Sumiati',
  });
  const [cashflow, setCashflow] = useState({
    walletBalance: 0,
    totalIncomeToday: 0,
    totalExpenseToday: 0,
    weeklyTrend: [],
    activities: [],
  });
  const [products, setProducts] = useState([]);
  const [canteens, setCanteens] = useState([]);
  const [consignment, setConsignment] = useState({});
  const [debts, setDebts] = useState([]);
  const [drawerCheck, setDrawerCheck] = useState(null);

  const [hideBalance, setHideBalance] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerModalVisible, setDrawerModalVisible] = useState(false);
  const [physicalInput, setPhysicalInput] = useState('');

  const loadAll = useCallback(async () => {
    const [p, cf, prods, cants, cons, dbs, dc] = await Promise.all([
      getProfile(),
      getCashflow(),
      getProducts(),
      getCanteens(),
      getConsignment(),
      getDebts(),
      getDrawerCheck(),
    ]);
    setProfile(p);
    setCashflow(cf);
    setProducts(prods);
    setCanteens(cants);
    setConsignment(cons);
    setDebts(dbs);
    setDrawerCheck(dc);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll])
  );

  // Hitung ringkasan kue laku & total piutang
  const { totalDropped, totalSold, sellThroughPct, totalDebt } = useMemo(() => {
    const sessions = Object.values(consignment || {});
    const dropped = sessions.reduce((s, x) => s + (Number(x.initialQty) || 0), 0);
    const sold = sessions.reduce((s, x) => s + (Number(x.soldQty) || 0), 0);
    const pct = dropped > 0 ? Math.round((sold / dropped) * 100) : 0;
    const debtSum = (debts || []).reduce((s, d) => s + (Number(d.amount) || 0), 0);
    return {
      totalDropped: dropped,
      totalSold: sold,
      sellThroughPct: pct,
      totalDebt: debtSum,
    };
  }, [consignment, debts]);

  // Hasil Pencarian Global Instan (Kue & Mitra Kantin)
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedProducts = useMemo(() => {
    if (!trimmedQuery) return [];
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(trimmedQuery) ||
        (p.category || '').toLowerCase().includes(trimmedQuery)
    );
  }, [products, trimmedQuery]);

  const matchedCanteens = useMemo(() => {
    if (!trimmedQuery) return [];
    return canteens.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(trimmedQuery) ||
        (c.pic || '').toLowerCase().includes(trimmedQuery)
    );
  }, [canteens, trimmedQuery]);

  const openDrawerModal = () => {
    setPhysicalInput(String(Math.round(Number(cashflow.walletBalance) || 0)));
    setDrawerModalVisible(true);
  };

  const handleSaveDrawerCheck = async () => {
    const cleanVal = Number(String(physicalInput).replace(/[^0-9]/g, '')) || 0;
    const saved = await saveDrawerCheck(cashflow.walletBalance, cleanVal);
    setDrawerCheck(saved);
    setDrawerModalVisible(false);
  };

  const livePhysicalVal = Number(String(physicalInput).replace(/[^0-9]/g, '')) || 0;
  const liveDiff = livePhysicalVal - Math.round(Number(cashflow.walletBalance) || 0);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 114,
          },
        ]}
      >
        {/* Header Kompak ala Sales Management */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.8}
            style={styles.profilePill}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {getInitials(profile.businessName)}
              </Text>
            </View>
            <View style={styles.profileMeta}>
              <Text style={styles.profileBiz} numberOfLines={1}>
                {profile.businessName}
              </Text>
              <Text style={styles.profileOwner} numberOfLines={1}>
                {profile.ownerName}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => navigation.replace('Auth')}
              activeOpacity={0.75}
              style={styles.circleBtn}
              accessibilityRole="button"
              accessibilityLabel="Kunci layar kas"
            >
              <AppIcon name="lock" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.75}
              style={styles.circleBtn}
              accessibilityRole="button"
              accessibilityLabel="Pengaturan toko"
            >
              <AppIcon name="settings" size={18} color={COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sapaan Editorial Tajam */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingEyebrow}>{getGreeting()}</Text>
          <Text style={styles.greetingTitle}>
            Pantau Kas & Setoran{'\n'}Usaha Hari Ini
          </Text>
        </View>

        {/* Kolom Pencarian Global Tanpa Border Kasar */}
        <View style={styles.searchBar}>
          <AppIcon name="search" size={19} color={COLORS.inkMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari kue, resep, atau mitra kantin..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Hapus pencarian"
            >
              <AppIcon name="x" size={18} color={COLORS.inkSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Mode Hasil Pencarian Global */}
        {trimmedQuery.length > 0 ? (
          <View style={styles.searchResultsWrap}>
            {matchedProducts.length === 0 && matchedCanteens.length === 0 ? (
              <EmptyStateView
                imageSource={EDITORIAL_ASSETS.emptySearch}
                title="Belum ada yang cocok"
                description={`Tidak ditemukan kue atau kantin dengan kata "${searchQuery}".`}
                actionLabel="Reset Pencarian"
                onAction={() => setSearchQuery('')}
              />
            ) : (
              <>
                {matchedProducts.length > 0 ? (
                  <View style={styles.listCard}>
                    <Text style={styles.searchGroupLabel}>Kue & Resep</Text>
                    {matchedProducts.map((item, idx) => (
                      <TouchableOpacity
                        key={item.id}
                        onPress={() => navigation.navigate('RecipeEditor', { product: item })}
                        activeOpacity={0.75}
                        style={[
                          styles.productRow,
                          idx < matchedProducts.length - 1 && styles.rowDivider,
                        ]}
                      >
                        <SnackThumbnail
                          icon={item.icon || item.type}
                          customImageUri={item.customImageUri}
                          size={52}
                        />
                        <View style={styles.rowBody}>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={styles.rowSub} numberOfLines={1}>
                            {item.category} • Stok {item.stock} pcs
                          </Text>
                        </View>
                        <View style={styles.rowRight}>
                          <Text style={styles.rowPrice}>{formatRupiah(item.price)}</Text>
                          <Text style={styles.rowProfit}>
                            +{formatRupiah(item.netProfit)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}

                {matchedCanteens.length > 0 ? (
                  <View style={styles.listCard}>
                    <Text style={styles.searchGroupLabel}>Mitra Kantin</Text>
                    {matchedCanteens.map((c, idx) => (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => navigation.navigate('Consignment', { canteenId: c.id })}
                        activeOpacity={0.75}
                        style={[
                          styles.canteenRow,
                          idx < matchedCanteens.length - 1 && styles.rowDivider,
                        ]}
                      >
                        <View style={styles.canteenIconWrap}>
                          <AppIcon name="store" size={18} color={COLORS.inkPrimary} />
                        </View>
                        <View style={styles.rowBody}>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {c.name}
                          </Text>
                          <Text style={styles.rowSub} numberOfLines={1}>
                            {c.pic} • Antar {c.dropSchedule}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.canteenStatus,
                            {
                              color:
                                c.debt > 0
                                  ? COLORS.accentDanger
                                  : COLORS.accentEmerald,
                            },
                          ]}
                        >
                          {c.debt > 0 ? formatRupiah(c.debt) : 'Lancar'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </>
            )}
          </View>
        ) : (
          <>
            {/* Deretan Pil Aksi Cepat Horizontal (Menggantikan Kolam 8 Ikon Lama) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickPillsRow}
              style={styles.quickPillsScroll}
            >
              {QUICK_PILLS.map((pill) => (
                <TouchableOpacity
                  key={pill.key}
                  onPress={() => navigation.navigate(pill.key)}
                  activeOpacity={0.8}
                  style={[
                    styles.quickPill,
                    pill.primary && styles.quickPillPrimary,
                  ]}
                >
                  <AppIcon
                    name={pill.icon}
                    size={16}
                    color={pill.primary ? COLORS.inkInverse : COLORS.inkPrimary}
                  />
                  <Text
                    style={[
                      styles.quickPillText,
                      pill.primary && styles.quickPillTextPrimary,
                    ]}
                  >
                    {pill.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Kartu Saldo Putih Bersih di Atas */}
            <HeroBalanceCard
              balance={cashflow.walletBalance}
              hideBalance={hideBalance}
              onToggleHide={() => setHideBalance((prev) => !prev)}
              drawerCheck={drawerCheck}
              onOpenDrawerCheck={openDrawerModal}
            />

            {/* Grid Metrik 2x2 Tonal Hidup ala Sales Management */}
            <View style={styles.kpiGrid}>
              <TouchableOpacity
                onPress={() => navigation.navigate('FinanceReport')}
                activeOpacity={0.85}
                style={[styles.kpiTile, { backgroundColor: COLORS.tileSage }]}
              >
                <View style={styles.kpiTopRow}>
                  <View style={styles.kpiIconCircle}>
                    <AppIcon name="arrow-down-left" size={16} color={COLORS.accentEmerald} />
                  </View>
                  <Text style={styles.kpiLabel}>Masuk Hari Ini</Text>
                </View>
                <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>
                  {formatRupiah(cashflow.totalIncomeToday)}
                </Text>
                <Text style={styles.kpiSub}>Kasir & setoran</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation.navigate('MarketShopping')}
                activeOpacity={0.85}
                style={[styles.kpiTile, { backgroundColor: COLORS.tileRose }]}
              >
                <View style={styles.kpiTopRow}>
                  <View style={styles.kpiIconCircle}>
                    <AppIcon name="shopping-basket" size={16} color={COLORS.accentDanger} />
                  </View>
                  <Text style={styles.kpiLabel}>Belanja Subuh</Text>
                </View>
                <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>
                  {formatRupiah(cashflow.totalExpenseToday)}
                </Text>
                <Text style={styles.kpiSub}>Modal pasar pagi</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation.navigate('Consignment')}
                activeOpacity={0.85}
                style={[styles.kpiTile, { backgroundColor: COLORS.tileSand }]}
              >
                <View style={styles.kpiTopRow}>
                  <View style={styles.kpiIconCircle}>
                    <AppIcon name="trending-up" size={16} color={COLORS.accentPandan} />
                  </View>
                  <Text style={styles.kpiLabel}>Kue Laku</Text>
                </View>
                <View style={styles.kpiInlineRow}>
                  <Text style={styles.kpiValue}>{totalSold} pcs</Text>
                  <View style={styles.kpiPctChip}>
                    <Text style={styles.kpiPctText}>{sellThroughPct}%</Text>
                  </View>
                </View>
                <Text style={styles.kpiSub}>Dari {totalDropped} titip pagi</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation.navigate('DebtLedger')}
                activeOpacity={0.85}
                style={[styles.kpiTile, { backgroundColor: COLORS.tileLilac }]}
              >
                <View style={styles.kpiTopRow}>
                  <View style={styles.kpiIconCircle}>
                    <AppIcon name="file-text" size={16} color={COLORS.inkPrimary} />
                  </View>
                  <Text style={styles.kpiLabel}>Piutang Kantin</Text>
                </View>
                <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>
                  {formatRupiah(totalDebt)}
                </Text>
                <Text style={styles.kpiSub}>
                  {debts.length > 0 ? `${debts.length} gerai belum setor` : 'Semua sudah lunas'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Grafik Tren Penjualan 7 Hari ala Sales Management */}
            <View style={styles.sectionBlock}>
              <PeriodBarChart
                data={cashflow.weeklyTrend}
                title="Tren Pemasukan Usaha"
                subtitle="Ringkasan 7 hari terakhir"
                onPressDetail={() => navigation.navigate('FinanceReport')}
              />
            </View>

            {/* Etalase Jajanan Pagi — Daftar Vertikal Bersih ala Sogee POS */}
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Etalase Jajanan Pagi"
                subtitle="Harga jual & untung bersih per kue"
                actionLabel="Semua"
                onAction={() => navigation.navigate('Hpp')}
              />

              <View style={styles.listCard}>
                {products.slice(0, 4).map((item, idx, arr) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => navigation.navigate('RecipeEditor', { product: item })}
                    activeOpacity={0.75}
                    style={[
                      styles.productRow,
                      idx < arr.length - 1 && styles.rowDivider,
                    ]}
                  >
                    <SnackThumbnail
                      icon={item.icon || item.type}
                      customImageUri={item.customImageUri}
                      size={56}
                    />
                    <View style={styles.rowBody}>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.rowSub} numberOfLines={1}>
                        {item.category} • Sisa {item.stock} pcs
                      </Text>
                    </View>
                    <View style={styles.rowRight}>
                      <Text style={styles.rowPrice}>{formatRupiah(item.price)}</Text>
                      <Text style={styles.rowProfit}>
                        Untung +{formatRupiah(item.netProfit)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Catatan Kas Terbaru */}
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Catatan Kas Terbaru"
                actionLabel="Riwayat"
                onAction={() => navigation.navigate('FinanceReport')}
              />

              <View style={styles.listCard}>
                {(cashflow.activities || []).slice(0, 4).map((act, idx, arr) => {
                  const isIncome = act.type === 'income';
                  return (
                    <View
                      key={act.id}
                      style={[
                        styles.activityRow,
                        idx < arr.length - 1 && styles.rowDivider,
                      ]}
                    >
                      <View
                        style={[
                          styles.activityIcon,
                          {
                            backgroundColor: isIncome
                              ? COLORS.tileSage
                              : COLORS.tileRose,
                          },
                        ]}
                      >
                        <AppIcon
                          name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
                          size={18}
                          color={
                            isIncome ? COLORS.accentEmerald : COLORS.accentDanger
                          }
                        />
                      </View>
                      <View style={styles.rowBody}>
                        <Text style={styles.rowTitle} numberOfLines={1}>
                          {act.title}
                        </Text>
                        <Text style={styles.rowSub} numberOfLines={1}>
                          {act.subtitle} • {act.time}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.activityAmount,
                          {
                            color: isIncome
                              ? COLORS.accentEmerald
                              : COLORS.inkPrimary,
                          },
                        ]}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(act.amount)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Modal Cek Laci Sore */}
      <Modal
        visible={drawerModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDrawerModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom, 20) + 12 },
            ]}
          >
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cek Laci Sore</Text>
              <TouchableOpacity
                onPress={() => setDrawerModalVisible(false)}
                style={styles.modalCloseBtn}
                accessibilityLabel="Tutup"
              >
                <AppIcon name="x" size={18} color={COLORS.inkPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDesc}>
              Hitung uang tunai yang ada di laci saat ini, lalu bandingkan dengan catatan buku kas.
            </Text>

            <View style={styles.modalSummaryBox}>
              <Text style={styles.modalSummaryLabel}>Catatan Buku Kas</Text>
              <Text style={styles.modalSummaryVal}>
                {formatRupiah(cashflow.walletBalance)}
              </Text>
            </View>

            <Text style={styles.inputLabel}>Uang Fisik di Laci (Rp)</Text>
            <TextInput
              value={physicalInput}
              onChangeText={(t) => setPhysicalInput(t.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              placeholder="Contoh: 888000"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.modalInput}
            />

            <View
              style={[
                styles.diffBanner,
                {
                  backgroundColor:
                    liveDiff === 0
                      ? COLORS.tileSage
                      : liveDiff > 0
                      ? COLORS.tileSand
                      : COLORS.tileRose,
                },
              ]}
            >
              <Text
                style={[
                  styles.diffBannerText,
                  {
                    color:
                      liveDiff === 0
                        ? COLORS.accentEmerald
                        : liveDiff > 0
                        ? COLORS.accentAmber
                        : COLORS.accentDanger,
                  },
                ]}
              >
                {liveDiff === 0
                  ? 'Pas! Uang di laci cocok 100% dengan catatan.'
                  : liveDiff > 0
                  ? `Uang di laci lebih ${formatRupiah(liveDiff)} dari catatan.`
                  : `Uang di laci kurang ${formatRupiah(Math.abs(liveDiff))} dari catatan.`}
              </Text>
            </View>

            <PrimaryButton
              label="Simpan Hasil Cek Laci"
              icon="check"
              onPress={handleSaveDrawerCheck}
            />
          </View>
        </KeyboardAvoidingView>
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
  scrollContent: {
    paddingHorizontal: SPACING.base,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 18,
  },
  profilePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.pill,
    padding: 5,
    paddingRight: 14,
    gap: 10,
    maxWidth: '72%',
    ...SHADOWS.subtle,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
  profileMeta: {
    flex: 1,
  },
  profileBiz: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkPrimary,
  },
  profileOwner: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.inkSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  greetingBlock: {
    marginBottom: 16,
  },
  greetingEyebrow: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginBottom: 4,
  },
  greetingTitle: {
    fontFamily: FONT.extraBold,
    fontSize: 26,
    lineHeight: 33,
    letterSpacing: -0.7,
    color: COLORS.inkPrimary,
  },
  searchBar: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 14,
    ...SHADOWS.subtle,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    paddingVertical: 10,
  },
  quickPillsScroll: {
    marginHorizontal: -SPACING.base,
    marginBottom: 16,
  },
  quickPillsRow: {
    paddingHorizontal: SPACING.base,
    gap: 8,
  },
  quickPill: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 15,
    paddingVertical: 9,
    ...SHADOWS.subtle,
  },
  quickPillPrimary: {
    backgroundColor: COLORS.charcoal,
  },
  quickPillText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.inkPrimary,
  },
  quickPillTextPrimary: {
    color: COLORS.inkInverse,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 14,
  },
  kpiTile: {
    width: '48%',
    borderRadius: RADIUS.xl,
    padding: 15,
    justifyContent: 'space-between',
    minHeight: 118,
  },
  kpiTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  kpiIconCircle: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  kpiInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kpiValue: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.4,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  kpiPctChip: {
    backgroundColor: COLORS.accentEmeraldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  kpiPctText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 15,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
  },
  kpiSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
    marginTop: 4,
  },
  sectionBlock: {
    marginTop: 22,
  },
  listCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.base,
    paddingVertical: 6,
    ...SHADOWS.card,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 13,
  },
  canteenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  canteenIconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canteenStatus: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  activityIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  rowBody: {
    flex: 1,
    paddingRight: 6,
  },
  rowTitle: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  rowSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  rowPrice: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  rowProfit: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentEmerald,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  activityAmount: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
  },
  searchResultsWrap: {
    gap: 14,
    marginTop: 4,
  },
  searchGroupLabel: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    paddingTop: 12,
    paddingBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.42)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.bgPure,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.inkPrimary,
  },
  modalCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDesc: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkSecondary,
    marginBottom: 16,
  },
  modalSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  modalSummaryLabel: {
    fontFamily: FONT.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  modalSummaryVal: {
    fontFamily: FONT.extraBold,
    fontSize: 17,
    lineHeight: 22,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  inputLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    marginBottom: 8,
  },
  modalInput: {
    minHeight: 52,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    fontFamily: FONT.bold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    marginBottom: 12,
  },
  diffBanner: {
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 18,
  },
  diffBannerText: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 19,
  },
});
