import {
  ensureSqliteReady,
  getStorageEngineInfo,
  kvGetItem,
  kvMultiRemove,
  kvMultiSet,
  kvRemoveItem,
  kvSetItem,
} from './sqliteClient';

const dbStore = {
  getItem: kvGetItem,
  setItem: kvSetItem,
  removeItem: kvRemoveItem,
  multiSet: kvMultiSet,
  multiRemove: kvMultiRemove,
};

import {
  createDemoActivities,
  createDemoCanteens,
  createDemoConsignment,
  createDemoDebts,
  createDemoDrawerCheck,
  createDemoMarketItems,
  createDemoProducts,
  createDemoProfile,
  createDemoStockItems,
  daysAgoISO,
  DEMO_SHOP_ID,
} from './demoSeed';
import { computeWalletBalanceDelta, isDemoDataStale } from '../utils/calculations';
import { formatTime24, normalizeTime24 } from '../utils/formatters';

export { getStorageEngineInfo };

const META_KEYS = {
  SHOPS: '@kantinbite_shops',
  ACTIVE_SHOP_ID: '@kantinbite_active_shop_id',
};

const SHOP_PARTS = {
  PROFILE: 'profile',
  RECIPES: 'recipes',
  PRODUCTS: 'products',
  CANTEENS: 'canteens',
  CASHFLOW: 'cashflow',
  CONSIGNMENT: 'consignment',
  STOCK_ITEMS: 'stock_items',
  MARKET_ITEMS: 'market_items',
  DEBTS: 'debts',
  DRAWER_CHECK: 'drawer_check',
};

const SHORT_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const LEGACY_SNACK_NAMES = {
  'Risoles Rogout Ayam': 'Risol Ayam',
  'Pastel Sayur Telur': 'Pastel Sayur',
  'Dadar Gulung Pandan': 'Dadar Gulung',
  'Lemper Ayam Ketan': 'Lemper Ayam',
  'Klepon Gula Aren': 'Klepon',
  'Klepon Pandan': 'Klepon',
  'Donat Kentang Gula': 'Donat Kentang',
};

const normalizeSnackName = (name) => LEGACY_SNACK_NAMES[name] || name;

const getShopKey = (shopId, part) => `@kantinbite_shop_${shopId}_${part}`;

export const toLocalDateKey = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const DEFAULT_SHOP_PREFS = {
  logoUri: null,
  hideBalanceOnLaunch: false,
  receiptFooter: 'Terima kasih sudah jajan di dapur kami!',
  receiptShowAddress: true,
  receiptShowPhone: true,
  defaultCanteenCut: 300,
  defaultDropSchedule: '06:30 Pagi',
};

/**
 * Hitung tren pemasukan 7 hari kalender terakhir secara nyata dari daftar transaksi.
 * Mengecualikan saldo pembukaan (`opening_balance`) agar tidak dianggap omzet jualan.
 */
export const computeWeeklyTrendFromActivities = (
  activities = [],
  referenceDate = new Date()
) => {
  const byDay = {};
  for (const act of activities || []) {
    if (!act || act.type === 'expense' || act.source === 'opening_balance') continue;
    const key = toLocalDateKey(act.dateISO || referenceDate);
    byDay[key] = (byDay[key] || 0) + Math.round(Number(act.amount) || 0);
  }

  const trend = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - offset
    );
    const key = toLocalDateKey(d);
    trend.push({
      day: SHORT_DAYS[d.getDay()],
      dateKey: key,
      amount: byDay[key] || 0,
    });
  }
  return trend;
};

const computeTodayTotals = (activities = [], referenceDate = new Date()) => {
  const todayKey = toLocalDateKey(referenceDate);
  let totalIncomeToday = 0;
  let totalExpenseToday = 0;
  for (const act of activities || []) {
    if (!act || act.source === 'opening_balance') continue;
    const key = toLocalDateKey(act.dateISO || referenceDate);
    if (key !== todayKey) continue;
    const amt = Math.round(Number(act.amount) || 0);
    if (act.type === 'expense') {
      totalExpenseToday += amt;
    } else {
      totalIncomeToday += amt;
    }
  }
  return { totalIncomeToday, totalExpenseToday };
};

const hydrateCashflow = (rawCashflow) => {
  const activities = (rawCashflow?.activities || [])
    .map((act) => {
      const safeDateISO = act.dateISO || daysAgoISO(0, 9, 0);
      return {
        ...act,
        amount: Math.round(Number(act.amount) || 0),
        dateISO: safeDateISO,
        time: normalizeTime24(act.time, safeDateISO) || formatTime24(safeDateISO),
        paymentMethod: act.paymentMethod === 'qris' ? 'qris' : 'cash',
        source:
          act.source ||
          (act.tag === 'Modal Awal'
            ? 'opening_balance'
            : act.type === 'expense'
            ? 'market_shopping'
            : (act.tag || '').toLowerCase().includes('kasir')
            ? 'pos'
            : 'consignment'),
      };
    })
    .sort((a, b) => new Date(b.dateISO || 0).getTime() - new Date(a.dateISO || 0).getTime());
  const { totalIncomeToday, totalExpenseToday } = computeTodayTotals(activities);
  const weeklyTrend = computeWeeklyTrendFromActivities(activities);
  return {
    walletBalance: Math.max(0, Math.round(Number(rawCashflow?.walletBalance) || 0)),
    totalIncomeToday,
    totalExpenseToday,
    weeklyTrend,
    activities,
  };
};

const createEmptyCashflow = (initialBalance = 0) => {
  const bal = Math.max(0, Math.round(Number(initialBalance) || 0));
  const now = new Date();
  const activities =
    bal > 0
      ? [
          {
            id: 'open_' + Date.now(),
            title: 'Modal Awal Laci',
            subtitle: 'Saldo pembukaan buku kas toko',
            amount: bal,
            type: 'income',
            source: 'opening_balance',
            tag: 'Modal Awal',
            time: formatTime24(now),
            dateISO: now.toISOString(),
          },
        ]
      : [];
  return hydrateCashflow({ walletBalance: bal, activities });
};

const normalizeConsignmentSession = (session, partnerId) => {
  if (!session) return null;
  if (Array.isArray(session.items) && session.items.length > 0) {
    const mappedItems = session.items.map((it) => {
      const init = Math.max(0, Number(it.initialQty) || 0);
      const ret = Math.min(init, Math.max(0, Number(it.returnQty) || 0));
      const sold = Math.max(0, init - ret);
      const unitNet = Number(it.unitNetPrice) || 0;
      return {
        ...it,
        name: normalizeSnackName(it.name),
        initialQty: init,
        returnQty: ret,
        soldQty: sold,
        subtotal: Math.round(sold * unitNet),
      };
    });
    const initialQty = mappedItems.reduce((s, it) => s + it.initialQty, 0);
    const returnQty = mappedItems.reduce((s, it) => s + it.returnQty, 0);
    const soldQty = mappedItems.reduce((s, it) => s + it.soldQty, 0);
    const totalDue = mappedItems.reduce((s, it) => s + it.subtotal, 0);
    return {
      ...session,
      partnerId: session.partnerId || partnerId,
      items: mappedItems,
      initialQty,
      returnQty,
      soldQty,
      totalDue,
    };
  }
  const init = Number(session.initialQty) || 0;
  const ret = Number(session.returnQty) || 0;
  const sold = Math.max(0, init - ret);
  const price = Number(session.unitPrice) || 1000;
  return {
    ...session,
    partnerId: session.partnerId || partnerId,
    mode: session.mode || 'afternoon',
    status: session.isPaid ? 'settled' : 'active',
    dateISO: session.dateISO || daysAgoISO(0, 6, 30),
    items: [
      {
        productId: 'p1',
        name: normalizeSnackName(session.itemName || 'Risol Ayam'),
        icon: session.itemType || 'risoles_rogout',
        unitNetPrice: price,
        initialQty: init,
        returnQty: ret,
        soldQty: sold,
        subtotal: Math.round(sold * price),
      },
    ],
    initialQty: init,
    returnQty: ret,
    soldQty: sold,
    totalDue: Math.round(sold * price),
  };
};

// ============================================================
// IN-MEMORY CACHE SINKRON & STATUS SESI (ZERO FLASH ANTAR TAB)
// ============================================================

const EMPTY_CASHFLOW_SNAPSHOT = {
  walletBalance: 0,
  totalIncomeToday: 0,
  totalExpenseToday: 0,
  weeklyTrend: [],
  activities: [],
};

const memoryCache = {
  activeShopId: '',
  shops: [],
  byShop: {},
  sessionHideBalance: {},
};

const getOrCreateShopCache = (shopId) => {
  if (!shopId) return null;
  if (!memoryCache.byShop[shopId]) {
    memoryCache.byShop[shopId] = {
      profile: null,
      cashflow: null,
      products: null,
      canteens: null,
      consignment: null,
      stockItems: null,
      marketItems: null,
      debts: null,
      drawerCheck: undefined,
    };
  }
  return memoryCache.byShop[shopId];
};

const setShopCachePart = (shopId, partKey, value) => {
  const bucket = getOrCreateShopCache(shopId);
  if (bucket) {
    bucket[partKey] = value;
  }
};

export const getSessionHideBalance = () => {
  const shopId = memoryCache.activeShopId;
  if (!shopId) return false;
  if (typeof memoryCache.sessionHideBalance[shopId] === 'boolean') {
    return memoryCache.sessionHideBalance[shopId];
  }
  return Boolean(memoryCache.byShop[shopId]?.profile?.hideBalanceOnLaunch);
};

export const setSessionHideBalance = (nextVal) => {
  const shopId = memoryCache.activeShopId;
  const boolVal = Boolean(nextVal);
  if (shopId) {
    memoryCache.sessionHideBalance[shopId] = boolVal;
  }
  return boolVal;
};

export const getCachedShopSnapshot = () => {
  const shopId = memoryCache.activeShopId || '';
  const bucket = shopId ? memoryCache.byShop[shopId] : null;
  return {
    shopId,
    shops: Array.isArray(memoryCache.shops) ? memoryCache.shops : [],
    profile: bucket?.profile || null,
    cashflow: bucket?.cashflow || EMPTY_CASHFLOW_SNAPSHOT,
    products: Array.isArray(bucket?.products) ? bucket.products : [],
    canteens: Array.isArray(bucket?.canteens) ? bucket.canteens : [],
    consignment: bucket?.consignment || {},
    stockItems: Array.isArray(bucket?.stockItems) ? bucket.stockItems : [],
    marketItems: Array.isArray(bucket?.marketItems) ? bucket.marketItems : [],
    debts: Array.isArray(bucket?.debts) ? bucket.debts : [],
    drawerCheck: bucket?.drawerCheck ?? null,
    hideBalance: getSessionHideBalance(),
  };
};

// ============================================================
// MULTI-SHOP REGISTRY & SESSION API (SIAP MIGRASI SQLITE 5B)
// ============================================================

export const getShops = async () => {
  try {
    const raw = await dbStore.getItem(META_KEYS.SHOPS);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    memoryCache.shops = list;
    return list;
  } catch {
    return [];
  }
};

const saveShopsRegistry = async (shops) => {
  const list = shops || [];
  memoryCache.shops = list;
  await dbStore.setItem(META_KEYS.SHOPS, JSON.stringify(list));
  return list;
};

export const getActiveShopId = async () => {
  try {
    const id = await dbStore.getItem(META_KEYS.ACTIVE_SHOP_ID);
    const clean = id || '';
    memoryCache.activeShopId = clean;
    return clean;
  } catch {
    return '';
  }
};

const resolveShopId = async () => {
  const id = await getActiveShopId();
  if (id) return id;
  memoryCache.activeShopId = DEMO_SHOP_ID;
  return DEMO_SHOP_ID;
};

export const getActiveShop = async () => {
  const [id, shops] = await Promise.all([getActiveShopId(), getShops()]);
  if (!id) return null;
  return shops.find((s) => s.id === id) || null;
};

export const preloadActiveShopCache = async (shopIdOverride = '', resetHideFlag = false) => {
  try {
    const shopId = shopIdOverride || (await getActiveShopId());
    if (!shopId) return null;
    memoryCache.activeShopId = shopId;
    const [
      shops,
      profile,
      cashflow,
      products,
      canteens,
      consignment,
      stockItems,
      marketItems,
      debts,
      drawerCheck,
    ] = await Promise.all([
      getShops(),
      getProfile(),
      getCashflow(),
      getProducts(),
      getCanteens(),
      getConsignment(),
      getStockItems(),
      getMarketItems(),
      getDebts(),
      getDrawerCheck(),
    ]);
    memoryCache.shops = shops;
    const bucket = getOrCreateShopCache(shopId);
    if (bucket) {
      bucket.profile = profile;
      bucket.cashflow = cashflow;
      bucket.products = products;
      bucket.canteens = canteens;
      bucket.consignment = consignment;
      bucket.stockItems = stockItems;
      bucket.marketItems = marketItems;
      bucket.debts = debts;
      bucket.drawerCheck = drawerCheck;
    }
    if (resetHideFlag || typeof memoryCache.sessionHideBalance[shopId] !== 'boolean') {
      memoryCache.sessionHideBalance[shopId] = Boolean(profile?.hideBalanceOnLaunch);
    }
    return getCachedShopSnapshot();
  } catch {
    return null;
  }
};

const seedDemoShopIfNeeded = async (forceReset = false) => {
  const demoProfile = createDemoProfile();
  const demoProducts = createDemoProducts();
  const demoCashflow = hydrateCashflow({
    walletBalance: 888000,
    activities: createDemoActivities(),
  });

  const entries = [
    [SHOP_PARTS.PROFILE, demoProfile],
    [SHOP_PARTS.PRODUCTS, demoProducts],
    [SHOP_PARTS.RECIPES, [demoProducts[0]]],
    [SHOP_PARTS.CASHFLOW, demoCashflow],
    [SHOP_PARTS.CANTEENS, createDemoCanteens()],
    [SHOP_PARTS.CONSIGNMENT, createDemoConsignment()],
    [SHOP_PARTS.STOCK_ITEMS, createDemoStockItems()],
    [SHOP_PARTS.MARKET_ITEMS, createDemoMarketItems()],
    [SHOP_PARTS.DEBTS, createDemoDebts()],
    [SHOP_PARTS.DRAWER_CHECK, createDemoDrawerCheck()],
  ];

  let staleDemoDates = false;
  if (!forceReset) {
    const existingCashRaw = await dbStore.getItem(
      getShopKey(DEMO_SHOP_ID, SHOP_PARTS.CASHFLOW)
    );
    if (existingCashRaw) {
      try {
        const parsedCash = JSON.parse(existingCashRaw);
        staleDemoDates = isDemoDataStale(parsedCash?.activities);
      } catch {
        staleDemoDates = true;
      }
    }
  }

  const refreshParts = new Set([
    SHOP_PARTS.CASHFLOW,
    SHOP_PARTS.CONSIGNMENT,
    SHOP_PARTS.DRAWER_CHECK,
  ]);

  for (const [part, payload] of entries) {
    const k = getShopKey(DEMO_SHOP_ID, part);
    if (forceReset || (staleDemoDates && refreshParts.has(part))) {
      await dbStore.setItem(k, JSON.stringify(payload));
    } else {
      const existing = await dbStore.getItem(k);
      if (!existing) {
        await dbStore.setItem(k, JSON.stringify(payload));
      }
    }
  }

  const shops = await getShops();
  const exists = shops.some((s) => s.id === DEMO_SHOP_ID);
  const demoMeta = {
    id: DEMO_SHOP_ID,
    businessName: demoProfile.businessName,
    ownerName: demoProfile.ownerName,
    pinEnabled: false,
    isDemoMode: true,
    createdAt: demoProfile.createdAt,
  };
  if (!exists) {
    await saveShopsRegistry([...shops, demoMeta]);
  } else if (forceReset) {
    await saveShopsRegistry(shops.map((s) => (s.id === DEMO_SHOP_ID ? demoMeta : s)));
  }
  return demoMeta;
};

export const initStorage = async () => {
  try {
    await ensureSqliteReady();
    // Tidak memaksa activeShopId pada pemasangan perdana agar pengguna baru melihat WelcomeScreen
    const shops = await getShops();
    const activeId = await getActiveShopId();
    if (activeId === DEMO_SHOP_ID && !shops.some((s) => s.id === DEMO_SHOP_ID)) {
      await seedDemoShopIfNeeded(false);
    }
    if (activeId) {
      await preloadActiveShopCache(activeId);
    }
  } catch (err) {
    console.error('Storage Init Error:', err);
  }
};

export const seedInitialData = initStorage;

export const getBootSession = async () => {
  try {
    const [activeId, shops] = await Promise.all([getActiveShopId(), getShops()]);
    if (!activeId) {
      return {
        activeShopId: '',
        activeShop: null,
        profile: null,
        shops,
        initialRoute: 'Welcome',
      };
    }
    const found = shops.find((s) => s.id === activeId);
    if (!found) {
      memoryCache.activeShopId = '';
      await dbStore.removeItem(META_KEYS.ACTIVE_SHOP_ID);
      return {
        activeShopId: '',
        activeShop: null,
        profile: null,
        shops,
        initialRoute: 'Welcome',
      };
    }
    if (activeId === DEMO_SHOP_ID) {
      await seedDemoShopIfNeeded(false);
    }
    await preloadActiveShopCache(activeId);
    const profile = memoryCache.byShop[activeId]?.profile || (await getProfile());
    const needsPin = Boolean(profile?.pinEnabled && profile?.pin);
    return {
      activeShopId: activeId,
      activeShop: found,
      profile,
      shops,
      initialRoute: needsPin ? 'Auth' : 'Dashboard',
    };
  } catch {
    return {
      activeShopId: '',
      activeShop: null,
      profile: null,
      shops: [],
      initialRoute: 'Welcome',
    };
  }
};

export const createFreshShop = async ({
  businessName,
  ownerName,
  initialBalance = 0,
  pinEnabled = false,
  pin = '',
}) => {
  const shopId = 'shop_' + Date.now();
  const createdAt = new Date().toISOString();
  const cleanBiz = String(businessName || '').trim() || 'Dapur Kue Baru';
  const cleanOwner = String(ownerName || '').trim() || 'Pemilik Toko';
  const cleanPin = pinEnabled ? String(pin || '').replace(/[^0-9]/g, '').slice(0, 6) : '';
  const finalPinEnabled = Boolean(pinEnabled && cleanPin.length === 6);

  const profile = {
    ...DEFAULT_SHOP_PREFS,
    id: shopId,
    businessName: cleanBiz,
    ownerName: cleanOwner,
    pin: finalPinEnabled ? cleanPin : '',
    pinEnabled: finalPinEnabled,
    isDemoMode: false,
    phone: '',
    address: '',
    createdAt,
  };

  const cashflow = createEmptyCashflow(initialBalance);
  const pairs = [
    [getShopKey(shopId, SHOP_PARTS.PROFILE), JSON.stringify(profile)],
    [getShopKey(shopId, SHOP_PARTS.PRODUCTS), JSON.stringify([])],
    [getShopKey(shopId, SHOP_PARTS.RECIPES), JSON.stringify([])],
    [getShopKey(shopId, SHOP_PARTS.CANTEENS), JSON.stringify([])],
    [getShopKey(shopId, SHOP_PARTS.CASHFLOW), JSON.stringify(cashflow)],
    [getShopKey(shopId, SHOP_PARTS.CONSIGNMENT), JSON.stringify({})],
    [getShopKey(shopId, SHOP_PARTS.STOCK_ITEMS), JSON.stringify([])],
    [getShopKey(shopId, SHOP_PARTS.MARKET_ITEMS), JSON.stringify([])],
    [getShopKey(shopId, SHOP_PARTS.DEBTS), JSON.stringify([])],
    [getShopKey(shopId, SHOP_PARTS.DRAWER_CHECK), JSON.stringify(null)],
  ];

  await dbStore.multiSet(pairs);

  const shopMeta = {
    id: shopId,
    businessName: cleanBiz,
    ownerName: cleanOwner,
    pinEnabled: finalPinEnabled,
    isDemoMode: false,
    createdAt,
  };
  const existingShops = await getShops();
  const updatedShops = [shopMeta, ...existingShops.filter((s) => s.id !== shopId)];
  await saveShopsRegistry(updatedShops);
  await dbStore.setItem(META_KEYS.ACTIVE_SHOP_ID, shopId);
  memoryCache.activeShopId = shopId;
  memoryCache.byShop[shopId] = {
    profile,
    cashflow,
    products: [],
    canteens: [],
    consignment: {},
    stockItems: [],
    marketItems: [],
    debts: [],
    drawerCheck: null,
  };
  memoryCache.sessionHideBalance[shopId] = Boolean(profile.hideBalanceOnLaunch);

  return { shop: shopMeta, profile };
};

export const enterDemoShop = async () => {
  const demoMeta = await seedDemoShopIfNeeded(false);
  await dbStore.setItem(META_KEYS.ACTIVE_SHOP_ID, DEMO_SHOP_ID);
  memoryCache.activeShopId = DEMO_SHOP_ID;
  await preloadActiveShopCache(DEMO_SHOP_ID, true);
  const profile = memoryCache.byShop[DEMO_SHOP_ID]?.profile || (await getProfile());
  return { shop: demoMeta, profile };
};

export const switchActiveShop = async (shopId) => {
  const shops = await getShops();
  const target = shops.find((s) => s.id === shopId);
  if (!target) {
    throw new Error('Toko tidak ditemukan.');
  }
  if (shopId === DEMO_SHOP_ID) {
    await seedDemoShopIfNeeded(false);
  }
  await dbStore.setItem(META_KEYS.ACTIVE_SHOP_ID, shopId);
  memoryCache.activeShopId = shopId;
  await preloadActiveShopCache(shopId, true);
  const profile = memoryCache.byShop[shopId]?.profile || (await getProfile());
  return { shop: target, profile };
};

export const clearActiveShopSession = async () => {
  memoryCache.activeShopId = '';
  await dbStore.removeItem(META_KEYS.ACTIVE_SHOP_ID);
  return true;
};

export const deleteShop = async (shopId) => {
  const keysToRemove = Object.values(SHOP_PARTS).map((part) => getShopKey(shopId, part));
  await dbStore.multiRemove(keysToRemove);
  delete memoryCache.byShop[shopId];
  delete memoryCache.sessionHideBalance[shopId];
  const shops = await getShops();
  const remaining = shops.filter((s) => s.id !== shopId);
  await saveShopsRegistry(remaining);
  const activeId = await getActiveShopId();
  if (activeId === shopId) {
    memoryCache.activeShopId = '';
    await dbStore.removeItem(META_KEYS.ACTIVE_SHOP_ID);
  }
  return remaining;
};

// ============================================================
// PER-SHOP DATA ACCESSORS (TRANSPARAN UNTUK SEMUA 15 LAYAR)
// ============================================================

export const getProfile = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.PROFILE));
    if (raw) {
      const parsed = JSON.parse(raw);
      const result = {
        ...DEFAULT_SHOP_PREFS,
        pinEnabled: Boolean(parsed.pinEnabled),
        isDemoMode: shopId === DEMO_SHOP_ID || Boolean(parsed.isDemoMode),
        ...parsed,
      };
      setShopCachePart(shopId, 'profile', result);
      return result;
    }
    if (shopId === DEMO_SHOP_ID) {
      await seedDemoShopIfNeeded(false);
      const demo = createDemoProfile();
      setShopCachePart(shopId, 'profile', demo);
      return demo;
    }
    const fallback = {
      ...DEFAULT_SHOP_PREFS,
      id: shopId,
      businessName: 'Dapur Kue',
      ownerName: 'Pemilik',
      pin: '',
      pinEnabled: false,
      isDemoMode: false,
      phone: '',
      address: '',
    };
    setShopCachePart(shopId, 'profile', fallback);
    return fallback;
  } catch {
    return createDemoProfile();
  }
};

export const saveProfile = async (newProfile) => {
  try {
    const shopId = await resolveShopId();
    const current = await getProfile();
    const merged = { ...current, ...newProfile, id: shopId };
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.PROFILE),
      JSON.stringify(merged)
    );
    setShopCachePart(shopId, 'profile', merged);

    const shops = await getShops();
    if (shops.some((s) => s.id === shopId)) {
      const updatedShops = shops.map((s) =>
        s.id === shopId
          ? {
              ...s,
              businessName: merged.businessName,
              ownerName: merged.ownerName,
              pinEnabled: Boolean(merged.pinEnabled),
            }
          : s
      );
      await saveShopsRegistry(updatedShops);
    }
    return merged;
  } catch {
    return createDemoProfile();
  }
};

export const getCanteens = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.CANTEENS));
    const list =
      raw !== null ? JSON.parse(raw) : shopId === DEMO_SHOP_ID ? createDemoCanteens() : [];
    setShopCachePart(shopId, 'canteens', list);
    return list;
  } catch {
    return [];
  }
};

export const saveCanteens = async (list) => {
  try {
    const shopId = await resolveShopId();
    const safeList = list || [];
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.CANTEENS),
      JSON.stringify(safeList)
    );
    setShopCachePart(shopId, 'canteens', safeList);
    return safeList;
  } catch {
    return list || [];
  }
};

export const addCanteen = async (canteen) => {
  try {
    const [list, profile] = await Promise.all([getCanteens(), getProfile()]);
    const updated = [
      ...list,
      {
        id: 'c_' + Date.now(),
        debt: 0,
        address: 'Area Kantin Mitra',
        dropSchedule: profile?.defaultDropSchedule || '06:30 Pagi',
        fee: Math.round(Number(profile?.defaultCanteenCut) || 300),
        avatarVariant: list.length % 3,
        ...canteen,
      },
    ];
    await saveCanteens(updated);
    return updated;
  } catch {
    return [];
  }
};

export const updateCanteen = async (canteenId, updates) => {
  try {
    const list = await getCanteens();
    const updated = list.map((c) =>
      c.id === canteenId ? { ...c, ...updates, id: canteenId } : c
    );
    await saveCanteens(updated);
    return updated;
  } catch {
    return [];
  }
};

export const deleteCanteen = async (canteenId) => {
  try {
    const list = await getCanteens();
    const updated = list.filter((c) => c.id !== canteenId);
    await saveCanteens(updated);
    return updated;
  } catch {
    return [];
  }
};

export const updateCanteenDebt = async (canteenId, deltaAmount) => {
  try {
    const list = await getCanteens();
    const updated = list.map((c) =>
      c.id === canteenId
        ? { ...c, debt: Math.max(0, Math.round((Number(c.debt) || 0) + deltaAmount)) }
        : c
    );
    await saveCanteens(updated);
    return updated;
  } catch {
    return [];
  }
};

export const getCashflow = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.CASHFLOW));
    let result;
    if (raw) {
      result = hydrateCashflow(JSON.parse(raw));
    } else if (shopId === DEMO_SHOP_ID) {
      result = hydrateCashflow({
        walletBalance: 888000,
        activities: createDemoActivities(),
      });
    } else {
      result = createEmptyCashflow(0);
    }
    setShopCachePart(shopId, 'cashflow', result);
    return result;
  } catch {
    return createEmptyCashflow(0);
  }
};

const saveCashflowRaw = async (shopId, cashflow) => {
  const hydrated = hydrateCashflow(cashflow);
  await dbStore.setItem(
    getShopKey(shopId, SHOP_PARTS.CASHFLOW),
    JSON.stringify(hydrated)
  );
  setShopCachePart(shopId, 'cashflow', hydrated);
  return hydrated;
};

const resolveTransactionDate = (customDateISO) => {
  const now = new Date();
  if (!customDateISO) return now;
  const parsed = customDateISO instanceof Date ? customDateISO : new Date(customDateISO);
  return isNaN(parsed.getTime()) ? now : parsed;
};

export const addIncomeTransaction = async (
  title,
  subtitle,
  amount,
  tag = 'Setoran Kantin',
  source = 'consignment',
  receiptData = null,
  customDateISO = null,
  paymentMethod = 'cash'
) => {
  try {
    const shopId = await resolveShopId();
    const cash = await getCashflow();
    const val = Math.max(0, Math.round(Number(amount) || 0));
    const method = paymentMethod === 'qris' ? 'qris' : 'cash';
    const txDate = resolveTransactionDate(customDateISO);
    const balanceDelta = computeWalletBalanceDelta('income', val, method);
    const newActivity = {
      id: 'inc_' + Date.now(),
      title: title || 'Pemasukan Usaha',
      subtitle: subtitle || tag,
      amount: val,
      type: 'income',
      source,
      tag,
      paymentMethod: method,
      time: formatTime24(txDate),
      dateISO: txDate.toISOString(),
      ...(receiptData ? { receiptData } : {}),
    };
    return await saveCashflowRaw(shopId, {
      walletBalance: Math.max(
        0,
        Math.round((Number(cash.walletBalance) || 0) + balanceDelta)
      ),
      activities: [newActivity, ...(cash.activities || []).slice(0, 199)],
    });
  } catch {
    return createEmptyCashflow(0);
  }
};

export const addExpenseTransaction = async (
  title,
  amount,
  tag = 'Belanja Subuh',
  source = 'market_shopping',
  subtitle = '',
  customDateISO = null
) => {
  try {
    const shopId = await resolveShopId();
    const cash = await getCashflow();
    const cost = Math.max(0, Math.round(Number(amount) || 0));
    const txDate = resolveTransactionDate(customDateISO);
    const newActivity = {
      id: 'exp_' + Date.now(),
      title: title || 'Pengeluaran Dapur',
      subtitle: subtitle || tag,
      amount: cost,
      type: 'expense',
      source,
      tag,
      time: formatTime24(txDate),
      dateISO: txDate.toISOString(),
    };
    return await saveCashflowRaw(shopId, {
      walletBalance: Math.max(0, Math.round((Number(cash.walletBalance) || 0) - cost)),
      activities: [newActivity, ...(cash.activities || []).slice(0, 199)],
    });
  } catch {
    return createEmptyCashflow(0);
  }
};

export const addManualCashTransaction = async ({
  type = 'expense',
  amount = 0,
  category = 'Lainnya',
  note = '',
  dateISO = null,
}) => {
  const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));
  if (cleanAmount <= 0) {
    return await getCashflow();
  }
  const cleanCat = String(category || '').trim() || (type === 'income' ? 'Pemasukan Kas' : 'Pengeluaran Kas');
  const cleanNote = String(note || '').trim();

  if (type === 'income') {
    return await addIncomeTransaction(
      cleanCat,
      cleanNote || 'Catat uang masuk manual',
      cleanAmount,
      cleanCat,
      'manual_income',
      null,
      dateISO
    );
  }
  return await addExpenseTransaction(
    cleanCat,
    cleanAmount,
    cleanCat,
    'manual_expense',
    cleanNote || 'Catat uang keluar manual',
    dateISO
  );
};

export const deleteCashflowActivity = async (activityId) => {
  try {
    const shopId = await resolveShopId();
    const cash = await getCashflow();
    const target = (cash.activities || []).find((a) => a.id === activityId);
    if (!target) return cash;

    const amt = Math.round(Number(target.amount) || 0);
    const appliedDelta = computeWalletBalanceDelta(
      target.type,
      amt,
      target.paymentMethod || 'cash'
    );
    const nextBalance = Math.max(
      0,
      Math.round((Number(cash.walletBalance) || 0) - appliedDelta)
    );
    const remaining = (cash.activities || []).filter((a) => a.id !== activityId);

    return await saveCashflowRaw(shopId, {
      walletBalance: nextBalance,
      activities: remaining,
    });
  } catch {
    return await getCashflow();
  }
};

export const getProducts = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.PRODUCTS));
    let list;
    if (raw === null) {
      list = shopId === DEMO_SHOP_ID ? createDemoProducts() : [];
    } else {
      const parsed = JSON.parse(raw);
      list = (parsed || []).map((p) => ({
        ...p,
        name: normalizeSnackName(p.name),
      }));
    }
    setShopCachePart(shopId, 'products', list);
    return list;
  } catch {
    return [];
  }
};

export const addProduct = async (prod) => {
  try {
    const shopId = await resolveShopId();
    const list = await getProducts();
    const existingIdx = list.findIndex((p) => p.id === prod.id);
    let updated;
    if (existingIdx >= 0) {
      updated = list.map((p, idx) => (idx === existingIdx ? { ...p, ...prod } : p));
    } else {
      updated = [
        { ...prod, id: prod.id || 'p_' + Date.now(), stock: prod.stock ?? 40 },
        ...list,
      ];
    }
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.PRODUCTS),
      JSON.stringify(updated)
    );
    setShopCachePart(shopId, 'products', updated);
    return updated;
  } catch {
    return [];
  }
};

export const deleteProduct = async (productId) => {
  try {
    const shopId = await resolveShopId();
    const list = await getProducts();
    const updated = list.filter((p) => p.id !== productId);
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.PRODUCTS),
      JSON.stringify(updated)
    );
    setShopCachePart(shopId, 'products', updated);
    return updated;
  } catch {
    return [];
  }
};

export const decrementProductsStock = async (cartItems) => {
  try {
    const shopId = await resolveShopId();
    const list = await getProducts();
    const qtyMap = {};
    for (const item of cartItems || []) {
      qtyMap[item.id] = (qtyMap[item.id] || 0) + (Number(item.qty) || 0);
    }
    const updated = list.map((p) =>
      qtyMap[p.id]
        ? { ...p, stock: Math.max(0, (Number(p.stock) || 0) - qtyMap[p.id]) }
        : p
    );
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.PRODUCTS),
      JSON.stringify(updated)
    );
    setShopCachePart(shopId, 'products', updated);
    return updated;
  } catch {
    return [];
  }
};

export const getRecipe = async () => {
  try {
    const prods = await getProducts();
    return prods[0] || null;
  } catch {
    return null;
  }
};

export const getConsignment = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.CONSIGNMENT));
    const parsed = raw !== null ? JSON.parse(raw) : shopId === DEMO_SHOP_ID ? createDemoConsignment() : {};
    const normalized = {};
    for (const [key, val] of Object.entries(parsed || {})) {
      normalized[key] = normalizeConsignmentSession(val, key);
    }
    setShopCachePart(shopId, 'consignment', normalized);
    return normalized;
  } catch {
    return {};
  }
};

export const saveConsignment = async (sessionMap) => {
  try {
    const shopId = await resolveShopId();
    const normalized = {};
    for (const [key, val] of Object.entries(sessionMap || {})) {
      normalized[key] = normalizeConsignmentSession(val, key);
    }
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.CONSIGNMENT),
      JSON.stringify(normalized)
    );
    setShopCachePart(shopId, 'consignment', normalized);
    return normalized;
  } catch {
    return sessionMap || {};
  }
};

export const addPosTransaction = async (
  totalAmount,
  itemsCount,
  cartItems = [],
  receiptData = null,
  paymentMethod = 'cash'
) => {
  try {
    const val = Math.round(Number(totalAmount) || 0);
    const method = paymentMethod === 'qris' ? 'qris' : 'cash';
    if (cartItems.length > 0) {
      await decrementProductsStock(cartItems);
    }
    return await addIncomeTransaction(
      'Penjualan Kasir Lapak',
      method === 'qris'
        ? `${itemsCount} kue terjual (QRIS)`
        : `${itemsCount} kue terjual langsung`,
      val,
      method === 'qris' ? 'Kasir QRIS' : 'Kasir Lapak',
      'pos',
      receiptData,
      null,
      method
    );
  } catch {
    return createEmptyCashflow(0);
  }
};

export const getStockItems = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.STOCK_ITEMS));
    const list =
      raw !== null ? JSON.parse(raw) : shopId === DEMO_SHOP_ID ? createDemoStockItems() : [];
    setShopCachePart(shopId, 'stockItems', list);
    return list;
  } catch {
    return [];
  }
};

export const saveStockItems = async (items) => {
  try {
    const shopId = await resolveShopId();
    const safeList = items || [];
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.STOCK_ITEMS),
      JSON.stringify(safeList)
    );
    setShopCachePart(shopId, 'stockItems', safeList);
    return safeList;
  } catch {
    return items || [];
  }
};

const parseQuantityIncrement = (qtyText = '', fallback = 1) => {
  const parenMatch = String(qtyText).match(/\((\d+(?:[.,]\d+)?)/);
  if (parenMatch) {
    const val = parseFloat(parenMatch[1].replace(',', '.'));
    if (!isNaN(val) && val > 0) return val;
  }
  const leadMatch = String(qtyText).match(/(\d+(?:[.,]\d+)?)/);
  if (leadMatch) {
    const val = parseFloat(leadMatch[1].replace(',', '.'));
    if (!isNaN(val) && val > 0) return val;
  }
  return Math.max(1, Number(fallback) || 1);
};

const tokenizeIngredient = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['bahan', 'kue', 'segar', 'negeri', 'sawit'].includes(w));

const matchesStockItem = (marketItem, stockItem) => {
  const mName = String(marketItem?.name || '').toLowerCase().trim();
  const sName = String(stockItem?.name || '').toLowerCase().trim();
  if (!mName || !sName) return false;
  if (mName === sName || mName.includes(sName) || sName.includes(mName)) {
    return true;
  }
  const mTokens = tokenizeIngredient(mName);
  const sTokens = tokenizeIngredient(sName);
  const overlap = sTokens.filter((t) => mTokens.includes(t));
  if (overlap.length >= 2) return true;
  if (overlap.length === 1 && marketItem?.icon && stockItem?.icon && marketItem.icon === stockItem.icon) {
    return true;
  }
  return false;
};

/**
 * Otomatis mengisi ulang stok bahan di Gudang Stok berdasarkan daftar item Belanja Subuh yang dicentang.
 */
export const restockFromMarketItems = async (checkedMarketItems = []) => {
  try {
    if (!Array.isArray(checkedMarketItems) || checkedMarketItems.length === 0) {
      return { restockedCount: 0, restockedNames: [], stockItems: [] };
    }
    const stockList = await getStockItems();
    if (!stockList || stockList.length === 0) {
      return { restockedCount: 0, restockedNames: [], stockItems: [] };
    }

    const restockedNames = [];
    const updatedStock = stockList.map((stock) => {
      const matched = checkedMarketItems.filter((m) => matchesStockItem(m, stock));
      if (matched.length === 0) return stock;

      const added = matched.reduce(
        (sum, m) => sum + parseQuantityIncrement(m.qtyNeeded || m.qty, stock.minNum || 1),
        0
      );
      const nextNum = Math.round(((Number(stock.numQty) || 0) + added) * 10) / 10;
      const minVal = Math.max(0.1, Number(stock.minNum) || 1);
      const nextCap = Math.min(100, Math.max(10, Math.round((nextNum / (minVal * 3)) * 100)));
      const unitStr = stock.unit || 'unit';
      restockedNames.push(stock.name);

      return {
        ...stock,
        numQty: nextNum,
        qty: `${nextNum} ${unitStr}`,
        cap: nextCap,
        status: nextNum <= minVal ? 'critical' : 'safe',
      };
    });

    if (restockedNames.length > 0) {
      await saveStockItems(updatedStock);
    }

    return {
      restockedCount: restockedNames.length,
      restockedNames,
      stockItems: updatedStock,
    };
  } catch {
    return { restockedCount: 0, restockedNames: [], stockItems: [] };
  }
};

export const getMarketItems = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.MARKET_ITEMS));
    const list =
      raw !== null ? JSON.parse(raw) : shopId === DEMO_SHOP_ID ? createDemoMarketItems() : [];
    setShopCachePart(shopId, 'marketItems', list);
    return list;
  } catch {
    return [];
  }
};

export const saveMarketItems = async (items) => {
  try {
    const shopId = await resolveShopId();
    const safeList = items || [];
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.MARKET_ITEMS),
      JSON.stringify(safeList)
    );
    setShopCachePart(shopId, 'marketItems', safeList);
    return safeList;
  } catch {
    return items || [];
  }
};

export const getDebts = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.DEBTS));
    const list =
      raw !== null ? JSON.parse(raw) : shopId === DEMO_SHOP_ID ? createDemoDebts() : [];
    setShopCachePart(shopId, 'debts', list);
    return list;
  } catch {
    return [];
  }
};

export const saveDebts = async (debts) => {
  try {
    const shopId = await resolveShopId();
    const safeList = debts || [];
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.DEBTS),
      JSON.stringify(safeList)
    );
    setShopCachePart(shopId, 'debts', safeList);
    return safeList;
  } catch {
    return debts || [];
  }
};

export const addDebtRecord = async (record) => {
  try {
    const list = await getDebts();
    const newRecord = {
      id: 'd_' + Date.now(),
      daysLate: 0,
      status: 'unpaid',
      dueDate: 'Hari Ini (Sesi Sore)',
      ...record,
    };
    const updated = [newRecord, ...list];
    await saveDebts(updated);
    if (record.canteenId && record.amount) {
      await updateCanteenDebt(record.canteenId, Math.round(Number(record.amount) || 0));
    }
    return updated;
  } catch {
    return [];
  }
};

export const settleDebtRecord = async (debtId) => {
  try {
    const list = await getDebts();
    const target = list.find((d) => d.id === debtId);
    const updated = list.filter((d) => d.id !== debtId);
    await saveDebts(updated);
    if (target) {
      await addIncomeTransaction(
        target.canteenName,
        `Pelunasan piutang (${target.items})`,
        target.amount,
        'Pelunasan Piutang',
        'debt_payment'
      );
      if (target.canteenId) {
        await updateCanteenDebt(target.canteenId, -Math.round(Number(target.amount) || 0));
      }
    }
    return updated;
  } catch {
    return [];
  }
};

export const getDrawerCheck = async () => {
  try {
    const shopId = await resolveShopId();
    const raw = await dbStore.getItem(getShopKey(shopId, SHOP_PARTS.DRAWER_CHECK));
    const parsed =
      raw !== null ? JSON.parse(raw) : shopId === DEMO_SHOP_ID ? createDemoDrawerCheck() : null;
    const record = parsed
      ? {
          ...parsed,
          checkedAt: normalizeTime24(parsed.checkedAt) || parsed.checkedAt || '',
        }
      : null;
    setShopCachePart(shopId, 'drawerCheck', record);
    return record;
  } catch {
    return null;
  }
};

export const saveDrawerCheck = async (systemBalance, physicalAmount) => {
  try {
    const shopId = await resolveShopId();
    const sys = Math.round(Number(systemBalance) || 0);
    const phys = Math.round(Number(physicalAmount) || 0);
    const diff = phys - sys;
    const now = new Date();
    const timeStr = formatTime24(now);
    const record = {
      systemBalance: sys,
      physicalAmount: phys,
      diff,
      status: diff === 0 ? 'matched' : diff > 0 ? 'surplus' : 'shortage',
      checkedAt: timeStr,
    };
    await dbStore.setItem(
      getShopKey(shopId, SHOP_PARTS.DRAWER_CHECK),
      JSON.stringify(record)
    );
    setShopCachePart(shopId, 'drawerCheck', record);
    return record;
  } catch {
    return null;
  }
};

export const resetAllData = async () => {
  try {
    const shopId = await resolveShopId();
    if (shopId === DEMO_SHOP_ID) {
      await seedDemoShopIfNeeded(true);
      await preloadActiveShopCache(DEMO_SHOP_ID);
      return true;
    }
    const currentProfile = await getProfile();
    const pairs = [
      [getShopKey(shopId, SHOP_PARTS.PROFILE), JSON.stringify(currentProfile)],
      [getShopKey(shopId, SHOP_PARTS.PRODUCTS), JSON.stringify([])],
      [getShopKey(shopId, SHOP_PARTS.RECIPES), JSON.stringify([])],
      [getShopKey(shopId, SHOP_PARTS.CANTEENS), JSON.stringify([])],
      [getShopKey(shopId, SHOP_PARTS.CASHFLOW), JSON.stringify(createEmptyCashflow(0))],
      [getShopKey(shopId, SHOP_PARTS.CONSIGNMENT), JSON.stringify({})],
      [getShopKey(shopId, SHOP_PARTS.STOCK_ITEMS), JSON.stringify([])],
      [getShopKey(shopId, SHOP_PARTS.MARKET_ITEMS), JSON.stringify([])],
      [getShopKey(shopId, SHOP_PARTS.DEBTS), JSON.stringify([])],
      [getShopKey(shopId, SHOP_PARTS.DRAWER_CHECK), JSON.stringify(null)],
    ];
    await dbStore.multiSet(pairs);
    await preloadActiveShopCache(shopId);
    return true;
  } catch {
    return false;
  }
};

export const exportBackupJSON = async () => {
  try {
    const [
      profile,
      canteens,
      products,
      recipe,
      cashflow,
      consignment,
      stock,
      market,
      debts,
      drawerCheck,
    ] = await Promise.all([
      getProfile(),
      getCanteens(),
      getProducts(),
      getRecipe(),
      getCashflow(),
      getConsignment(),
      getStockItems(),
      getMarketItems(),
      getDebts(),
      getDrawerCheck(),
    ]);

    const backupData = {
      appName: 'KantinBite',
      version: '2.0.0',
      exportDate: new Date().toISOString(),
      profile,
      canteens,
      products,
      recipe,
      cashflow,
      consignment,
      stock,
      market,
      debts,
      drawerCheck,
    };
    return JSON.stringify(backupData, null, 2);
  } catch (err) {
    console.error('Export Backup Error:', err);
    throw err;
  }
};

export const restoreBackupJSON = async (jsonString) => {
  try {
    const shopId = await resolveShopId();
    const data = JSON.parse(jsonString);
    if (!data.profile && data.appName !== 'KantinBite') {
      throw new Error('Format salinan data tidak sesuai.');
    }
    if (data.profile) await saveProfile(data.profile);
    if (data.canteens) await saveCanteens(data.canteens);
    if (data.products) {
      await dbStore.setItem(
        getShopKey(shopId, SHOP_PARTS.PRODUCTS),
        JSON.stringify(data.products)
      );
    }
    if (data.cashflow) await saveCashflowRaw(shopId, data.cashflow);
    if (data.consignment) await saveConsignment(data.consignment);
    if (data.stock) await saveStockItems(data.stock);
    if (data.market) await saveMarketItems(data.market);
    if (data.debts) await saveDebts(data.debts);
    if (data.drawerCheck !== undefined) {
      await dbStore.setItem(
        getShopKey(shopId, SHOP_PARTS.DRAWER_CHECK),
        JSON.stringify(data.drawerCheck)
      );
    }
    await preloadActiveShopCache(shopId);
    return true;
  } catch (err) {
    console.error('Restore Backup Error:', err);
    throw err;
  }
};
