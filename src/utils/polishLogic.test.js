import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDigitsWithDots,
  formatRupiahCompact,
  formatTime24,
  isCompactedRupiah,
  getDateGroupLabel,
  groupActivitiesByDate,
  normalizeTime24,
  sanitizeDecimalInput,
  toDateKeyLocal,
} from './formatters.js';
import {
  computeWalletBalanceDelta,
  DEFAULT_RECEIPT_FOOTER,
  extractDailySnackBreakdown,
  getPaymentMethodLabel,
  isDemoDataStale,
  resolveReceiptFooter,
} from './calculations.js';

test('formatRupiahCompact formats small, million, and billion values cleanly without truncation', () => {
  assert.equal(formatRupiahCompact(888000), 'Rp 888.000');
  assert.equal(formatRupiahCompact(999500), 'Rp 999.500');
  assert.equal(formatRupiahCompact(1250000), 'Rp 1,25 jt');
  assert.equal(formatRupiahCompact(12500000), 'Rp 12,5 jt');
  assert.equal(formatRupiahCompact(10000000), 'Rp 10 jt');
  assert.equal(formatRupiahCompact(1110000000), 'Rp 1,11 M');
  assert.equal(formatRupiahCompact(-12500000), '-Rp 12,5 jt');
  assert.equal(isCompactedRupiah(950000), false);
  assert.equal(isCompactedRupiah(1500000), true);
});

test('getDateGroupLabel and groupActivitiesByDate group entries under Hari Ini, Kemarin, and short date descending', () => {
  const refNow = new Date(2026, 10, 29, 14, 0, 0); // 29 Nov 2026
  const todayISO = new Date(2026, 10, 29, 10, 15, 0).toISOString();
  const yesterdayISO = new Date(2026, 10, 28, 16, 30, 0).toISOString();
  const olderISO = new Date(2026, 10, 27, 9, 0, 0).toISOString();

  assert.equal(getDateGroupLabel(todayISO, refNow), 'Hari Ini');
  assert.equal(getDateGroupLabel(yesterdayISO, refNow), 'Kemarin');
  assert.equal(getDateGroupLabel(olderISO, refNow), '27 Nov');

  const groups = groupActivitiesByDate(
    [
      { id: 'old', dateISO: olderISO, amount: 10000 },
      { id: 't1', dateISO: todayISO, amount: 25000 },
      { id: 'y1', dateISO: yesterdayISO, amount: 50000 },
    ],
    refNow
  );

  assert.equal(groups.length, 3);
  assert.equal(groups[0].label, 'Hari Ini');
  assert.equal(groups[0].items[0].id, 't1');
  assert.equal(groups[1].label, 'Kemarin');
  assert.equal(groups[1].items[0].id, 'y1');
  assert.equal(groups[2].label, '27 Nov');
  assert.equal(groups[2].items[0].id, 'old');
  assert.equal(toDateKeyLocal(refNow), '2026-11-29');
});

test('extractDailySnackBreakdown aggregates POS and consignment itemsSold accurately and ignores expenses', () => {
  const activities = [
    {
      id: 'pos1',
      type: 'income',
      source: 'pos',
      receiptData: {
        items: [
          { name: 'Risol Ayam', qty: 10 },
          { name: 'Pastel Sayur', qty: 5 },
        ],
      },
    },
    {
      id: 'cons1',
      type: 'income',
      source: 'consignment',
      itemsSold: [
        { name: 'Risol Ayam', qty: 25, source: 'consignment' },
        { name: 'Lemper Ayam', qty: 18, source: 'consignment' },
      ],
    },
    {
      id: 'exp1',
      type: 'expense',
      source: 'market',
      subtitle: 'Belanja 20 telur',
    },
    {
      id: 'open1',
      type: 'income',
      source: 'opening_balance',
      subtitle: 'Modal awal',
    },
  ];

  const breakdown = extractDailySnackBreakdown(activities);
  assert.equal(breakdown.length, 3);
  assert.deepEqual(breakdown[0], {
    name: 'Risol Ayam',
    posQty: 10,
    consignmentQty: 25,
    totalQty: 35,
  });
  assert.deepEqual(breakdown[1], {
    name: 'Lemper Ayam',
    posQty: 0,
    consignmentQty: 18,
    totalQty: 18,
  });
  assert.deepEqual(breakdown[2], {
    name: 'Pastel Sayur',
    posQty: 5,
    consignmentQty: 0,
    totalQty: 5,
  });
});

test('computeWalletBalanceDelta updates drawer cash for Tunai/expense and leaves drawer unchanged for QRIS', () => {
  assert.equal(computeWalletBalanceDelta('income', 25000, 'cash'), 25000);
  assert.equal(computeWalletBalanceDelta('income', 25000, undefined), 25000);
  assert.equal(computeWalletBalanceDelta('income', 25000, 'qris'), 0);
  assert.equal(computeWalletBalanceDelta('expense', 15000, 'cash'), -15000);
  assert.equal(computeWalletBalanceDelta('expense', 15000, 'qris'), 0);

  // Deleting a recorded activity reverses its exact drawer delta
  assert.equal(100000 - computeWalletBalanceDelta('income', 25000, 'cash'), 75000);
  assert.equal(100000 - computeWalletBalanceDelta('income', 25000, 'qris'), 100000);
  assert.equal(100000 - computeWalletBalanceDelta('expense', 15000, 'cash'), 115000);

  assert.equal(getPaymentMethodLabel('qris'), 'QRIS');
  assert.equal(getPaymentMethodLabel('cash'), 'Tunai');
  assert.equal(getPaymentMethodLabel(undefined), 'Tunai');
});

test('buildSalesHeatmap28Days builds 28 deterministic cells with Periwinkle intensity levels 0..4', async () => {
  const { buildSalesHeatmap28Days } = await import('./calculations.js');
  const refNow = new Date(2026, 11, 18, 12, 0, 0); // 18 Des 2026
  const makeIso = (daysAgo) =>
    new Date(2026, 11, 18 - daysAgo, 10, 0, 0).toISOString();

  const activities = [
    { id: 'o1', type: 'income', source: 'opening_balance', amount: 500000, dateISO: makeIso(0) },
    { id: 'a1', type: 'income', source: 'pos', amount: 400000, dateISO: makeIso(0) }, // peak -> level 4
    { id: 'a2', type: 'income', source: 'pos', amount: 300000, dateISO: makeIso(2) }, // 0.75 -> level 3
    { id: 'a3', type: 'income', source: 'consignment', amount: 160000, dateISO: makeIso(5) }, // 0.40 -> level 2
    { id: 'a4', type: 'income', source: 'pos', amount: 60000, dateISO: makeIso(10) }, // 0.15 -> level 1
    { id: 'e1', type: 'expense', source: 'market', amount: 50000, dateISO: makeIso(12) }, // expense only -> level 1
    { id: 'old', type: 'income', source: 'pos', amount: 999000, dateISO: makeIso(35) }, // outside 28d window
  ];

  const hm = buildSalesHeatmap28Days(activities, refNow);
  assert.equal(hm.cells.length, 28);
  assert.equal(hm.totalTx, 5);
  assert.equal(hm.activeDays, 5);
  assert.equal(hm.totalIncome, 920000);
  assert.equal(hm.busiestCell?.income, 400000);
  assert.equal(hm.cells[27].isToday, true);
  assert.equal(hm.cells[27].level, 4);
  assert.equal(hm.cells[25].level, 3);
  assert.equal(hm.cells[22].level, 2);
  assert.equal(hm.cells[17].level, 1);
  assert.equal(hm.cells[15].level, 1);
  assert.equal(hm.cells[0].level, 0);
});

test('resolveReceiptFooter returns default only when unset and preserves intentionally empty string', () => {
  assert.equal(resolveReceiptFooter(undefined), DEFAULT_RECEIPT_FOOTER);
  assert.equal(resolveReceiptFooter(null), DEFAULT_RECEIPT_FOOTER);
  assert.equal(resolveReceiptFooter(''), '');
  assert.equal(resolveReceiptFooter('   '), '');
  assert.equal(resolveReceiptFooter('  Hatur nuhun!  '), 'Hatur nuhun!');
});

test('formatTime24 and normalizeTime24 consistently enforce 24-hour HH:mm format', () => {
  assert.equal(formatTime24(new Date(2026, 11, 22, 5, 7, 0)), '05:07');
  assert.equal(formatTime24(new Date(2026, 11, 22, 23, 40, 0)), '23:40');
  assert.equal(normalizeTime24('11:40 PM'), '23:40');
  assert.equal(normalizeTime24('12:05 AM'), '00:05');
  assert.equal(normalizeTime24('12:30 PM'), '12:30');
  assert.equal(normalizeTime24('7:05 am'), '07:05');
  assert.equal(normalizeTime24('16.15'), '16:15');
  assert.equal(normalizeTime24('Hari ini • 16.15'), '16:15');
  assert.equal(normalizeTime24('16.00 WIB'), '16:00');
  assert.equal(normalizeTime24('24:00'), '00:00');
  assert.equal(
    normalizeTime24('', new Date(2026, 11, 22, 18, 9, 0).toISOString()),
    '18:09'
  );
});

test('isDemoDataStale detects outdated or empty demo ledger dates so charts stay live across days', () => {
  const refNow = new Date(2026, 11, 25, 9, 30, 0); // 25 Des 2026
  const todayISO = new Date(2026, 11, 25, 7, 15, 0).toISOString();
  const yesterdayISO = new Date(2026, 11, 24, 16, 40, 0).toISOString();
  const olderISO = new Date(2026, 11, 12, 10, 0, 0).toISOString();

  assert.equal(isDemoDataStale([], refNow), true);
  assert.equal(isDemoDataStale(null, refNow), true);
  assert.equal(
    isDemoDataStale(
      [{ id: 'open', source: 'opening_balance', dateISO: todayISO }],
      refNow
    ),
    true
  );
  assert.equal(
    isDemoDataStale(
      [{ id: 'a1', source: 'pos', dateISO: yesterdayISO }],
      refNow
    ),
    true
  );
  assert.equal(
    isDemoDataStale(
      [
        { id: 'old', source: 'pos', dateISO: olderISO },
        { id: 'now', source: 'consignment', dateISO: todayISO },
      ],
      refNow
    ),
    false
  );
});

test('formatDigitsWithDots formats typed cash inputs cleanly with Indonesian dot thousands separators', () => {
  assert.equal(formatDigitsWithDots(''), '');
  assert.equal(formatDigitsWithDots('0'), '0');
  assert.equal(formatDigitsWithDots('000'), '0');
  assert.equal(formatDigitsWithDots('002400'), '2.400');
  assert.equal(formatDigitsWithDots('2400'), '2.400');
  assert.equal(formatDigitsWithDots('888000'), '888.000');
  assert.equal(formatDigitsWithDots('12.500.000'), '12.500.000');
});

test('sanitizeDecimalInput preserves decimal stock inputs with dot or comma while rejecting invalid chars', () => {
  assert.equal(sanitizeDecimalInput('4.5'), '4.5');
  assert.equal(sanitizeDecimalInput('0,8'), '0.8');
  assert.equal(sanitizeDecimalInput('4.'), '4.');
  assert.equal(sanitizeDecimalInput('.5'), '0.5');
  assert.equal(sanitizeDecimalInput('4.56'), '4.5');
  assert.equal(sanitizeDecimalInput('4.5.9'), '4.5');
  assert.equal(sanitizeDecimalInput('abc12.3kg'), '12.3');
  assert.equal(sanitizeDecimalInput(''), '');
});




