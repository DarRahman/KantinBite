import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER_PROFILE: '@kantinbite_user_profile',
  RECIPES: '@kantinbite_recipes',
  PRODUCTS: '@kantinbite_products',
  CANTEENS: '@kantinbite_canteens',
  CASHFLOW: '@kantinbite_cashflow',
  CONSIGNMENT: '@kantinbite_consignment',
  STOCK_ITEMS: '@kantinbite_stock_items',
  MARKET_ITEMS: '@kantinbite_market_items',
  DEBTS: '@kantinbite_debts',
  DRAWER_CHECK: '@kantinbite_drawer_check',
};

const daysAgoISO = (days, hour = 9, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const DEFAULT_PROFILE = {
  businessName: 'Dapur Berkah Bunda',
  ownerName: 'Bunda Sumiati',
  pin: '123456',
  phone: '081234567890',
  address: 'Jl. Kartini No. 18, Kejaksan',
  isLoggedIn: false,
};

const DEFAULT_CANTEENS = [
  {
    id: 'c1',
    name: 'Kantin Fakultas Teknik',
    pic: 'Pak Joko Sutrisno',
    phone: '081298765432',
    address: 'Lantai 1 Gedung Sayap Barat',
    dropSchedule: '06:30 Pagi',
    fee: 400,
    avgSold: '42 pcs / hari',
    favoriteMenu: 'Risol Ayam',
    absorption: 92,
    debt: 0,
    avatarVariant: 0,
  },
  {
    id: 'c2',
    name: 'Kantin Gedung Utama',
    pic: 'Bu Siti Khodijah',
    phone: '081345678901',
    address: 'Pujasera Utama Kampus',
    dropSchedule: '06:45 Pagi',
    fee: 500,
    avgSold: '35 pcs / hari',
    favoriteMenu: 'Pastel Sayur',
    absorption: 85,
    debt: 35000,
    avatarVariant: 1,
  },
  {
    id: 'c3',
    name: 'Warung Kopi Kampus',
    pic: 'Bang Hendra',
    phone: '085712345678',
    address: 'Area Parkir Timur',
    dropSchedule: '07:00 Pagi',
    fee: 300,
    avgSold: '26 pcs / hari',
    favoriteMenu: 'Dadar Gulung',
    absorption: 88,
    debt: 15000,
    avatarVariant: 2,
  },
];

const DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    name: 'Risol Ayam',
    price: 1200,
    retailPrice: 1200,
    cost: 600,
    unitHpp: 600,
    stock: 50,
    type: 'risoles',
    icon: 'risoles_rogout',
    batchPortions: 50,
    canteenCut: 200,
    netProfit: 400,
    category: 'Gorengan Gurih',
    ingredientsSummary: 'Terigu Segitiga 500g, Ayam Suwir & Wortel, Telur & Panir, Minyak & Gas',
    ingredients: [
      { id: 'i1', name: 'Tepung Segitiga 500g', qty: '500 gram', cost: 6000, icon: 'wheat_flour' },
      { id: 'i2', name: 'Minyak Goreng & Telur', qty: '2 Butir & Minyak', cost: 8000, icon: 'egg_raw' },
      { id: 'i3', name: 'Ayam Suwir & Sayuran', qty: 'Isian Rogout', cost: 10000, icon: 'meat_chicken' },
      { id: 'i4', name: 'Gas LPG & Mika Plastik', qty: 'Operasional', cost: 6000, icon: 'gas_cylinder' },
    ],
    totalBatchCost: 30000,
  },
  {
    id: 'p2',
    name: 'Pastel Sayur',
    price: 1500,
    retailPrice: 1500,
    cost: 750,
    unitHpp: 750,
    stock: 35,
    type: 'pastel',
    icon: 'pastel_telur',
    batchPortions: 50,
    canteenCut: 300,
    netProfit: 450,
    category: 'Gorengan Gurih',
    ingredientsSummary: 'Terigu Cakra 500g, Telur Rebus & Wortel, Ayam Cincang, Minyak & Gas',
    ingredients: [
      { id: 'i1', name: 'Tepung Cakra 500g', qty: '500 gram', cost: 7000, icon: 'wheat_flour' },
      { id: 'i2', name: 'Telur Rebus & Wortel', qty: '4 Butir & Wortel', cost: 12000, icon: 'egg_raw' },
      { id: 'i3', name: 'Daging Ayam Cincang', qty: '250 gram', cost: 10000, icon: 'meat_chicken' },
      { id: 'i4', name: 'Minyak Goreng & Gas', qty: 'Alokasi Masak', cost: 8500, icon: 'oil_butter' },
    ],
    totalBatchCost: 37500,
  },
  {
    id: 'p3',
    name: 'Dadar Gulung',
    price: 1000,
    retailPrice: 1000,
    cost: 500,
    unitHpp: 500,
    stock: 40,
    type: 'dadar',
    icon: 'dadar_gulung',
    batchPortions: 50,
    canteenCut: 200,
    netProfit: 300,
    category: 'Kue Basah',
    ingredientsSummary: 'Tepung & Sari Pandan, Kelapa Parut & Gula Aren, Santan Kental, Plastik OPP',
    ingredients: [
      { id: 'i1', name: 'Tepung & Daun Suji', qty: 'Adonan Hijau', cost: 5000, icon: 'wheat_flour' },
      { id: 'i2', name: 'Kelapa Parut & Gula Jawa', qty: 'Unti Manis', cost: 9000, icon: 'sugar_cane' },
      { id: 'i3', name: 'Santan Kelapa Gurih', qty: '500 ml', cost: 6000, icon: 'oil_butter' },
      { id: 'i4', name: 'Gas LPG & Plastik OPP', qty: 'Kemasan', cost: 5000, icon: 'package_box' },
    ],
    totalBatchCost: 25000,
  },
  {
    id: 'p4',
    name: 'Lemper Ayam',
    price: 1500,
    retailPrice: 1500,
    cost: 700,
    unitHpp: 700,
    stock: 30,
    type: 'lemper',
    icon: 'lemper_ayam',
    batchPortions: 40,
    canteenCut: 300,
    netProfit: 500,
    category: 'Kue Basah',
    ingredientsSummary: 'Beras Ketan Pulen, Ayam Suwir Bumbu Santan, Daun Pisang & Lidi',
    ingredients: [
      { id: 'i1', name: 'Beras Ketan Putih', qty: '500 gram', cost: 8000, icon: 'wheat_flour' },
      { id: 'i2', name: 'Daging Ayam Suwir', qty: '300 gram', cost: 12000, icon: 'meat_chicken' },
      { id: 'i3', name: 'Santan Kental Gurih', qty: '400 ml', cost: 5000, icon: 'oil_butter' },
      { id: 'i4', name: 'Daun Pisang & Lidi', qty: '2 Ikat', cost: 3000, icon: 'package_box' },
    ],
    totalBatchCost: 28000,
  },
  {
    id: 'p5',
    name: 'Klepon',
    price: 1000,
    retailPrice: 1000,
    cost: 450,
    unitHpp: 450,
    stock: 45,
    type: 'klepon',
    icon: 'klepon_pandan',
    batchPortions: 50,
    canteenCut: 200,
    netProfit: 350,
    category: 'Manis',
    ingredientsSummary: 'Tepung Ketan, Sari Pandan Asli, Gula Aren Sisir, Kelapa Parut Kukus',
    ingredients: [
      { id: 'i1', name: 'Tepung Ketan Putih', qty: '500 gram', cost: 9000, icon: 'wheat_flour' },
      { id: 'i2', name: 'Gula Aren & Kelapa Parut', qty: 'Isian & Baluran', cost: 9500, icon: 'sugar_cane' },
      { id: 'i3', name: 'Daun Pandan & Mika', qty: 'Pewangi & Wadah', cost: 4000, icon: 'package_box' },
    ],
    totalBatchCost: 22500,
  },
  {
    id: 'p6',
    name: 'Donat Kentang',
    price: 2000,
    retailPrice: 2000,
    cost: 950,
    unitHpp: 950,
    stock: 28,
    type: 'donat',
    icon: 'donat_kentang',
    batchPortions: 30,
    canteenCut: 400,
    netProfit: 650,
    category: 'Manis',
    ingredientsSummary: 'Tepung Cakra, Kentang Kukus Halus, Telur & Mentega, Gula Halus',
    ingredients: [
      { id: 'i1', name: 'Tepung & Kentang Kukus', qty: '500g + 250g', cost: 11500, icon: 'wheat_flour' },
      { id: 'i2', name: 'Telur, Ragi & Mentega', qty: 'Pengembang', cost: 10000, icon: 'egg_raw' },
      { id: 'i3', name: 'Minyak & Gula Halus', qty: 'Goreng & Tabur', cost: 7000, icon: 'oil_butter' },
    ],
    totalBatchCost: 28500,
  },
];

const DEFAULT_RECIPE = DEFAULT_PRODUCTS[0];

const DEFAULT_CASHFLOW = {
  walletBalance: 888000,
  totalIncomeToday: 358000,
  totalExpenseToday: 150000,
  weeklyTrend: [
    { day: 'Sen', amount: 240000 },
    { day: 'Sel', amount: 310000 },
    { day: 'Rab', amount: 280000 },
    { day: 'Kam', amount: 350000 },
    { day: 'Jum', amount: 390000 },
    { day: 'Sab', amount: 420000 },
    { day: 'Min', amount: 358000 },
  ],
  activities: [
    {
      id: 'act1',
      title: 'Kantin Fakultas Teknik',
      subtitle: 'Setoran 25 Risol Ayam & 12 Pastel Sayur',
      amount: 120000,
      type: 'income',
      source: 'consignment',
      tag: 'Setoran Kantin',
      time: '16:10',
      dateISO: daysAgoISO(0, 16, 10),
    },
    {
      id: 'act2',
      title: 'Penjualan Kasir Lapak',
      subtitle: '48 pcs Aneka Jajanan Pagi',
      amount: 148000,
      type: 'income',
      source: 'pos',
      tag: 'Kasir Lapak',
      time: '10:25',
      dateISO: daysAgoISO(0, 10, 25),
    },
    {
      id: 'act3',
      title: 'Warung Kopi Kampus',
      subtitle: 'Setoran 20 Dadar Gulung & 15 Lemper',
      amount: 90000,
      type: 'income',
      source: 'consignment',
      tag: 'Setoran Kantin',
      time: '15:40',
      dateISO: daysAgoISO(0, 15, 40),
    },
    {
      id: 'act4',
      title: 'Belanja Pasar Subuh',
      subtitle: 'Tepung Segitiga, Minyak & Telur',
      amount: 150000,
      type: 'expense',
      source: 'market_shopping',
      tag: 'Belanja Subuh',
      time: '05:15',
      dateISO: daysAgoISO(0, 5, 15),
    },
    {
      id: 'act5',
      title: 'Kantin Gedung Utama',
      subtitle: 'Pelunasan Titipan Kemarin',
      amount: 185000,
      type: 'income',
      source: 'debt_payment',
      tag: 'Pelunasan Piutang',
      time: '16:05',
      dateISO: daysAgoISO(1, 16, 5),
    },
    {
      id: 'act6',
      title: 'Belanja Bahan Baku',
      subtitle: 'Ayam Fillet, Wortel & Daun Pisang',
      amount: 135000,
      type: 'expense',
      source: 'market_shopping',
      tag: 'Belanja Subuh',
      time: '05:20',
      dateISO: daysAgoISO(1, 5, 20),
    },
    {
      id: 'act7',
      title: 'Penjualan Kasir Lapak',
      subtitle: '65 pcs Jajanan Akhir Pekan',
      amount: 215000,
      type: 'income',
      source: 'pos',
      tag: 'Kasir Lapak',
      time: '11:15',
      dateISO: daysAgoISO(3, 11, 15),
    },
    {
      id: 'act8',
      title: 'Setoran 3 Mitra Kantin',
      subtitle: 'Rekap Mingguan Pekan Lalu',
      amount: 480000,
      type: 'income',
      source: 'consignment',
      tag: 'Setoran Kantin',
      time: '16:45',
      dateISO: daysAgoISO(10, 16, 45),
    },
  ],
};

// Mendukung format multi-kue (items[]) per kantin mitra sekaligus backward-compatible
const DEFAULT_CONSIGNMENT = {
  c1: {
    partnerId: 'c1',
    partnerName: 'Kantin Fakultas Teknik',
    picName: 'Pak Joko Sutrisno',
    mode: 'afternoon',
    status: 'settled',
    isPaid: true,
    noteCode: '#KB-261101',
    dateISO: daysAgoISO(0, 6, 30),
    items: [
      {
        productId: 'p1',
        name: 'Risol Ayam',
        icon: 'risoles_rogout',
        unitNetPrice: 1000,
        initialQty: 30,
        returnQty: 5,
        soldQty: 25,
        subtotal: 25000,
      },
      {
        productId: 'p2',
        name: 'Pastel Sayur',
        icon: 'pastel_telur',
        unitNetPrice: 1200,
        initialQty: 20,
        returnQty: 2,
        soldQty: 18,
        subtotal: 21600,
      },
    ],
    initialQty: 50,
    returnQty: 7,
    soldQty: 43,
    totalDue: 46600,
  },
  c2: {
    partnerId: 'c2',
    partnerName: 'Kantin Gedung Utama',
    picName: 'Bu Siti Khodijah',
    mode: 'afternoon',
    status: 'active',
    isPaid: false,
    noteCode: '#KB-261102',
    dateISO: daysAgoISO(0, 6, 45),
    items: [
      {
        productId: 'p2',
        name: 'Pastel Sayur',
        icon: 'pastel_telur',
        unitNetPrice: 1200,
        initialQty: 25,
        returnQty: 3,
        soldQty: 22,
        subtotal: 26400,
      },
      {
        productId: 'p4',
        name: 'Lemper Ayam',
        icon: 'lemper_ayam',
        unitNetPrice: 1200,
        initialQty: 15,
        returnQty: 2,
        soldQty: 13,
        subtotal: 15600,
      },
    ],
    initialQty: 40,
    returnQty: 5,
    soldQty: 35,
    totalDue: 42000,
  },
  c3: {
    partnerId: 'c3',
    partnerName: 'Warung Kopi Kampus',
    picName: 'Bang Hendra',
    mode: 'morning',
    status: 'active',
    isPaid: true,
    noteCode: '#KB-261103',
    dateISO: daysAgoISO(0, 7, 0),
    items: [
      {
        productId: 'p3',
        name: 'Dadar Gulung',
        icon: 'dadar_gulung',
        unitNetPrice: 800,
        initialQty: 30,
        returnQty: 0,
        soldQty: 30,
        subtotal: 24000,
      },
    ],
    initialQty: 30,
    returnQty: 0,
    soldQty: 30,
    totalDue: 24000,
  },
};

const DEFAULT_STOCK_ITEMS = [
  { id: '1', name: 'Tepung Terigu', qty: '4.5 kg', numQty: 4.5, unit: 'kg', min: '2 kg', minNum: 2, cap: 75, status: 'safe', icon: 'wheat_flour', category: 'Bahan Kering' },
  { id: '2', name: 'Telur Ayam', qty: '38 Butir', numQty: 38, unit: 'Butir', min: '15 Butir', minNum: 15, cap: 65, status: 'safe', icon: 'egg_raw', category: 'Bahan Basah' },
  { id: '3', name: 'Minyak Goreng', qty: '0.8 Liter', numQty: 0.8, unit: 'Liter', min: '2 Liter', minNum: 2, cap: 20, status: 'critical', icon: 'oil_butter', category: 'Bahan Basah' },
  { id: '4', name: 'Gas LPG 3kg', qty: '1 Tabung', numQty: 1, unit: 'Tabung', min: '2 Tabung', minNum: 2, cap: 25, status: 'critical', icon: 'gas_cylinder', category: 'Operasional' },
  { id: '5', name: 'Gula Pasir & Aren', qty: '3.0 kg', numQty: 3.0, unit: 'kg', min: '1 kg', minNum: 1, cap: 80, status: 'safe', icon: 'sugar_cane', category: 'Bahan Kering' },
  { id: '6', name: 'Daging Dada Ayam', qty: '2.5 kg', numQty: 2.5, unit: 'kg', min: '1 kg', minNum: 1, cap: 70, status: 'safe', icon: 'meat_chicken', category: 'Bahan Basah' },
  { id: '7', name: 'Wortel & Kentang', qty: '1.8 kg', numQty: 1.8, unit: 'kg', min: '1 kg', minNum: 1, cap: 60, status: 'safe', icon: 'carrot_veg', category: 'Bahan Basah' },
  { id: '8', name: 'Mika Plastik Kue', qty: '80 Pcs', numQty: 80, unit: 'Pcs', min: '30 Pcs', minNum: 30, cap: 85, status: 'safe', icon: 'package_box', category: 'Operasional' },
];

const DEFAULT_MARKET_ITEMS = [
  { id: 'b1', name: 'Telur Ayam Negeri', qtyNeeded: '3 Kg (48 butir)', estCost: 78000, icon: 'egg_raw', checked: false, note: 'Pilih cangkang cokelat tebal' },
  { id: 'b2', name: 'Minyak Goreng Sawit', qtyNeeded: '4 Liter', estCost: 64000, icon: 'oil_butter', checked: true, note: 'Untuk gorengan risoles pagi' },
  { id: 'b3', name: 'Daging Dada Ayam Fillet', qtyNeeded: '1.5 Kg', estCost: 54000, icon: 'meat_chicken', checked: false, note: 'Rebus suwir isian kue' },
  { id: 'b4', name: 'Wortel Segar Manis', qtyNeeded: '2 Kg', estCost: 28000, icon: 'carrot_veg', checked: false, note: 'Potong dadu kecil rogout' },
  { id: 'b5', name: 'Plastik Mika Snack 7C', qtyNeeded: '2 Pack (100 pcs)', estCost: 24000, icon: 'package_box', checked: true, note: 'Wadah eceran lapak' },
  { id: 'b6', name: 'Gula Pasir & Daun Pisang', qtyNeeded: '1 Kg + 2 Ikat', estCost: 23000, icon: 'sugar_cane', checked: false, note: 'Pembungkus lemper harum' },
];

const DEFAULT_DEBTS = [
  {
    id: 'd1',
    canteenId: 'c2',
    canteenName: 'Kantin Gedung Utama',
    pic: 'Bu Siti Khodijah',
    phone: '081345678901',
    amount: 35000,
    dueDate: 'Kemarin (Sesi Sore)',
    items: '22 Pastel Sayur & 10 Risol Ayam',
    daysLate: 1,
    status: 'unpaid',
  },
  {
    id: 'd2',
    canteenId: 'c3',
    canteenName: 'Warung Kopi Kampus',
    pic: 'Bang Hendra',
    phone: '085712345678',
    amount: 15000,
    dueDate: 'Hari Ini (16.00 WIB)',
    items: '18 Dadar Gulung',
    daysLate: 0,
    status: 'unpaid',
  },
];

const DEFAULT_DRAWER_CHECK = {
  systemBalance: 888000,
  physicalAmount: 888000,
  diff: 0,
  status: 'matched',
  checkedAt: '16.15',
};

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

export const initStorage = async () => {
  try {
    const pairs = [
      [KEYS.USER_PROFILE, DEFAULT_PROFILE],
      [KEYS.PRODUCTS, DEFAULT_PRODUCTS],
      [KEYS.RECIPES, [DEFAULT_RECIPE]],
      [KEYS.CASHFLOW, DEFAULT_CASHFLOW],
      [KEYS.CANTEENS, DEFAULT_CANTEENS],
      [KEYS.CONSIGNMENT, DEFAULT_CONSIGNMENT],
      [KEYS.STOCK_ITEMS, DEFAULT_STOCK_ITEMS],
      [KEYS.MARKET_ITEMS, DEFAULT_MARKET_ITEMS],
      [KEYS.DEBTS, DEFAULT_DEBTS],
      [KEYS.DRAWER_CHECK, DEFAULT_DRAWER_CHECK],
    ];
    for (const [key, fallback] of pairs) {
      const existing = await AsyncStorage.getItem(key);
      if (!existing) {
        await AsyncStorage.setItem(key, JSON.stringify(fallback));
      }
    }
  } catch (err) {
    console.error('Storage Init Error:', err);
  }
};

export const seedInitialData = initStorage;

export const getProfile = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
    return data ? { ...DEFAULT_PROFILE, ...JSON.parse(data) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
};

export const saveProfile = async (newProfile) => {
  try {
    const current = await getProfile();
    const merged = { ...current, ...newProfile };
    await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(merged));
    return merged;
  } catch {
    return DEFAULT_PROFILE;
  }
};

export const getCanteens = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CANTEENS);
    return data ? JSON.parse(data) : DEFAULT_CANTEENS;
  } catch {
    return DEFAULT_CANTEENS;
  }
};

export const saveCanteens = async (list) => {
  try {
    await AsyncStorage.setItem(KEYS.CANTEENS, JSON.stringify(list));
    return list;
  } catch {
    return list;
  }
};

export const addCanteen = async (canteen) => {
  try {
    const list = await getCanteens();
    const updated = [
      ...list,
      {
        id: 'c_' + Date.now(),
        debt: 0,
        address: 'Area Kantin Mitra',
        dropSchedule: '06:30 Pagi',
        fee: 300,
        avgSold: '25 pcs / hari',
        favoriteMenu: 'Risol Ayam',
        absorption: 86,
        ...canteen,
      },
    ];
    await AsyncStorage.setItem(KEYS.CANTEENS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_CANTEENS;
  }
};

export const updateCanteenDebt = async (canteenId, deltaAmount) => {
  try {
    const list = await getCanteens();
    const updated = list.map((c) =>
      c.id === canteenId ? { ...c, debt: Math.max(0, Math.round((Number(c.debt) || 0) + deltaAmount)) } : c
    );
    await AsyncStorage.setItem(KEYS.CANTEENS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_CANTEENS;
  }
};

export const getCashflow = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CASHFLOW);
    const parsed = data ? JSON.parse(data) : DEFAULT_CASHFLOW;
    const activities = (parsed.activities || []).map((act) => ({
      ...act,
      dateISO: act.dateISO || daysAgoISO(0, 9, 0),
      source:
        act.source ||
        (act.type === 'expense'
          ? 'market_shopping'
          : (act.tag || '').toLowerCase().includes('kasir')
          ? 'pos'
          : 'consignment'),
    }));
    return { ...DEFAULT_CASHFLOW, ...parsed, activities };
  } catch {
    return DEFAULT_CASHFLOW;
  }
};

export const addIncomeTransaction = async (
  title,
  subtitle,
  amount,
  tag = 'Setoran Kantin',
  source = 'consignment'
) => {
  try {
    const cash = await getCashflow();
    const val = Math.round(Number(amount) || 0);
    const now = new Date();
    const newActivity = {
      id: 'inc_' + Date.now(),
      title: title || 'Pemasukan Usaha',
      subtitle: subtitle || tag,
      amount: val,
      type: 'income',
      source,
      tag,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateISO: now.toISOString(),
    };
    const updatedTrend = (cash.weeklyTrend || DEFAULT_CASHFLOW.weeklyTrend).map((item, idx, arr) =>
      idx === arr.length - 1 ? { ...item, amount: Math.round((Number(item.amount) || 0) + val) } : item
    );
    const updated = {
      ...cash,
      walletBalance: Math.round((Number(cash.walletBalance) || 0) + val),
      totalIncomeToday: Math.round((Number(cash.totalIncomeToday) || 0) + val),
      weeklyTrend: updatedTrend,
      activities: [newActivity, ...(cash.activities || []).slice(0, 49)],
    };
    await AsyncStorage.setItem(KEYS.CASHFLOW, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_CASHFLOW;
  }
};

export const addExpenseTransaction = async (
  title,
  amount,
  tag = 'Belanja Subuh',
  source = 'market_shopping'
) => {
  try {
    const cash = await getCashflow();
    const cost = Math.round(Number(amount) || 0);
    const now = new Date();
    const newActivity = {
      id: 'exp_' + Date.now(),
      title: title || 'Pengeluaran Dapur',
      subtitle: tag,
      amount: cost,
      type: 'expense',
      source,
      tag,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateISO: now.toISOString(),
    };
    const updated = {
      ...cash,
      walletBalance: Math.max(0, Math.round((Number(cash.walletBalance) || 0) - cost)),
      totalExpenseToday: Math.round((Number(cash.totalExpenseToday) || 0) + cost),
      activities: [newActivity, ...(cash.activities || []).slice(0, 49)],
    };
    await AsyncStorage.setItem(KEYS.CASHFLOW, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_CASHFLOW;
  }
};

export const getProducts = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.PRODUCTS);
    if (!data) return DEFAULT_PRODUCTS;
    const parsed = JSON.parse(data);
    return parsed.map((p) => ({
      ...p,
      name: normalizeSnackName(p.name),
    }));
  } catch {
    return DEFAULT_PRODUCTS;
  }
};

export const addProduct = async (prod) => {
  try {
    const list = await getProducts();
    const existingIdx = list.findIndex((p) => p.id === prod.id);
    let updated;
    if (existingIdx >= 0) {
      updated = list.map((p, idx) => (idx === existingIdx ? { ...p, ...prod } : p));
    } else {
      updated = [{ ...prod, id: prod.id || 'p_' + Date.now(), stock: prod.stock || 40 }, ...list];
    }
    await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_PRODUCTS;
  }
};

export const deleteProduct = async (productId) => {
  try {
    const list = await getProducts();
    const updated = list.filter((p) => p.id !== productId);
    await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_PRODUCTS;
  }
};

export const decrementProductsStock = async (cartItems) => {
  try {
    const list = await getProducts();
    const qtyMap = {};
    for (const item of cartItems || []) {
      qtyMap[item.id] = (qtyMap[item.id] || 0) + (Number(item.qty) || 0);
    }
    const updated = list.map((p) =>
      qtyMap[p.id] ? { ...p, stock: Math.max(0, (Number(p.stock) || 0) - qtyMap[p.id]) } : p
    );
    await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_PRODUCTS;
  }
};

export const getRecipe = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.RECIPES);
    return data ? JSON.parse(data)[0] : DEFAULT_RECIPE;
  } catch {
    return DEFAULT_RECIPE;
  }
};

export const getConsignment = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CONSIGNMENT);
    const raw = data ? JSON.parse(data) : DEFAULT_CONSIGNMENT;
    const normalized = {};
    for (const [key, val] of Object.entries(raw || {})) {
      normalized[key] = normalizeConsignmentSession(val, key);
    }
    return normalized;
  } catch {
    return DEFAULT_CONSIGNMENT;
  }
};

export const saveConsignment = async (sessionMap) => {
  try {
    const normalized = {};
    for (const [key, val] of Object.entries(sessionMap || {})) {
      normalized[key] = normalizeConsignmentSession(val, key);
    }
    await AsyncStorage.setItem(KEYS.CONSIGNMENT, JSON.stringify(normalized));
    return normalized;
  } catch {
    return sessionMap;
  }
};

export const addPosTransaction = async (totalAmount, itemsCount, cartItems = []) => {
  try {
    const val = Math.round(Number(totalAmount) || 0);
    if (cartItems.length > 0) {
      await decrementProductsStock(cartItems);
    }
    return await addIncomeTransaction(
      'Penjualan Kasir Lapak',
      `${itemsCount} kue terjual langsung`,
      val,
      'Kasir Lapak',
      'pos'
    );
  } catch {
    return DEFAULT_CASHFLOW;
  }
};

export const getStockItems = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.STOCK_ITEMS);
    return data ? JSON.parse(data) : DEFAULT_STOCK_ITEMS;
  } catch {
    return DEFAULT_STOCK_ITEMS;
  }
};

export const saveStockItems = async (items) => {
  try {
    await AsyncStorage.setItem(KEYS.STOCK_ITEMS, JSON.stringify(items));
    return items;
  } catch {
    return items;
  }
};

export const getMarketItems = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.MARKET_ITEMS);
    return data ? JSON.parse(data) : DEFAULT_MARKET_ITEMS;
  } catch {
    return DEFAULT_MARKET_ITEMS;
  }
};

export const saveMarketItems = async (items) => {
  try {
    await AsyncStorage.setItem(KEYS.MARKET_ITEMS, JSON.stringify(items));
    return items;
  } catch {
    return items;
  }
};

export const getDebts = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.DEBTS);
    return data ? JSON.parse(data) : DEFAULT_DEBTS;
  } catch {
    return DEFAULT_DEBTS;
  }
};

export const saveDebts = async (debts) => {
  try {
    await AsyncStorage.setItem(KEYS.DEBTS, JSON.stringify(debts));
    return debts;
  } catch {
    return debts;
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
    await AsyncStorage.setItem(KEYS.DEBTS, JSON.stringify(updated));
    if (record.canteenId && record.amount) {
      await updateCanteenDebt(record.canteenId, Math.round(Number(record.amount) || 0));
    }
    return updated;
  } catch {
    return DEFAULT_DEBTS;
  }
};

export const settleDebtRecord = async (debtId) => {
  try {
    const list = await getDebts();
    const target = list.find((d) => d.id === debtId);
    const updated = list.filter((d) => d.id !== debtId);
    await AsyncStorage.setItem(KEYS.DEBTS, JSON.stringify(updated));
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
    return DEFAULT_DEBTS;
  }
};

export const getDrawerCheck = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.DRAWER_CHECK);
    return data ? JSON.parse(data) : DEFAULT_DRAWER_CHECK;
  } catch {
    return DEFAULT_DRAWER_CHECK;
  }
};

export const saveDrawerCheck = async (systemBalance, physicalAmount) => {
  try {
    const sys = Math.round(Number(systemBalance) || 0);
    const phys = Math.round(Number(physicalAmount) || 0);
    const diff = phys - sys;
    const now = new Date();
    const timeStr = now
      .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      .replace(':', '.');
    const record = {
      systemBalance: sys,
      physicalAmount: phys,
      diff,
      status: diff === 0 ? 'matched' : diff > 0 ? 'surplus' : 'shortage',
      checkedAt: timeStr,
    };
    await AsyncStorage.setItem(KEYS.DRAWER_CHECK, JSON.stringify(record));
    return record;
  } catch {
    return DEFAULT_DRAWER_CHECK;
  }
};

export const resetAllData = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    await initStorage();
    return true;
  } catch {
    return false;
  }
};

export const exportBackupJSON = async () => {
  try {
    const [profile, canteens, products, recipe, cashflow, consignment, stock, market, debts, drawerCheck] =
      await Promise.all([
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
    const data = JSON.parse(jsonString);
    if (!data.profile && data.appName !== 'KantinBite') {
      throw new Error('Format salinan data tidak sesuai.');
    }
    if (data.profile) await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(data.profile));
    if (data.canteens) await AsyncStorage.setItem(KEYS.CANTEENS, JSON.stringify(data.canteens));
    if (data.products) await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(data.products));
    if (data.recipe) await AsyncStorage.setItem(KEYS.RECIPES, JSON.stringify([data.recipe]));
    if (data.cashflow) await AsyncStorage.setItem(KEYS.CASHFLOW, JSON.stringify(data.cashflow));
    if (data.consignment) await AsyncStorage.setItem(KEYS.CONSIGNMENT, JSON.stringify(data.consignment));
    if (data.stock) await AsyncStorage.setItem(KEYS.STOCK_ITEMS, JSON.stringify(data.stock));
    if (data.market) await AsyncStorage.setItem(KEYS.MARKET_ITEMS, JSON.stringify(data.market));
    if (data.debts) await AsyncStorage.setItem(KEYS.DEBTS, JSON.stringify(data.debts));
    if (data.drawerCheck) await AsyncStorage.setItem(KEYS.DRAWER_CHECK, JSON.stringify(data.drawerCheck));
    return true;
  } catch (err) {
    console.error('Restore Backup Error:', err);
    throw err;
  }
};
