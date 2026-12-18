import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AllMenuSheet } from '../components/AllMenuSheet';
import { AppIcon } from '../components/AppIcon';
import { CashEntryModal } from '../components/CashEntryModal';
import { PeriodBarChart } from '../components/Charts';
import { DrawerCheckModal } from '../components/DrawerCheckModal';
import { GlobalSearchResults } from '../components/GlobalSearchResults';
import { HeroBalanceCard } from '../components/HeroBalanceCard';
import {
  RecentCashflowSection,
  SnackShowcaseSection,
} from '../components/HomeFeedCards';
import { HomeKpiGrid } from '../components/HomeKpiGrid';
import { HomeMenuGrid } from '../components/HomeMenuGrid';
import { TransactionDetailModal } from '../components/TransactionDetailModal';
import { ScalePressable } from '../components/UiPrimitives';
import {
  addManualCashTransaction,
  deleteCashflowActivity,
  getCachedShopSnapshot,
  getCanteens,
  getCashflow,
  getConsignment,
  getDebts,
  getDrawerCheck,
  getProducts,
  getProfile,
  getSessionHideBalance,
  saveDrawerCheck,
  setSessionHideBalance,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';

const TAB_ROUTES = new Set(['Dashboard', 'Consignment', 'Pos', 'Hpp', 'Settings']);

const getInitials = (name = 'Dapur Bunda') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const getCompactGreeting = (ownerName = 'Bunda') => {
  const firstWord = String(ownerName).trim().split(/\s+/)[0] || 'Bunda';
  const h = new Date().getHours();
  if (h < 11) return `Selamat pagi, ${firstWord}`;
  if (h < 15) return `Selamat siang, ${firstWord}`;
  if (h < 18) return `Selamat sore, ${firstWord}`;
  return `Selamat malam, ${firstWord}`;
};

export const DashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [initSnap] = useState(() => getCachedShopSnapshot());
  const [profile, setProfile] = useState(
    () =>
      initSnap.profile || {
        businessName: 'Dapur Berkah Bunda',
        ownerName: 'Bunda Sumiati',
        pinEnabled: false,
      }
  );
  const [cashflow, setCashflow] = useState(() => initSnap.cashflow);
  const [products, setProducts] = useState(() => initSnap.products);
  const [canteens, setCanteens] = useState(() => initSnap.canteens);
  const [consignment, setConsignment] = useState(() => initSnap.consignment);
  const [debts, setDebts] = useState(() => initSnap.debts);
  const [drawerCheck, setDrawerCheck] = useState(() => initSnap.drawerCheck);

  const [hideBalance, setHideBalance] = useState(() => initSnap.hideBalance);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerModalVisible, setDrawerModalVisible] = useState(false);
  const [cashModalVisible, setCashModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [allMenuVisible, setAllMenuVisible] = useState(false);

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
    setHideBalance(getSessionHideBalance());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll])
  );

  const navigateContextual = useCallback(
    (routeName, params) => {
      if (TAB_ROUTES.has(routeName) && routeName !== 'Dashboard') {
        navigation.navigate(routeName, { ...(params || {}), tabDirection: 'right' });
      } else {
        navigation.navigate(routeName, params);
      }
    },
    [navigation]
  );

  const handleLockOrSwitch = useCallback(() => {
    if (profile?.pinEnabled && profile?.pin) {
      navigation.replace('Auth');
    } else {
      navigation.navigate('Welcome');
    }
  }, [navigation, profile]);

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

  const handleSaveDrawerCheck = async (physicalVal) => {
    const saved = await saveDrawerCheck(cashflow.walletBalance, physicalVal);
    setDrawerCheck(saved);
  };

  const handleSaveManualCash = async (payload) => {
    const updated = await addManualCashTransaction(payload);
    setCashflow(updated);
  };

  const handleDeleteActivity = async (activityId) => {
    const updated = await deleteCashflowActivity(activityId);
    setCashflow(updated);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 14) + 6,
            paddingBottom: Math.max(insets.bottom, 16) + 124,
          },
        ]}
      >
        <View style={styles.topHeader}>
          <ScalePressable
            onPress={() => navigateContextual('Settings')}
            scaleTo={0.97}
            style={styles.profilePillWrap}
            accessibilityLabel="Profil dapur"
          >
            <View style={styles.profilePill}>
              {profile?.logoUri ? (
                <Image
                  source={{ uri: profile.logoUri }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>
                    {getInitials(profile.businessName)}
                  </Text>
                </View>
              )}
              <View style={styles.profileMeta}>
                <Text style={styles.profileBiz} numberOfLines={1}>
                  {profile.businessName}
                </Text>
                <Text style={styles.profileOwner} numberOfLines={1}>
                  {profile.ownerName}
                </Text>
              </View>
            </View>
          </ScalePressable>

          <View style={styles.headerActions}>
            <ScalePressable
              onPress={handleLockOrSwitch}
              scaleTo={0.92}
              accessibilityLabel={
                profile?.pinEnabled ? 'Kunci layar kas' : 'Ganti toko'
              }
            >
              <View style={styles.circleBtn}>
                <AppIcon
                  name={profile?.pinEnabled ? 'lock' : 'store'}
                  size={18}
                  color={COLORS.inkPrimary}
                />
              </View>
            </ScalePressable>
            <ScalePressable
              onPress={() => setCashModalVisible(true)}
              scaleTo={0.92}
              accessibilityLabel="Catat kas cepat"
            >
              <View style={styles.circleBtn}>
                <AppIcon name="plus" size={19} color={COLORS.inkPrimary} />
              </View>
            </ScalePressable>
          </View>
        </View>

        <Text style={styles.compactGreeting} numberOfLines={1}>
          {getCompactGreeting(profile.ownerName)}
        </Text>

        <View style={styles.searchBar}>
          <AppIcon name="search" size={18} color={COLORS.inkMuted} />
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

        {trimmedQuery.length > 0 ? (
          <GlobalSearchResults
            query={searchQuery}
            products={matchedProducts}
            canteens={matchedCanteens}
            onReset={() => setSearchQuery('')}
            onPressProduct={(item) => navigation.navigate('RecipeEditor', { product: item })}
            onPressCanteen={(c) => navigateContextual('Consignment', { canteenId: c.id })}
          />
        ) : (
          <>
            <HeroBalanceCard
              balance={cashflow.walletBalance}
              hideBalance={hideBalance}
              onToggleHide={() => {
                setHideBalance((prev) => {
                  const next = !prev;
                  setSessionHideBalance(next);
                  return next;
                });
              }}
              drawerCheck={drawerCheck}
              onOpenDrawerCheck={() => setDrawerModalVisible(true)}
              onOpenCashEntry={() => setCashModalVisible(true)}
            />

            <View style={styles.menuGridSection}>
              <HomeMenuGrid
                onSelectRoute={navigateContextual}
                onOpenAllMenu={() => setAllMenuVisible(true)}
              />
            </View>

            <HomeKpiGrid
              incomeToday={cashflow.totalIncomeToday}
              expenseToday={cashflow.totalExpenseToday}
              totalSold={totalSold}
              totalDropped={totalDropped}
              sellThroughPct={sellThroughPct}
              totalDebt={totalDebt}
              debtCount={debts.length}
              onSelectRoute={navigateContextual}
            />

            <View style={styles.sectionBlock}>
              <PeriodBarChart
                data={cashflow.weeklyTrend}
                title="Tren Pemasukan Usaha"
                subtitle="Ringkasan 7 hari terakhir"
                onPressDetail={() => navigateContextual('FinanceReport')}
              />
            </View>

            <SnackShowcaseSection
              products={products}
              onPressAll={() => navigateContextual('Hpp')}
              onPressItem={(item) => navigation.navigate('RecipeEditor', { product: item })}
              onAddFirstProduct={() => navigation.navigate('RecipeEditor')}
            />

            <RecentCashflowSection
              activities={cashflow.activities}
              onPressAll={() => navigateContextual('FinanceReport')}
              onPressActivity={(act) => setSelectedActivity(act)}
              onOpenCashEntry={() => setCashModalVisible(true)}
            />
          </>
        )}
      </ScrollView>

      <DrawerCheckModal
        visible={drawerModalVisible}
        systemBalance={cashflow.walletBalance}
        onClose={() => setDrawerModalVisible(false)}
        onSave={handleSaveDrawerCheck}
      />

      <CashEntryModal
        visible={cashModalVisible}
        onClose={() => setCashModalVisible(false)}
        onSubmit={handleSaveManualCash}
      />

      <TransactionDetailModal
        visible={Boolean(selectedActivity)}
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onDelete={handleDeleteActivity}
        onOpenReceipt={(receiptData) => {
          setSelectedActivity(null);
          navigation.navigate('Receipt', receiptData);
        }}
      />

      <AllMenuSheet
        visible={allMenuVisible}
        onClose={() => setAllMenuVisible(false)}
        onSelectRoute={navigateContextual}
        onOpenDrawerCheck={() => setDrawerModalVisible(true)}
        onLockScreen={handleLockOrSwitch}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
  },
  scrollContent: {
    paddingHorizontal: SPACING.base,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  profilePillWrap: {
    flex: 1,
    maxWidth: '72%',
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.pill,
    padding: 5,
    paddingRight: 14,
    gap: 10,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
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
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactGreeting: {
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: -0.35,
    color: COLORS.inkPrimary,
    marginBottom: 14,
  },
  searchBar: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 15,
    gap: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.inkPrimary,
    paddingVertical: 10,
  },
  menuGridSection: {
    marginTop: 14,
  },
  sectionBlock: {
    marginTop: 20,
  },
});
