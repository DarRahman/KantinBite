import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const SQLITE_DB_NAME = 'kantinbite_v2.db';

const SHOP_KEY_PREFIX = '@kantinbite_shop_';
const KNOWN_PARTS = [
  'stock_items',
  'market_items',
  'drawer_check',
  'consignment',
  'canteens',
  'cashflow',
  'products',
  'profile',
  'recipes',
  'debts',
];

const MIGRATION_FLAG_KEY = '__sqlite_migrated_v1';

let dbPromise = null;
let initialized = false;
let fallbackToAsyncStorage = Platform.OS === 'web';

/**
 * Memisahkan key `@kantinbite_shop_<shopId>_<part>` menjadi `{ table: 'shop_records', shopId, part }`
 * atau meta key (`@kantinbite_shops`, `@kantinbite_active_shop_id`) menjadi `{ table: 'app_meta', key }`.
 */
export const parseStorageKey = (rawKey = '') => {
  const key = String(rawKey || '');
  if (key.startsWith(SHOP_KEY_PREFIX)) {
    const rest = key.slice(SHOP_KEY_PREFIX.length);
    for (const part of KNOWN_PARTS) {
      const suffix = `_${part}`;
      if (rest.endsWith(suffix) && rest.length > suffix.length) {
        return {
          table: 'shop_records',
          shopId: rest.slice(0, rest.length - suffix.length),
          part,
        };
      }
    }
  }
  return { table: 'app_meta', key };
};

const getNativeSQLiteModule = () => {
  if (Platform.OS === 'web') return null;
  try {
    // Lazy require agar Expo Web tidak memuat modul WASM native yang butuh header COOP/COEP
    return require('expo-sqlite');
  } catch {
    return null;
  }
};

const initSchema = async (db) => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS shop_records (
      shop_id TEXT NOT NULL,
      part TEXT NOT NULL,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (shop_id, part)
    );
    CREATE INDEX IF NOT EXISTS idx_shop_records_shop ON shop_records (shop_id);
    CREATE TABLE IF NOT EXISTS transactions_log (
      id TEXT PRIMARY KEY NOT NULL,
      shop_id TEXT NOT NULL,
      type TEXT NOT NULL,
      source TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      title TEXT NOT NULL,
      amount INTEGER NOT NULL,
      date_iso TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_transactions_shop_date ON transactions_log (shop_id, date_iso);
  `);
};

const syncTransactionsLog = async (db, shopId, cashflowJson) => {
  try {
    const parsed = JSON.parse(cashflowJson);
    const activities = Array.isArray(parsed?.activities) ? parsed.activities : [];
    const nowIso = new Date().toISOString();
    await db.runAsync('DELETE FROM transactions_log WHERE shop_id = ?', [shopId]);
    for (const act of activities) {
      if (!act || !act.id) continue;
      await db.runAsync(
        `INSERT OR REPLACE INTO transactions_log
          (id, shop_id, type, source, payment_method, title, amount, date_iso, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(act.id),
          String(shopId),
          String(act.type || 'income'),
          String(act.source || 'manual'),
          String(act.paymentMethod || 'cash'),
          String(act.title || ''),
          Math.round(Number(act.amount) || 0),
          String(act.dateISO || nowIso),
          nowIso,
        ]
      );
    }
  } catch {
    // Abaikan jika payload cashflow bukan JSON valid agar penulisan utama tidak gagal
  }
};

const migrateLegacyAsyncStorageIfNeeded = async (db) => {
  const flagRow = await db.getFirstAsync(
    'SELECT value FROM app_meta WHERE key = ?',
    [MIGRATION_FLAG_KEY]
  );
  if (flagRow && flagRow.value === '1') return;

  const nowIso = new Date().toISOString();
  const [legacyShopsRaw, legacyActiveId] = await Promise.all([
    AsyncStorage.getItem('@kantinbite_shops'),
    AsyncStorage.getItem('@kantinbite_active_shop_id'),
  ]);

  if (legacyShopsRaw) {
    await db.runAsync(
      'INSERT OR REPLACE INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)',
      ['@kantinbite_shops', legacyShopsRaw, nowIso]
    );

    let shops = [];
    try {
      const parsed = JSON.parse(legacyShopsRaw);
      if (Array.isArray(parsed)) shops = parsed;
    } catch {
      shops = [];
    }

    for (const shop of shops) {
      if (!shop || !shop.id) continue;
      for (const part of KNOWN_PARTS) {
        const legacyKey = `${SHOP_KEY_PREFIX}${shop.id}_${part}`;
        const rawPart = await AsyncStorage.getItem(legacyKey);
        if (rawPart !== null && rawPart !== undefined) {
          await db.runAsync(
            'INSERT OR REPLACE INTO shop_records (shop_id, part, payload, updated_at) VALUES (?, ?, ?, ?)',
            [String(shop.id), part, rawPart, nowIso]
          );
          if (part === 'cashflow') {
            await syncTransactionsLog(db, shop.id, rawPart);
          }
        }
      }
    }
  }

  if (legacyActiveId) {
    await db.runAsync(
      'INSERT OR REPLACE INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)',
      ['@kantinbite_active_shop_id', legacyActiveId, nowIso]
    );
  }

  await db.runAsync(
    'INSERT OR REPLACE INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)',
    [MIGRATION_FLAG_KEY, '1', nowIso]
  );
};

const getDb = async () => {
  if (fallbackToAsyncStorage) return null;
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const SQLite = getNativeSQLiteModule();
        if (!SQLite || typeof SQLite.openDatabaseAsync !== 'function') {
          fallbackToAsyncStorage = true;
          return null;
        }
        const db = await SQLite.openDatabaseAsync(SQLITE_DB_NAME);
        await initSchema(db);
        await migrateLegacyAsyncStorageIfNeeded(db);
        initialized = true;
        return db;
      } catch (err) {
        console.error('SQLite Init Fallback Error:', err);
        fallbackToAsyncStorage = true;
        return null;
      }
    })();
  }
  return dbPromise;
};

export const ensureSqliteReady = async () => {
  await getDb();
  return getStorageEngineInfo();
};

export const getStorageEngineInfo = () => ({
  engine: fallbackToAsyncStorage ? 'async-storage-web' : 'expo-sqlite',
  dbName: SQLITE_DB_NAME,
  initialized,
});

export const kvGetItem = async (key) => {
  const db = await getDb();
  if (!db) return AsyncStorage.getItem(key);

  const parsed = parseStorageKey(key);
  if (parsed.table === 'shop_records') {
    const row = await db.getFirstAsync(
      'SELECT payload FROM shop_records WHERE shop_id = ? AND part = ?',
      [parsed.shopId, parsed.part]
    );
    return row ? row.payload : null;
  }
  const row = await db.getFirstAsync(
    'SELECT value FROM app_meta WHERE key = ?',
    [parsed.key]
  );
  return row ? row.value : null;
};

export const kvSetItem = async (key, value) => {
  const strVal = String(value);
  const db = await getDb();
  if (!db) return AsyncStorage.setItem(key, strVal);

  const nowIso = new Date().toISOString();
  const parsed = parseStorageKey(key);
  if (parsed.table === 'shop_records') {
    await db.runAsync(
      'INSERT OR REPLACE INTO shop_records (shop_id, part, payload, updated_at) VALUES (?, ?, ?, ?)',
      [parsed.shopId, parsed.part, strVal, nowIso]
    );
    if (parsed.part === 'cashflow') {
      await syncTransactionsLog(db, parsed.shopId, strVal);
    }
    return;
  }
  await db.runAsync(
    'INSERT OR REPLACE INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)',
    [parsed.key, strVal, nowIso]
  );
};

export const kvRemoveItem = async (key) => {
  const db = await getDb();
  if (!db) return AsyncStorage.removeItem(key);

  const parsed = parseStorageKey(key);
  if (parsed.table === 'shop_records') {
    await db.runAsync(
      'DELETE FROM shop_records WHERE shop_id = ? AND part = ?',
      [parsed.shopId, parsed.part]
    );
    if (parsed.part === 'cashflow') {
      await db.runAsync('DELETE FROM transactions_log WHERE shop_id = ?', [
        parsed.shopId,
      ]);
    }
    return;
  }
  await db.runAsync('DELETE FROM app_meta WHERE key = ?', [parsed.key]);
};

export const kvMultiSet = async (pairs = []) => {
  if (!Array.isArray(pairs) || pairs.length === 0) return;
  const db = await getDb();
  if (!db) return AsyncStorage.multiSet(pairs);

  const nowIso = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const [key, value] of pairs) {
      const strVal = String(value);
      const parsed = parseStorageKey(key);
      if (parsed.table === 'shop_records') {
        await db.runAsync(
          'INSERT OR REPLACE INTO shop_records (shop_id, part, payload, updated_at) VALUES (?, ?, ?, ?)',
          [parsed.shopId, parsed.part, strVal, nowIso]
        );
        if (parsed.part === 'cashflow') {
          await syncTransactionsLog(db, parsed.shopId, strVal);
        }
      } else {
        await db.runAsync(
          'INSERT OR REPLACE INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)',
          [parsed.key, strVal, nowIso]
        );
      }
    }
  });
};

export const kvMultiRemove = async (keys = []) => {
  if (!Array.isArray(keys) || keys.length === 0) return;
  const db = await getDb();
  if (!db) return AsyncStorage.multiRemove(keys);

  await db.withTransactionAsync(async () => {
    for (const key of keys) {
      const parsed = parseStorageKey(key);
      if (parsed.table === 'shop_records') {
        await db.runAsync(
          'DELETE FROM shop_records WHERE shop_id = ? AND part = ?',
          [parsed.shopId, parsed.part]
        );
        if (parsed.part === 'cashflow') {
          await db.runAsync('DELETE FROM transactions_log WHERE shop_id = ?', [
            parsed.shopId,
          ]);
        }
      } else {
        await db.runAsync('DELETE FROM app_meta WHERE key = ?', [parsed.key]);
      }
    }
  });
};
