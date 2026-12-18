import AsyncStorage from '@react-native-async-storage/async-storage';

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

export const ensureSqliteReady = async () => getStorageEngineInfo();

export const getStorageEngineInfo = () => ({
  engine: 'async-storage-web',
  dbName: SQLITE_DB_NAME,
  initialized: true,
});

export const kvGetItem = async (key) => AsyncStorage.getItem(key);

export const kvSetItem = async (key, value) =>
  AsyncStorage.setItem(key, String(value));

export const kvRemoveItem = async (key) => AsyncStorage.removeItem(key);

export const kvMultiSet = async (pairs = []) => {
  if (!Array.isArray(pairs) || pairs.length === 0) return;
  await AsyncStorage.multiSet(pairs);
};

export const kvMultiRemove = async (keys = []) => {
  if (!Array.isArray(keys) || keys.length === 0) return;
  await AsyncStorage.multiRemove(keys);
};
