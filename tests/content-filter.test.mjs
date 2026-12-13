import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ContentFilter } from '../src/utils/contentFilter.ts';

const family = new ContentFilter({ mode: 'clean' });
const kat = new ContentFilter({ mode: 'intimate' });

const bath = {
  title: 'Romantic Bath Setup Guide',
  description: 'Detailed instructions for creating the perfect romantic bath experience',
  category: 'intimate',
  requiresConsent: true,
};
const movie = {
  title: 'Your Choice Movie Night',
  description: 'You pick the movie and I provide virtual snacks, sweetheart',
  category: 'quality-time',
  requiresConsent: false,
};

test('family profile never sees intimate-category coupons, even without a keyword', () => {
  assert.equal(family.filterCoupon(bath).isVisible, false);
  assert.equal(family.filterCoupon({ ...bath, requiresConsent: false }).isVisible, false);
});

test('family profile never sees a coupon that needs consent', () => {
  assert.equal(family.filterCoupon({ ...movie, requiresConsent: true }).isVisible, false);
});

test('family profile still sees ordinary coupons', () => {
  assert.equal(family.filterCoupon(movie).isVisible, true);
});

test('Kat sees every coupon unchanged', () => {
  const shown = kat.filterCoupon(bath);
  assert.equal(shown.isVisible, true);
  assert.equal(shown.title, bath.title);
});

test('isCleanMode tells the two profiles apart', () => {
  assert.equal(family.isCleanMode(), true);
  assert.equal(kat.isCleanMode(), false);
});
