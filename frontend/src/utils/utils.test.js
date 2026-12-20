import { describe, expect, it } from 'vitest';
import { categoryWithDescendants, toCategoryOptions } from './categories';
import { getErrorMessage } from './errors';
import { discountPercent, formatDate, formatPrice } from './format';
import { estimateOrderTotals } from './order';

const categories = [
  { id: 'cat-1', name: 'Electronics', parentId: null },
  { id: 'cat-2', name: 'Clothing', parentId: null },
  { id: 'cat-6', name: 'Smartphones', parentId: 'cat-1' },
  { id: 'cat-8', name: 'Android', parentId: 'cat-6' },
];

describe('format', () => {
  it('formats prices as USD', () => {
    expect(formatPrice(999.99)).toBe('$999.99');
    expect(formatPrice(undefined)).toBe('$0.00');
  });

  it('returns an empty string for an invalid date', () => {
    expect(formatDate('not a date')).toBe('');
    expect(formatDate('2024-02-06T00:00:00.000Z')).toMatch(/2024/);
  });

  it('computes a discount only when the compare price is higher', () => {
    expect(discountPercent(90, 100)).toBe(10);
    expect(discountPercent(100, 100)).toBe(0);
    expect(discountPercent(100, null)).toBe(0);
  });
});

describe('getErrorMessage', () => {
  it('prefers the API message', () => {
    expect(getErrorMessage({ response: { data: { message: 'Insufficient stock' } } })).toBe('Insufficient stock');
  });

  it('explains network failures and falls back otherwise', () => {
    expect(getErrorMessage({ code: 'ERR_NETWORK' })).toMatch(/reach the server/);
    expect(getErrorMessage(new Error('boom'), 'Fallback')).toBe('Fallback');
  });
});

describe('categories', () => {
  it('includes every descendant of a category', () => {
    expect([...categoryWithDescendants(categories, 'cat-1')].sort()).toEqual(['cat-1', 'cat-6', 'cat-8']);
    expect([...categoryWithDescendants(categories, 'cat-2')]).toEqual(['cat-2']);
  });

  it('orders options parent-first with depth', () => {
    expect(toCategoryOptions(categories)).toEqual([
      { id: 'cat-1', name: 'Electronics', depth: 0 },
      { id: 'cat-6', name: 'Smartphones', depth: 1 },
      { id: 'cat-8', name: 'Android', depth: 2 },
      { id: 'cat-2', name: 'Clothing', depth: 0 },
    ]);
  });
});

describe('estimateOrderTotals', () => {
  it('matches the totals the API produces for an order', () => {
    // Same figures as mock order-1 in the backend: 1199.98 + 8% tax + 15.99 shipping.
    expect(estimateOrderTotals(1199.98)).toEqual({ subtotal: 1199.98, tax: 96, shipping: 15.99, total: 1311.97 });
  });
});
