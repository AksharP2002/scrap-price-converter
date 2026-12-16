// 1 pound = 0.45359237 kilograms.
// A price in CAD per pound converts to CAD per kilogram by dividing by this factor.
export const POUNDS_TO_KILOGRAMS = 0.45359237;

const AMOUNT = /^(?:\d+\.?\d*|\.\d+)$/;

/**
 * Parse a typed price or weight.
 * Accepts a leading $, thousands commas, and a trailing unit such as "lb" or "CAD".
 * Returns { state: 'empty' | 'invalid' | 'ok', value?: number }.
 */
export function parseAmount(raw) {
  if (raw == null) return { state: 'empty' };

  let cleaned = String(raw).trim().replace(/\s+/g, '').replace(/,/g, '');
  cleaned = cleaned.replace(/^(?:cad|\$)+/i, '');
  cleaned = cleaned.replace(/(?:cad|lbs?|kg)$/i, '');

  if (cleaned === '') return { state: 'empty' };
  if (!AMOUNT.test(cleaned)) return { state: 'invalid' };

  const value = Number(cleaned);
  if (!Number.isFinite(value)) return { state: 'invalid' };
  return { state: 'ok', value };
}

export function cadPerKg(cadPerLb) {
  return cadPerLb / POUNDS_TO_KILOGRAMS;
}

export function weightKg(pounds) {
  return pounds * POUNDS_TO_KILOGRAMS;
}

export function totalCad(cadPerLb, pounds) {
  return cadPerLb * pounds;
}

export function formatCad(amount, fractionDigits) {
  return `$${formatNumber(amount, fractionDigits)}`;
}

export function formatKg(kilograms) {
  return formatNumber(kilograms, 4);
}

function formatNumber(amount, fractionDigits) {
  if (!Number.isFinite(amount)) {
    throw new RangeError('Amount is not a finite number');
  }

  const sign = amount < 0 ? '-' : '';
  const [whole, fraction] = Math.abs(amount).toFixed(fractionDigits).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${grouped}.${fraction}`;
}

const MAX_INPUT = 1e9;
const MAX_RESULT = 1e12;

/**
 * View model for the page.
 * status:
 *   need-price | bad-price | price-range | rate | bad-weight | weight-range | full
 */
export function describeConversion(priceRaw, weightRaw) {
  const price = parseAmount(priceRaw);
  const weight = parseAmount(weightRaw);
  const weightInvalid = weight.state === 'invalid';

  if (price.state === 'empty') {
    return { status: 'need-price', priceInvalid: false, weightInvalid };
  }
  if (price.state === 'invalid') {
    return { status: 'bad-price', priceInvalid: true, weightInvalid };
  }
  if (price.value > MAX_INPUT) {
    return { status: 'price-range', priceInvalid: true, weightInvalid };
  }

  const perKg = cadPerKg(price.value);
  if (!Number.isFinite(perKg) || perKg > MAX_RESULT) {
    return { status: 'price-range', priceInvalid: true, weightInvalid: false };
  }

  const rated = {
    status: 'rate',
    priceInvalid: false,
    weightInvalid: false,
    rate: formatCad(perKg, 4),
  };

  if (weight.state === 'empty') return rated;
  if (weight.state === 'invalid') {
    return { ...rated, status: 'bad-weight', weightInvalid: true };
  }
  if (weight.value > MAX_INPUT) {
    return { ...rated, status: 'weight-range', weightInvalid: true };
  }

  const total = totalCad(price.value, weight.value);
  const kilograms = weightKg(weight.value);
  if (
    !Number.isFinite(total) ||
    !Number.isFinite(kilograms) ||
    Math.abs(total) > MAX_RESULT ||
    Math.abs(kilograms) > MAX_RESULT
  ) {
    return { ...rated, status: 'weight-range', weightInvalid: true };
  }

  return {
    ...rated,
    status: 'full',
    total: formatCad(total, 2),
    kilograms: formatKg(kilograms),
  };
}
