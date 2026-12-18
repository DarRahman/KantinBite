export const calculateHpp = (batchCost, portionOutput) => {
  const portions = Number(portionOutput) || 0;
  if (portions <= 0) return 0;
  return Math.round(Number(batchCost) / portions);
};

export const calculateSuggestedPrices = (hpp, marginPercent = 50) => {
  const marginMultiplier = 1 + (Number(marginPercent) / 100);
  const canteenWholesale = Math.round(hpp * 1.6667);
  const retailDirect = Math.round(hpp * marginMultiplier);
  return {
    canteenPrice: canteenWholesale,
    retailPrice: retailDirect
  };
};

export const calculateConsignmentSettlement = (initialQty, returnQty, unitPrice) => {
  const init = Math.max(0, Number(initialQty) || 0);
  const ret = Math.max(0, Number(returnQty) || 0);
  const sold = Math.max(0, init - ret);
  const totalDue = Math.round(sold * (Number(unitPrice) || 0));
  return {
    soldQty: sold,
    totalDue: totalDue,
  };
};

export const normalizeConsignmentItems = (items = []) =>
  items.map((it) => {
    const init = Math.max(0, Number(it.initialQty) || 0);
    const ret = Math.min(init, Math.max(0, Number(it.returnQty) || 0));
    const sold = Math.max(0, init - ret);
    const unitNet = Number(it.unitNetPrice) || 1000;
    return {
      ...it,
      initialQty: init,
      returnQty: ret,
      soldQty: sold,
      subtotal: Math.round(sold * unitNet),
    };
  });

export const calculateConsignmentBatchTotals = (items = []) => {
  let totalInit = 0;
  let totalRet = 0;
  let totalSold = 0;
  let totalDue = 0;
  let totalMorningValue = 0;
  for (const it of items) {
    const init = Math.max(0, Number(it.initialQty) || 0);
    const ret = Math.min(init, Math.max(0, Number(it.returnQty) || 0));
    const sold = Math.max(0, init - ret);
    const unitNet = Number(it.unitNetPrice) || 0;
    totalInit += init;
    totalRet += ret;
    totalSold += sold;
    totalDue += Math.round(sold * unitNet);
    totalMorningValue += Math.round(init * unitNet);
  }
  return { totalInit, totalRet, totalSold, totalDue, totalMorningValue };
};

export const calculateMarginSuggestion = (
  unitHpp,
  canteenCut = 0,
  marginPercent = 40
) => {
  const hpp = Math.max(0, Number(unitHpp) || 0);
  const cut = Math.max(0, Number(canteenCut) || 0);
  const pct = Math.max(0, Number(marginPercent) || 0);
  const baseCost = hpp + cut;
  if (baseCost <= 0) {
    return { suggestedPrice: 0, netProfit: 0 };
  }
  const rawPrice = baseCost * (1 + pct / 100);
  const suggestedPrice = Math.ceil(rawPrice / 100) * 100;
  const netProfit = Math.round(suggestedPrice - hpp - cut);
  return { suggestedPrice, netProfit };
};

const normalizeBreakdownSnackName = (raw = '') => {
  const clean = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  if (/^lemper$/i.test(clean)) return 'Lemper Ayam';
  return clean;
};

/**
 * Rangkum rincian kue yang laku pada tanggal tertentu dari transaksi Kasir & Titip Kantin.
 * Mengembalikan daftar terurut: { name, totalQty, posQty, consignmentQty }.
 */
export const extractDailySnackBreakdown = (activities = []) => {
  const map = new Map();

  const addItem = (rawName, qty, channel) => {
    const name = normalizeBreakdownSnackName(rawName);
    const count = Math.max(0, Math.round(Number(qty) || 0));
    if (!name || count <= 0) return;

    const key = name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, { name, totalQty: 0, posQty: 0, consignmentQty: 0 });
    }
    const entry = map.get(key);
    entry.totalQty += count;
    if (channel === 'pos') {
      entry.posQty += count;
    } else {
      entry.consignmentQty += count;
    }
  };

  for (const act of activities || []) {
    if (!act || act.type === 'expense' || act.source === 'opening_balance') continue;
    const defaultChannel = act.source === 'pos' ? 'pos' : 'consignment';

    if (Array.isArray(act.receiptData?.items) && act.receiptData.items.length > 0) {
      for (const it of act.receiptData.items) {
        const q = it.qty ?? it.soldQty ?? 0;
        addItem(it.name, q, defaultChannel);
      }
      continue;
    }

    if (Array.isArray(act.itemsSold) && act.itemsSold.length > 0) {
      for (const it of act.itemsSold) {
        const ch = it.source === 'pos' ? 'pos' : it.source === 'consignment' ? 'consignment' : defaultChannel;
        addItem(it.name, it.qty ?? it.soldQty ?? 0, ch);
      }
      continue;
    }

    // Fallback aman untuk catatan lama yang menulis "Setoran 25 Risol Ayam & 12 Pastel Sayur"
    const sub = String(act.subtitle || '');
    const cleaned = sub
      .replace(/^setoran\s+/i, '')
      .replace(/^pelunasan\s+piutang\s*\(/i, '')
      .replace(/\)$/, '');
    const parts = cleaned.split(/\s*(?:&|,|\+)\s*/);
    for (const part of parts) {
      const m = part.trim().match(/^(\d+)\s+(?:pcs\s+)?([A-Za-z][A-Za-z\s]{2,28})$/);
      if (m) {
        const parsedName = m[2].trim();
        if (!/^(aneka|jajanan|kue|terjual)/i.test(parsedName)) {
          addItem(parsedName, Number(m[1]), defaultChannel);
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalQty - a.totalQty);
};

/**
 * Hitung perubahan saldo uang tunai fisik di laci.
 * Penjualan QRIS tetap tercatat sebagai pemasukan laporan, tetapi tidak mengubah uang tunai fisik di laci.
 */
export const computeWalletBalanceDelta = (
  type,
  amount,
  paymentMethod = 'cash'
) => {
  const val = Math.max(0, Math.round(Number(amount) || 0));
  if (paymentMethod === 'qris') return 0;
  if (type === 'expense') return -val;
  return val;
};

export const getPaymentMethodLabel = (paymentMethod = 'cash') =>
  paymentMethod === 'qris' ? 'QRIS' : 'Tunai';

