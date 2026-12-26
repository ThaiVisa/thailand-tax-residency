import test from 'node:test';
import assert from 'node:assert/strict';
import { countTaxYearDays, auditMultiYear } from '../src/index.mjs';

test('counts exact inclusive days and identifies the 180th threshold date', () => {
  const res = countTaxYearDays(2026, [
    { arrival: '2026-01-01', departure: '2026-03-31' }, // 90 days
    { arrival: '2026-05-01', departure: '2026-07-31' }, // 92 days -> total 182
  ]);
  assert.equal(res.daysInThailand, 182);
  assert.equal(res.isTaxResident, true);
  assert.equal(res.daysRemainingTo180, 0);
  assert.equal(res.thresholdReachedDate, '2026-07-29');
});

test('179 days stays below tax residency threshold', () => {
  const res = countTaxYearDays(2026, [
    { arrival: '2026-01-01', departure: '2026-06-28' }, // 179 inclusive days
  ]);
  assert.equal(res.daysInThailand, 179);
  assert.equal(res.isTaxResident, false);
  assert.equal(res.daysRemainingTo180, 1);
  assert.equal(res.thresholdReachedDate, null);
});

test('deduplicates overlapping and same-day exit/entry dates', () => {
  const res = countTaxYearDays(2026, [
    { arrival: '2026-01-01', departure: '2026-01-10' },
    { arrival: '2026-01-10', departure: '2026-01-20' },
  ]);
  assert.equal(res.daysInThailand, 20);
});

test('clips cross-year stays cleanly and audits multiple years', () => {
  const multi = auditMultiYear([
    { arrival: '2026-12-20', departure: '2027-01-10' },
  ]);
  assert.equal(multi.length, 2);
  assert.equal(multi[0].year, 2026);
  assert.equal(multi[0].daysInThailand, 12);
  assert.equal(multi[1].year, 2027);
  assert.equal(multi[1].daysInThailand, 10);
});

test('rejects invalid dates and reversed ranges', () => {
  assert.throws(() => countTaxYearDays(2026, [{ arrival: '2026-05-10', departure: '2026-05-01' }]), RangeError);
  assert.throws(() => countTaxYearDays(1999, []), RangeError);
});
