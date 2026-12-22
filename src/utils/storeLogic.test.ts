import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, SAMPLE_ORDERS } from '../data/northstarConfig';
import {
  calculateCartTotals,
  filterAndSortProducts,
  generateOrderId,
  lookupOrder,
  validateOrderForm,
  validateTradeInForm,
} from './storeLogic';

test('filterAndSortProducts filters by category and search query', () => {
  const sterilizationOnly = filterAndSortProducts(PRODUCTS, {
    category: 'Sterilization',
    query: '',
    sort: 'featured',
  });
  assert.ok(sterilizationOnly.length >= 2);
  assert.ok(sterilizationOnly.every((p) => p.category === 'Sterilization'));

  const bySku = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    query: 'NS-OR-501',
    sort: 'featured',
  });
  assert.equal(bySku.length, 1);
  assert.equal(bySku[0].sku, 'NS-OR-501');
});

test('filterAndSortProducts sorts by price ascending, descending, and stock status', () => {
  const asc = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    query: '',
    sort: 'price-asc',
  });
  assert.ok(asc[0].price <= asc[asc.length - 1].price);

  const desc = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    query: '',
    sort: 'price-desc',
  });
  assert.ok(desc[0].price >= desc[desc.length - 1].price);

  const inStockFirst = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    query: '',
    sort: 'in-stock',
  });
  assert.equal(inStockFirst[0].stockStatus, 'In Stock');
  assert.equal(inStockFirst[inStockFirst.length - 1].stockStatus, 'Out of Stock');
});

test('calculateCartTotals computes subtotal, item count, and free shipping threshold', () => {
  const empty = calculateCartTotals([], PRODUCTS, 500, 28);
  assert.deepEqual(empty, {
    itemCount: 0,
    subtotal: 0,
    shippingFee: 0,
    total: 0,
    freeShippingEligible: false,
    amountUntilFreeShipping: 500,
  });

  const smallOrder = calculateCartTotals(
    [{ productId: 'prod-adson-tissue-forceps', quantity: 2 }],
    PRODUCTS,
    500,
    28,
  );
  assert.equal(smallOrder.itemCount, 2);
  assert.equal(smallOrder.subtotal, 84);
  assert.equal(smallOrder.shippingFee, 28);
  assert.equal(smallOrder.total, 112);
  assert.equal(smallOrder.freeShippingEligible, false);
  assert.equal(smallOrder.amountUntilFreeShipping, 416);

  const largeOrder = calculateCartTotals(
    [{ productId: 'prod-ortho-osteotome-kit', quantity: 1 }],
    PRODUCTS,
    500,
    28,
  );
  assert.equal(largeOrder.freeShippingEligible, true);
  assert.equal(largeOrder.shippingFee, 0);
  assert.equal(largeOrder.total, 640);
});

test('lookupOrder matches case-insensitively and handles missing orders', () => {
  const found = lookupOrder('  ns-1042 ', SAMPLE_ORDERS);
  assert.ok(found);
  assert.equal(found.orderId, 'NS-1042');
  assert.equal(lookupOrder('NS-9999', SAMPLE_ORDERS), null);
  assert.equal(lookupOrder('', SAMPLE_ORDERS), null);
});

test('generateOrderId increments beyond existing max NS number', () => {
  const nextId = generateOrderId(SAMPLE_ORDERS);
  assert.equal(nextId, 'NS-1121');
});

test('validateOrderForm rejects missing fields and invalid email', () => {
  const bad = validateOrderForm({
    requestType: 'Order',
    contactName: '',
    organization: '',
    email: 'invalid-email',
    phone: '',
    notes: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.contactName);
  assert.ok(bad.errors.organization);
  assert.ok(bad.errors.email);

  const good = validateOrderForm({
    requestType: 'Bulk Quote',
    contactName: 'Dr. Patel',
    organization: 'Westside Clinic',
    email: 'patel@westsideclinic.org',
    phone: '555-0100',
    notes: 'Need 10 sets',
  });
  assert.equal(good.valid, true);
});

test('validateTradeInForm validates quantity, price, and contact fields', () => {
  const bad = validateTradeInForm({
    itemName: '',
    category: 'Diagnostics',
    condition: 'Used',
    quantity: '0',
    askingPrice: '-50',
    contactName: '',
    contactEmail: 'bad',
    contactPhone: '',
    notes: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.itemName);
  assert.ok(bad.errors.quantity);
  assert.ok(bad.errors.askingPrice);
  assert.ok(bad.errors.contactName);
  assert.ok(bad.errors.contactEmail);

  const good = validateTradeInForm({
    itemName: 'Midmark Autoclave',
    category: 'Sterilization',
    condition: 'Refurbished',
    quantity: '2',
    askingPrice: '1800',
    contactName: 'Dana Lee',
    contactEmail: 'dana@clinic.org',
    contactPhone: '555-0199',
    notes: 'Tested last month',
  });
  assert.equal(good.valid, true);
});
