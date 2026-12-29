import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePacking, shippingAdvice, detectCategory, detectRegion,
  parseQuantity, isValidWhatsApp, normalizeWhatsApp,
} from '../src/rules.js';

test('packing: kids 500 pcs = 5 cartons / 0.35 CBM or 2 woven bags / 0.36 CBM', () => {
  const r = calculatePacking('kids', 500);
  assert.equal(r.known, true);
  const carton = r.options.find((o) => o.type === 'carton');
  const bag = r.options.find((o) => o.type === 'woven_bag');
  assert.deepEqual([carton.units, carton.pcsPerUnit, carton.totalCbm], [5, 100, 0.35]);
  assert.deepEqual([bag.units, bag.pcsPerUnit, bag.totalCbm], [2, 250, 0.36]);
});

test('packing: dresses 1000 pcs = 5 woven bags / 1.1 CBM, rounds up', () => {
  const r = calculatePacking('dresses', 1000);
  assert.deepEqual([r.options[0].units, r.options[0].pcsPerUnit, r.options[0].totalCbm], [5, 200, 1.1]);
  assert.equal(calculatePacking('dresses', 201).options[0].units, 2);
});

test('packing: unknown category never invents figures', () => {
  const r = calculatePacking('jeans', 800);
  assert.equal(r.known, false);
  assert.deepEqual(r.options, []);
});

test('shipping: NA/EU/AU cartons DDP; Africa/South America woven bag to forwarder', () => {
  assert.equal(shippingAdvice('north_america', 'kids').code, 'carton_ddp');
  assert.equal(shippingAdvice('europe', 'dresses').code, 'carton_ddp');
  assert.equal(shippingAdvice('australia', 'shoes').code, 'carton_ddp');
  assert.equal(shippingAdvice('africa', 'kids').code, 'woven_bag_forwarder');
  assert.equal(shippingAdvice('south_america', 'women').code, 'woven_bag_forwarder');
});

test('shipping: Africa bags/shoes exception ships in cartons', () => {
  assert.equal(shippingAdvice('africa', 'bags').code, 'carton_forwarder');
  assert.equal(shippingAdvice('africa', 'shoes').code, 'carton_forwarder');
  assert.equal(shippingAdvice(null, 'kids').code, 'ask_region');
});

test('detection: categories and regions across EN/ES/FR', () => {
  assert.equal(detectCategory('kids clothes'), 'kids');
  assert.equal(detectCategory('ropa de niños'), 'kids');
  assert.equal(detectCategory('vestidos por mayor'), 'dresses');
  assert.equal(detectCategory('robes en gros'), 'dresses');
  assert.equal(detectCategory('woven bags for packing'), null);
  assert.equal(detectRegion('ship to Lagos, Nigeria'), 'africa');
  assert.equal(detectRegion('envío a España'), 'europe');
  assert.equal(detectRegion('pour Abidjan'), 'africa');
  assert.equal(detectRegion('Houston USA'), 'north_america');
});

test('quantity parsing and WhatsApp validation', () => {
  assert.equal(parseQuantity('2k pieces'), 2000);
  assert.equal(parseQuantity('1,500 pcs'), 1500);
  assert.equal(parseQuantity('no number'), null);
  assert.equal(isValidWhatsApp('+234 801 234 5678'), true);
  assert.equal(isValidWhatsApp('123'), false);
  assert.equal(isValidWhatsApp('call me maybe'), false);
  assert.equal(normalizeWhatsApp('+234 801-234-5678'), '+2348012345678');
});
