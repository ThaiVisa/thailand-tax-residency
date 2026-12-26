export interface StayRange {
  /** Arrival date in Thailand (YYYY-MM-DD, inclusive). */
  arrival: string;
  /** Departure date from Thailand (YYYY-MM-DD, inclusive). */
  departure: string;
}

export interface TaxYearSummary {
  /** Calendar tax year evaluated. */
  year: number;
  /** Unique inclusive days spent in Thailand during the calendar year. */
  daysInThailand: number;
  /** Statutory Revenue Code §41 threshold (180). */
  threshold: number;
  /** True when daysInThailand >= 180. */
  isTaxResident: boolean;
  /** Remaining days before reaching 180 (0 if already reached). */
  daysRemainingTo180: number;
  /** Exact ISO date on which the 180th cumulative day is reached, or null. */
  thresholdReachedDate: string | null;
}

export declare function countTaxYearDays(
  year: number,
  stays: ReadonlyArray<StayRange>,
): TaxYearSummary;

export declare function auditMultiYear(
  stays: ReadonlyArray<StayRange>,
): TaxYearSummary[];
