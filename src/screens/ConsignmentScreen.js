import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView, Linking, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { showToast } from '../components/AppFeedback';
import { EDITORIAL_ASSETS } from '../assets';
import { AppIcon } from '../components/AppIcon';
import { ConsignmentAddSnackModal } from '../components/ConsignmentAddSnackModal';
import { ConsignmentItemCard } from '../components/ConsignmentItemCard';
import { ConsignmentPartnerBar } from '../components/ConsignmentPartnerBar';
import { ConsignmentSummaryCard } from '../components/ConsignmentSummaryCard';
import { DateSelectorField } from '../components/DateSelectorField';
import {
  EmptyStateView,
  ScalePressable,
  SegmentedTabs,
} from '../components/UiPrimitives';
import {
  addDebtRecord,
  addIncomeTransaction,
  getCachedShopSnapshot,
  getCanteens,
  getConsignment,
  getProducts,
  saveConsignment,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import {
  calculateConsignmentBatchTotals,
  normalizeConsignmentItems,
} from '../utils/calculations';
import { formatShortDateIndo, toDateKeyLocal } from '../utils/formatters';
import { triggerSuccessHaptic } from '../utils/haptics';

const MODE_OPTIONS = [
  { value: 'morning', label: 'Antar Pagi' },
  { value: 'afternoon', label: 'Rekap Sore' },
];

const formatWaNumber = (raw = '') => {
  const digits = String(raw).replace(/[^0-9]/g, '');
  if (!digits) return '';
  return digits.startsWith('0') ? '62' + digits.slice(1) : digits;
};

/**
 * ConsignmentScreen — Titip Jual Kantin (Multi-Kue v2.0).
 * Mendukung titip beberapa jenis kue sekaligus per kantin, rekap retur sore,
 * dan penyelesaian Lunas Tunai (masuk kas) atau Catat Piutang otomatis ke Nota WA.
 */
export const ConsignmentScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const [initSnap] = useState(() => getCachedShopSnapshot());
  const [canteens, setCanteens] = useState(() => initSnap.canteens);
  const [products, setProducts] = useState(() => initSnap.products);
  const [sessionMap, setSessionMap] = useState(() => initSnap.consignment);
  const [selectedPartnerId, setSelectedPartnerId] = useState(() => {
    const paramPartner = route?.params?.canteenId;
    if (paramPartner && initSnap.canteens.some((c) => c.id === paramPartner)) {
      return paramPartner;
    }
    return initSnap.canteens[0]?.id || '';
  });
  const [mode, setMode] = useState('afternoon');
  const [settlementChoice, setSettlementChoice] = useState('paid');
  const [selectedDateISO, setSelectedDateISO] = useState(() => new Date().toISOString());
  const [addSnackVisible, setAddSnackVisible] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');

  const loadData = useCallback(async () => {
    const [cants, prods, cons] = await Promise.all([
      getCanteens(),
      getProducts(),
      getConsignment(),
    ]);
    setCanteens(cants || []);
    setProducts(prods || []);
    setSessionMap(cons || {});

    const paramPartner = route?.params?.canteenId;
    if (paramPartner && cants.some((c) => c.id === paramPartner)) {
      setSelectedPartnerId(paramPartner);
    } else if (!selectedPartnerId && cants.length > 0) {
      setSelectedPartnerId(cants[0].id);
    }
  }, [route?.params?.canteenId, selectedPartnerId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const activeCanteen = useMemo(
    () =>
      canteens.find((c) => c.id === selectedPartnerId) || canteens[0] || null,
    [canteens, selectedPartnerId]
  );

  const currentSession = useMemo(() => {
    if (!activeCanteen) return null;
    const existing = sessionMap[activeCanteen.id];
    if (existing && Array.isArray(existing.items) && existing.items.length > 0) {
      return existing;
    }
    const defaultProd = products[0];
    const unitNet = defaultProd
      ? Math.max(100, (Number(defaultProd.price) || 1200) - (Number(defaultProd.canteenCut) || 200))
      : 1000;
    return {
      partnerId: activeCanteen.id,
      partnerName: activeCanteen.name,
      picName: activeCanteen.pic,
      mode,
      status: 'active',
      isPaid: false,
      noteCode: '#KB-' + String(Date.now()).slice(-6),
      dateISO: new Date().toISOString(),
      items: defaultProd
        ? [{
            productId: defaultProd.id,
            name: defaultProd.name,
            icon: defaultProd.icon || defaultProd.type,
            customImageUri: defaultProd.customImageUri,
            unitNetPrice: unitNet,
            initialQty: 25,
            returnQty: 0,
            soldQty: 25,
            subtotal: 25 * unitNet,
          }]
        : [],
    };
  }, [activeCanteen, sessionMap, products, mode]);

  const updateCurrentItems = (updater) => {
    if (!activeCanteen || !currentSession) return;
    const nextItems = normalizeConsignmentItems(updater(currentSession.items || []));
    setSessionMap((prev) => ({
      ...prev,
      [activeCanteen.id]: {
        ...currentSession,
        partnerId: activeCanteen.id,
        partnerName: activeCanteen.name,
        picName: activeCanteen.pic,
        items: nextItems,
      },
    }));
    setSavedBanner('');
  };

  const handleAddSnack = (prod) => {
    const unitNet = Math.max(100, (Number(prod.price) || 1000) - (Number(prod.canteenCut) || 0));
    updateCurrentItems((items) => [
      ...items,
      {
        productId: prod.id,
        name: prod.name,
        icon: prod.icon || prod.type,
        customImageUri: prod.customImageUri,
        unitNetPrice: unitNet,
        initialQty: 20,
        returnQty: 0,
      },
    ]);
  };

  const totals = useMemo(
    () => calculateConsignmentBatchTotals(currentSession?.items || []),
    [currentSession]
  );

  const handleSaveMorning = async () => {
    if (!activeCanteen || !currentSession) return;
    const cleanMorningItems = normalizeConsignmentItems(
      (currentSession.items || []).map((it) => ({ ...it, returnQty: 0 }))
    );
    const updatedMap = {
      ...sessionMap,
      [activeCanteen.id]: {
        ...currentSession,
        items: cleanMorningItems,
        mode: 'morning',
        status: 'active',
        dateISO: selectedDateISO,
      },
    };
    const saved = await saveConsignment(updatedMap);
    setSessionMap(saved);
    triggerSuccessHaptic();
    setSavedBanner(`Titipan pagi untuk ${activeCanteen.name} tersimpan.`);
  };

  const handleSettleAfternoon = async () => {
    if (!activeCanteen || !currentSession) return;
    const isPaid = settlementChoice === 'paid';
    const noteCode = '#KB-' + String(Date.now()).slice(-6);
    const itemsSummary = (currentSession.items || [])
      .filter((it) => (Number(it.soldQty) || 0) > 0)
      .map((it) => `${it.soldQty} ${it.name}`)
      .join(', ');

    const updatedMap = {
      ...sessionMap,
      [activeCanteen.id]: {
        ...currentSession,
        mode: 'afternoon',
        status: 'settled',
        isPaid,
        noteCode,
        dateISO: selectedDateISO,
      },
    };
    const saved = await saveConsignment(updatedMap);
    setSessionMap(saved);

    const receiptPayload = {
      type: 'consignment',
      noteCode,
      isPaid,
      partnerName: activeCanteen.name,
      picName: activeCanteen.pic,
      partnerPhone: activeCanteen.phone,
      items: currentSession.items || [],
      totalInit: totals.totalInit,
      totalRet: totals.totalRet,
      totalSold: totals.totalSold,
      totalAmount: totals.totalDue,
      createdAt: selectedDateISO,
    };

    const isBackdated = toDateKeyLocal(selectedDateISO) !== toDateKeyLocal(new Date());

    if (totals.totalDue > 0) {
      if (isPaid) {
        await addIncomeTransaction(
          activeCanteen.name,
          `Setoran ${itemsSummary || `${totals.totalSold} kue`}`,
          totals.totalDue,
          'Setoran Kantin',
          'consignment',
          receiptPayload,
          selectedDateISO
        );
      } else {
        await addDebtRecord({
          canteenId: activeCanteen.id,
          canteenName: activeCanteen.name,
          pic: activeCanteen.pic,
          phone: activeCanteen.phone,
          amount: totals.totalDue,
          dueDate: isBackdated
            ? `${formatShortDateIndo(selectedDateISO)} (Sesi Sore)`
            : 'Hari Ini (Sesi Sore)',
          items: itemsSummary || `${totals.totalSold} kue titipan`,
        });
      }
    }

    triggerSuccessHaptic();
    navigation.navigate('Receipt', receiptPayload);
  };

  const handleContactWa = (canteen) => {
    const phone = formatWaNumber(canteen?.phone);
    if (!phone) return;
    const text = encodeURIComponent(
      `Halo ${canteen.pic}, konfirmasi titipan kue hari ini untuk ${canteen.name}. Terima kasih.`
    );
    Linking.openURL(`https://wa.me/${phone}?text=${text}`).catch(() => {
      showToast({
        title: 'WhatsApp tidak terbuka',
        message: 'Pastikan aplikasi WhatsApp terpasang di HP Anda.',
        tone: 'warning',
      });
    });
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
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 124,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Titip Kantin</Text>
          </View>
          <ScalePressable
            scaleTo={0.94}
            onPress={() => navigation.navigate('DebtLedger')}
            accessibilityLabel="Buka buku piutang"
          >
            <View style={styles.debtPill}>
              <AppIcon name="file-text" size={15} color={COLORS.inkPrimary} />
              <Text style={styles.debtPillText}>Piutang</Text>
            </View>
          </ScalePressable>
        </View>

        {canteens.length === 0 ? (
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.partnerHandshake}
            title="Belum Ada Mitra Kantin"
            description="Tambahkan gerai kantin atau warung mitra dulu untuk mulai mencatat titipan pagi & rekap sore."
            actionLabel="Tambah Mitra Pertama"
            onAction={() => navigation.navigate('PartnerDirectory')}
          />
        ) : (
          <>
            {/* Mode Switch */}
            <SegmentedTabs
              options={MODE_OPTIONS}
              value={mode}
              onChange={(val) => {
                setMode(val);
                setSavedBanner('');
              }}
            />

            <View style={styles.datePickerWrap}>
              <DateSelectorField
                label="Tanggal Titipan"
                valueISO={selectedDateISO}
                onChange={setSelectedDateISO}
                compact
              />
            </View>

            {/* Pilih Mitra Kantin */}
            <ConsignmentPartnerBar
              canteens={canteens}
              selectedId={activeCanteen?.id}
              onSelect={(id) => {
                setSelectedPartnerId(id);
                setSavedBanner('');
              }}
              onOpenDirectory={() => navigation.navigate('PartnerDirectory')}
              onContactWa={handleContactWa}
            />

            {/* Daftar Multi-Kue Titipan */}
            <View style={styles.itemsHeader}>
              <View>
                <Text style={styles.sectionTitle}>Daftar Kue Titipan</Text>
                <Text style={styles.sectionSub}>
                  {(currentSession?.items || []).length} jenis kue untuk kantin ini
                </Text>
              </View>
              <ScalePressable
                scaleTo={0.94}
                onPress={() =>
                  products.length === 0
                    ? navigation.navigate('RecipeEditor')
                    : setAddSnackVisible(true)
                }
                accessibilityLabel="Tambah jenis kue titipan"
              >
                <View style={styles.addSnackBtn}>
                  <AppIcon name="plus" size={15} color={COLORS.inkInverse} />
                  <Text style={styles.addSnackText}>Tambah Kue</Text>
                </View>
              </ScalePressable>
            </View>

            {(currentSession?.items || []).length === 0 ? (
              <EmptyStateView
                imageSource={EDITORIAL_ASSETS.emptyLedger}
                title="Belum Ada Menu Kue"
                description="Racik resep kue pertama Anda dulu agar bisa dititipkan ke mitra kantin."
                actionLabel="Tambah Kue Pertama"
                onAction={() => navigation.navigate('RecipeEditor')}
              />
            ) : (
              <>
                <View style={styles.itemsList}>
                  {(currentSession?.items || []).map((item, idx) => (
                    <ConsignmentItemCard
                      key={`${item.productId}_${idx}`}
                      item={item}
                      mode={mode}
                      canRemove={(currentSession?.items || []).length > 1}
                      onChangeInitial={(v) =>
                        updateCurrentItems((arr) =>
                          arr.map((x, i) => (i === idx ? { ...x, initialQty: v } : x))
                        )
                      }
                      onChangeReturn={(v) =>
                        updateCurrentItems((arr) =>
                          arr.map((x, i) => (i === idx ? { ...x, returnQty: v } : x))
                        )
                      }
                      onRemove={() =>
                        updateCurrentItems((arr) => arr.filter((_, i) => i !== idx))
                      }
                    />
                  ))}
                </View>

                {/* Ringkasan Setoran */}
                <ConsignmentSummaryCard
                  mode={mode}
                  totals={totals}
                  settlementChoice={settlementChoice}
                  savedBanner={savedBanner}
                  onChangeSettlement={setSettlementChoice}
                  onPressAction={
                    mode === 'morning'
                      ? handleSaveMorning
                      : handleSettleAfternoon
                  }
                />
              </>
            )}
          </>
        )}
      </ScrollView>

      <ConsignmentAddSnackModal
        visible={addSnackVisible}
        products={products}
        existingProductIds={(currentSession?.items || []).map(
          (it) => it.productId
        )}
        onClose={() => setAddSnackVisible(false)}
        onPickProduct={handleAddSnack}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgPure },
  scrollContent: { paddingHorizontal: SPACING.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontFamily: FONT.extraBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.5, color: COLORS.inkPrimary },
  subtitle: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: COLORS.inkSecondary, marginTop: 2 },
  debtPill: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  debtPillText: { fontFamily: FONT.semiBold, fontSize: 12, lineHeight: 16, color: COLORS.inkPrimary },
  datePickerWrap: {
    marginTop: 12,
    marginBottom: 6,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 13,
    paddingTop: 10,
    paddingBottom: 10,
  },
  itemsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 8 },
  sectionTitle: { fontFamily: FONT.bold, fontSize: 15, lineHeight: 20, color: COLORS.inkPrimary },
  sectionSub: { fontFamily: FONT.regular, fontSize: 12, lineHeight: 16, color: COLORS.inkSecondary, marginTop: 2 },
  addSnackBtn: {
    minHeight: 40,
    paddingHorizontal: 13,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addSnackText: { fontFamily: FONT.semiBold, fontSize: 12, lineHeight: 16, color: COLORS.inkInverse },
  itemsList: { gap: 10 },
});
