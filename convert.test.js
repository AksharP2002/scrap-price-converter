import assert from 'node:assert/strict';
import test from 'node:test';
import {
  POUNDS_TO_KILOGRAMS,
  cadPerKg,
  describeConversion,
  formatCad,
  formatKg,
  parseAmount,
  totalCad,
  weightKg,
} from './convert.js';

test('uses the international pound', () => {
  assert.equal(POUNDS_TO_KILOGRAMS, 0.45359237);
});

test('known case: $1.00 per lb is $2.2046 CAD per kg', () => {
  assert.equal(formatCad(cadPerKg(1), 4), '$2.2046');
  assert.equal(describeConversion('1.00', '').rate, '$2.2046');
  assert.equal(describeConversion('$1.00', '').rate, '$2.2046');
  assert.equal(describeConversion('1', '').status, 'rate');
});

test('known case: 10 lb at $1.00/lb is $10.00 and 4.5359 kg', () => {
  assert.equal(formatCad(totalCad(1, 10), 2), '$10.00');
  assert.equal(formatKg(weightKg(10)), '4.5359');

  const view = describeConversion('1.00', '10');
  assert.equal(view.status, 'full');
  assert.equal(view.rate, '$2.2046');
  assert.equal(view.total, '$10.00');
  assert.equal(view.kilograms, '4.5359');
});

test('total is price per pound times pounds, not the rounded kilogram price', () => {
  assert.equal(totalCad(1, 10), 10);
  assert.equal(describeConversion('1.00', '10 lb').total, '$10.00');
});

test('weight is optional', () => {
  const view = describeConversion('1.25', '   ');
  assert.equal(view.status, 'rate');
  assert.equal(view.total, undefined);
  assert.equal(view.kilograms, undefined);
});

test('live-typing intermediates', () => {
  assert.equal(describeConversion('1.', '').rate, '$2.2046');
  assert.equal(describeConversion('.5', '').rate, '$1.1023');
  assert.equal(describeConversion('1.5', '').rate, '$3.3069');
  assert.equal(describeConversion('2', '').rate, '$4.4092');
});

test('parses currency and thousands separators', () => {
  assert.deepEqual(parseAmount('$1,250.50'), { state: 'ok', value: 1250.5 });
  assert.equal(describeConversion('1,000', '').rate, formatCad(cadPerKg(1000), 4));
  assert.equal(formatCad(1000, 2), '$1,000.00');
});

test('empty and invalid input', () => {
  assert.equal(parseAmount('').state, 'empty');
  assert.equal(parseAmount('   ').state, 'empty');
  assert.equal(parseAmount('$').state, 'empty');
  assert.equal(parseAmount('.').state, 'invalid');
  assert.equal(parseAmount('-1').state, 'invalid');
  assert.equal(parseAmount('1.2.3').state, 'invalid');
  assert.equal(parseAmount('abc').state, 'invalid');
  assert.equal(describeConversion('', '10').status, 'need-price');
  assert.equal(describeConversion('abc', '').status, 'bad-price');
  assert.equal(describeConversion('1', 'abc').status, 'bad-weight');
  assert.equal(describeConversion('1', 'abc').rate, '$2.2046');
});

test('zero is a real price and a real weight', () => {
  const view = describeConversion('0', '0');
  assert.equal(view.status, 'full');
  assert.equal(view.rate, '$0.0000');
  assert.equal(view.total, '$0.00');
  assert.equal(view.kilograms, '0.0000');
});
