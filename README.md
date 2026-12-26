# thailand-tax-residency

Zero-dependency JavaScript & TypeScript counter for **Thailand's 180-day calendar-year tax residency rule** (Revenue Code Section 41). Counts arrival and departure days inclusively, deduplicates overlapping trips, splits cross-year stays cleanly, and identifies the exact date on which day 180 is reached.

- **Online Tax Residency Counter (EN / ZH / JA / RU):** [ThaiVisa.net Tax Residency Tool](https://thaivisa.net/tools/tax-residency/)

## Usage

```js
import { countTaxYearDays, auditMultiYear } from 'thailand-tax-residency';

const summary = countTaxYearDays(2026, [
  { arrival: '2026-01-01', departure: '2026-03-31' },
  { arrival: '2026-05-01', departure: '2026-07-31' },
]);
console.log(summary);
// {
//   year: 2026,
//   daysInThailand: 182,
//   threshold: 180,
//   isTaxResident: true,
//   daysRemainingTo180: 0,
//   thresholdReachedDate: "2026-07-29"
// }
```

## Disclaimer

For planning estimates only; does not constitute legal or tax advice. Confirm partial days, treaty relief, and assessable income rules with a qualified Thai tax advisor.

## License

MIT © [ThaiVisa.net](https://thaivisa.net/)
