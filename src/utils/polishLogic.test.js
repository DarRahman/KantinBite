import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatRupiahCompact,
  isCompactedRupiah,
  getDateGroupLabel,
  groupActivitiesByDate,
  toDateKeyLocal,
} from './formatters';
import {
  computeWalletBalanceDelta,
  extractDailySnackBreakdown,
  getPaymentMethodLabel,
} from './calculations';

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
