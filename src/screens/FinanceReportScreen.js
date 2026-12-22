import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { CashEntryModal } from '../components/CashEntryModal';
import { IncomeDonutCard, PeriodBarChart } from '../components/Charts';
import { DailySnackBreakdownCard } from '../components/DailySnackBreakdownCard';
import {
  FinanceCalendarCard,
  formatDateKeyLong,
  toDateKey,
} from '../components/FinanceCalendarCard';
import { FinanceKpiGrid } from '../components/FinanceKpiGrid';
import { FinanceTransactionList } from '../components/FinanceTransactionList';
import { SalesHeatmapCard } from '../components/SalesHeatmapCard';
import { TransactionDetailModal } from '../components/TransactionDetailModal';
import { ScalePressable } from '../components/UiPrimitives';
import {
  addManualCashTransaction,
  deleteCashflowActivity,
  getCachedShopSnapshot,
  getCashflow,
} from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { extractDailySnackBreakdown } from '../utils/calculations';
import { triggerLightHaptic } from '../utils/haptics';

const PERIOD_TABS = [
  { value: 'today', label: 'Hari Ini' },
  { value: '7d', label: '7 Hari' },
  { value: 'month', label: 'Bulan' },
  { value: 'calendar', label: 'Kalender' },
];

const SHORT_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const getActivityDate = (act) => {
  const parsed = act?.dateISO ? new Date(act.dateISO) : new Date();
  return isNaN(parsed.getTime()) ? new Date() : parsed;
};

export const FinanceReportScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState('7d');
  const [activities, setActivities] = useState(
    () => getCachedShopSnapshot().cashflow?.activities || []
  );
  const [cashModalVisible, setCashModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);

  const initialToday = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(initialToday.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialToday.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(initialToday));

  const loadData = useCallback(async () => {
    const cf = await getCashflow();
    const list = Array.isArray(cf?.activities) ? cf.activities : [];
    setActivities(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const activityByDateMap = useMemo(() => {
    const map = {};
    for (const act of activities) {
      const key = toDateKey(getActivityDate(act));
      if (!map[key]) {
        map[key] = { income: 0, expense: 0, items: [] };
      }
      const amt = Math.round(Number(act.amount) || 0);
      if (act.type === 'expense') {
        map[key].expense += amt;
      } else if (act.source !== 'opening_balance') {
        map[key].income += amt;
      }
      map[key].items.push(act);
    }
    return map;
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const now = new Date();
    const todayStart = startOfLocalDay(now);
    const todayKey = toDateKey(now);

    return activities.filter((act) => {
      const d = getActivityDate(act);
      if (period === 'calendar') {
        return toDateKey(d) === selectedDateKey;
      }
      if (period === 'today') {
        return toDateKey(d) === todayKey;
      }
      const diffDays = Math.floor((todayStart - startOfLocalDay(d)) / 86400000);
      if (period === '7d') {
        return diffDays >= 0 && diffDays < 7;
      }
      return diffDays >= 0 && diffDays < 30;
    });
  }, [activities, period, selectedDateKey]);

  const dailySnackBreakdown = useMemo(() => {
    if (period !== 'calendar') return [];
    return extractDailySnackBreakdown(filteredActivities);
  }, [period, filteredActivities]);

  const totalDailyPcs = useMemo(
    () => dailySnackBreakdown.reduce((sum, s) => sum + s.totalQty, 0),
    [dailySnackBreakdown]
  );

  const metrics = useMemo(() => {
    let income = 0;
    let expense = 0;
    let posAmount = 0;
    let consignmentAmount = 0;

    for (const act of filteredActivities) {
      const amt = Math.round(Number(act.amount) || 0);
      if (act.type === 'expense') {
        expense += amt;
      } else if (act.source !== 'opening_balance') {
        income += amt;
        if (act.source === 'pos') {
          posAmount += amt;
        } else {
          consignmentAmount += amt;
        }
      }
    }

    return {
      income,
      expense,
      net: income - expense,
      count: filteredActivities.length,
      posAmount,
      consignmentAmount,
    };
  }, [filteredActivities]);

  const barChartConfig = useMemo(() => {
    if (period === 'today') {
      const buckets = [
        { day: 'Pagi', amount: 0 },
        { day: 'Siang', amount: 0 },
        { day: 'Sore', amount: 0 },
        { day: 'Malam', amount: 0 },
      ];
      for (const act of filteredActivities) {
        if (act.type === 'expense' || act.source === 'opening_balance') continue;
        const h = getActivityDate(act).getHours();
        const amt = Math.round(Number(act.amount) || 0);
        if (h < 11) buckets[0].amount += amt;
        else if (h < 15) buckets[1].amount += amt;
        else if (h < 19) buckets[2].amount += amt;
        else buckets[3].amount += amt;
      }
      return {
        title: 'Tren Pemasukan Hari Ini',
        subtitle: 'Pagi hingga malam',
        data: buckets,
      };
    }

    if (period === '7d') {
      const now = new Date();
      const days = [];
      for (let offset = 6; offset >= 0; offset -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
        const key = toDateKey(d);
        days.push({
          day: SHORT_DAYS[d.getDay()],
          amount: activityByDateMap[key]?.income || 0,
        });
      }
      return {
        title: 'Tren Pemasukan',
        subtitle: '7 hari terakhir',
        data: days,
      };
    }

    const now = new Date();
    const todayStart = startOfLocalDay(now);
    const weeks = [
      { day: 'Pkn 1', amount: 0 },
      { day: 'Pkn 2', amount: 0 },
      { day: 'Pkn 3', amount: 0 },
      { day: 'Pkn 4', amount: 0 },
    ];
    for (const act of filteredActivities) {
      if (act.type === 'expense' || act.source === 'opening_balance') continue;
      const diff = Math.floor((todayStart - startOfLocalDay(getActivityDate(act))) / 86400000);
      const amt = Math.round(Number(act.amount) || 0);
      if (diff >= 21) weeks[0].amount += amt;
      else if (diff >= 14) weeks[1].amount += amt;
      else if (diff >= 7) weeks[2].amount += amt;
      else weeks[3].amount += amt;
    }
    return {
      title: 'Tren Pemasukan Bulanan',
      subtitle: '30 hari terakhir',
      data: weeks,
    };
  }, [period, filteredActivities, activityByDateMap]);

  const handlePrevMonth = useCallback(() => {
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  }, []);

  const handleSelectToday = useCallback(() => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  }, []);

  const handleSaveManualCash = useCallback(async (payload) => {
    const updated = await addManualCashTransaction(payload);
    setActivities(Array.isArray(updated?.activities) ? updated.activities : []);
  }, []);

  const handleDeleteActivity = useCallback(async (activityId) => {
    const updated = await deleteCashflowActivity(activityId);
    setActivities(Array.isArray(updated?.activities) ? updated.activities : []);
  }, []);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Laporan Laba"
        onBack={() => navigation.goBack()}
        rightAction={
          <ScalePressable
            scaleTo={0.94}
            onPress={() => {
              triggerLightHaptic();
              setCashModalVisible(true);
            }}
            accessibilityLabel="Catat kas manual"
          >
            <View style={styles.addKasPill}>
              <AppIcon name="plus" size={14} color={COLORS.inkInverse} />
              <Text style={styles.addKasText}>Kas</Text>
            </View>
          </ScalePressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 32 },
        ]}
      >
        {/* Filter 4 Periode Kompak 1 Baris */}
        <View style={styles.segTrack}>
          {PERIOD_TABS.map((tab) => {
            const active = period === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                activeOpacity={0.8}
                onPress={() => {
                  triggerLightHaptic();
                  setPeriod(tab.value);
                }}
                style={[styles.segBtn, active && styles.segBtnActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[styles.segLabel, active && styles.segLabelActive]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {period === 'calendar' ? (
          <>
            <FinanceCalendarCard
              viewYear={viewYear}
              viewMonth={viewMonth}
              selectedDateKey={selectedDateKey}
              activityMap={activityByDateMap}
              daySummary={metrics}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onSelectDate={setSelectedDateKey}
              onSelectToday={handleSelectToday}
            />

            <DailySnackBreakdownCard
              items={dailySnackBreakdown}
              totalPcs={totalDailyPcs}
            />

            <FinanceTransactionList
              title={`Transaksi ${formatDateKeyLong(selectedDateKey)}`}
              activities={filteredActivities}
              grouped={false}
              emptyTitle="Belum Ada Catatan di Tanggal Ini"
              emptyDescription="Ketuk tanggal lain yang memiliki penanda titik di kalender untuk melihat rincian transaksinya."
              onPressActivity={setSelectedActivity}
            />
          </>
        ) : (
          <>
            <FinanceKpiGrid
              totalIncome={metrics.income}
              totalExpense={metrics.expense}
              netProfit={metrics.net}
              txCount={metrics.count}
            />

            <PeriodBarChart
              key={period}
              data={barChartConfig.data}
              title={barChartConfig.title}
              subtitle={barChartConfig.subtitle}
            />

            <SalesHeatmapCard activities={activities} />

            <IncomeDonutCard
              posAmount={metrics.posAmount}
              consignmentAmount={metrics.consignmentAmount}
              title="Porsi Sumber Pemasukan"
            />

            <FinanceTransactionList
              title="Riwayat Transaksi"
              activities={filteredActivities}
              grouped
              emptyTitle="Belum Ada Transaksi"
              emptyDescription="Catat penjualan kasir, setoran kantin, atau kas manual agar langsung tercatat di laporan ini."
              onPressActivity={setSelectedActivity}
            />
          </>
        )}
      </ScrollView>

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
    paddingTop: 12,
    gap: 16,
  },
  segTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  segBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  segBtnActive: {
    backgroundColor: COLORS.accentPandan,
  },
  segLabel: {
    fontFamily: FONT.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkSecondary,
  },
  segLabelActive: {
    fontFamily: FONT.bold,
    color: COLORS.inkInverse,
  },
  addKasPill: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentPandan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  addKasText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkInverse,
  },
});
