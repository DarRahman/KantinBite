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
