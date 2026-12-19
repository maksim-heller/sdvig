import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SECRET_PROMO_CODE,
  computeBudgetRange,
  formatRubles,
  resolveFormatFromPreset,
  validateLeadInput,
} from './pricingMath';

test('formatRubles groups thousands cleanly', () => {
  assert.equal(formatRubles(280000), '280 000 ₽');
  assert.equal(formatRubles(1200000), '1 200 000 ₽');
  assert.equal(formatRubles(-50), '0 ₽');
});

test('computeBudgetRange scales by intensity and applies 10% secret promo discount', () => {
  const calm = computeBudgetRange('promo', 1);
  const bold = computeBudgetRange('promo', 5);
  assert.ok(bold.min > calm.min && bold.max > calm.max);
  assert.equal(calm.discountApplied, false);

  const regularFlagship = computeBudgetRange('flagship', 3);
  const discountedFlagship = computeBudgetRange('flagship', 3, ` ${SECRET_PROMO_CODE.toLowerCase()} `);
  assert.equal(discountedFlagship.discountApplied, true);
  assert.ok(discountedFlagship.min < regularFlagship.min);
  assert.ok(discountedFlagship.max < regularFlagship.max);
});

test('resolveFormatFromPreset maps tariff and case labels accurately', () => {
  assert.equal(resolveFormatFromPreset('СПРИНТ / ПРОМО'), 'promo');
  assert.equal(resolveFormatFromPreset('ФЛАГМАН / СТУДИЯ'), 'flagship');
  assert.equal(resolveFormatFromPreset('ЛАБОРАТОРИЯ / R&D'), 'rnd');
  assert.equal(resolveFormatFromPreset('Инвест-презентация / DeepTech'), 'rnd');
  assert.equal(resolveFormatFromPreset(undefined), 'flagship');
});

test('validateLeadInput requires name and at least one valid contact channel', () => {
  assert.ok(validateLeadInput({ name: '', phone: '+79991234567', contact: '' }) !== null);
  assert.ok(validateLeadInput({ name: 'Артём', phone: '', contact: '' }) !== null);
  assert.equal(validateLeadInput({ name: 'Артём', phone: '+7 (999) 123-45-67', contact: '' }), null);
  assert.equal(validateLeadInput({ name: 'Артём', phone: '', contact: '@artem_dev' }), null);
});
