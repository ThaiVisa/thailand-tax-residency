// @ts-self-types="../index.d.ts"
const MS_PER_DAY = 86_400_000;
const THRESHOLD = 180;

function isoToDay(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    throw new RangeError(`Invalid ISO date: ${iso}`);
  }
  const [y, m, d] = iso.split('-').map(Number);
  if (y < 2000 || y > 2099) throw new RangeError(`Year out of range (2000-2099): ${iso}`);
  const ms = Date.UTC(y, m - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new RangeError(`Non-existent calendar date: ${iso}`);
  }
  return ms / MS_PER_DAY;
}

function dayToIso(day) {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/**
 * Count unique inclusive days spent in Thailand within a given calendar tax year
 * under Thailand Revenue Code Section 41 (180-day threshold).
 */
export function countTaxYearDays(year, stays) {
  if (!Number.isInteger(year) || year < 2000 || year > 2099) {
    throw new RangeError(`Invalid tax year (2000-2099): ${year}`);
  }
  if (!Array.isArray(stays)) throw new TypeError('stays must be an array');

  const lo = Date.UTC(year, 0, 1) / MS_PER_DAY;
  const hi = Date.UTC(year + 1, 0, 1) / MS_PER_DAY - 1;
  const seen = new Set();

  for (const s of stays) {
    if (!s || typeof s !== 'object') throw new TypeError('Each stay must be an object with arrival and departure');
    const a = isoToDay(s.arrival);
    const b = isoToDay(s.departure);
    if (a > b) throw new RangeError(`Arrival (${s.arrival}) is after departure (${s.departure})`);
    const start = Math.max(lo, a);
    const end = Math.min(hi, b);
    for (let d = start; d <= end; d++) seen.add(d);
  }

  const sorted = [...seen].sort((x, y) => x - y);
  const days = sorted.length;
  return {
    year,
    daysInThailand: days,
    threshold: THRESHOLD,
    isTaxResident: days >= THRESHOLD,
    daysRemainingTo180: Math.max(0, THRESHOLD - days),
    thresholdReachedDate: days >= THRESHOLD ? dayToIso(sorted[THRESHOLD - 1]) : null,
  };
}

/** Evaluate every calendar year spanned by a list of stays in ascending year order. */
export function auditMultiYear(stays) {
  if (!Array.isArray(stays)) throw new TypeError('stays must be an array');
  const years = new Set();
  for (const s of stays) {
    const a = isoToDay(s.arrival);
    const b = isoToDay(s.departure);
    if (a > b) throw new RangeError(`Arrival (${s.arrival}) is after departure (${s.departure})`);
    const y0 = Number(s.arrival.slice(0, 4));
    const y1 = Number(s.departure.slice(0, 4));
    for (let y = y0; y <= y1; y++) years.add(y);
  }
  return [...years].sort((x, y) => x - y).map((y) => countTaxYearDays(y, stays));
}
