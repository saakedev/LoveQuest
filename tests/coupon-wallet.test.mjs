import assert from 'node:assert/strict';
import test from 'node:test';

// zustand's persist middleware expects localStorage; give it an in-memory one.
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => memory.set(k, String(v)),
  removeItem: (k) => memory.delete(k),
};

const { useCouponWallet, sortWallet, unusedCouponIds } = await import('../src/store/couponWallet.ts');

test('a purchase is kept and survives a reload of the store', async () => {
  const entry = useCouponWallet.getState().addPurchase({ id: 'c1', title: 'Coupon one', cost: 30 });
  assert.equal(useCouponWallet.getState().owned.length, 1);
  const saved = JSON.parse(memory.get('lovequest-coupon-wallet'));
  assert.equal(saved.state.owned[0].entryId, entry.entryId);
  await useCouponWallet.persist.rehydrate();
  assert.equal(useCouponWallet.getState().owned[0].couponId, 'c1');
});

test('a coupon can be used once, with an optional note', () => {
  const [entry] = useCouponWallet.getState().owned;
  const used = useCouponWallet.getState().redeem(entry.entryId, '  Saturday  ');
  assert.ok(used.redeemedAt);
  assert.equal(used.note, 'Saturday');
  assert.equal(useCouponWallet.getState().redeem(entry.entryId), null);
});

test('unused coupons sort first and are reported as owned', () => {
  useCouponWallet.getState().addPurchase({ id: 'c2', title: 'Coupon two', cost: 10 });
  const sorted = sortWallet(useCouponWallet.getState().owned);
  assert.equal(sorted[0].couponId, 'c2');
  assert.deepEqual([...unusedCouponIds(sorted)], ['c2']);
});
