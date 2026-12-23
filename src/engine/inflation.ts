import loansData from '../../data/loans.json';
import cpiData from '../../data/cpi-monthly.json';
import usdData from '../../data/usd-monthly.json';
import type {
  AppState,
  BasePeriod,
  ComputedMonthlyPoint,
  Degree,
  LoanScheduleEntry,
  MaritalStatus,
  Mode1405,
  MonthlyCpiRow,
  MonthlyUsdRow,
} from '../types';
import { computeInverseOhlc } from './usd';

const scheduleList = loansData.schedule as LoanScheduleEntry[];
const cpiSeries = cpiData.series as MonthlyCpiRow[];
const usdSeries = usdData.series as MonthlyUsdRow[];

export function getLoanScheduleRow(acad: string, mode1405: Mode1405): LoanScheduleEntry {
  if (acad === '1405-1406') {
    const found = scheduleList.find((r) => r.acad === acad && r.mode === mode1405);
    if (found) return found;
  }
  const found = scheduleList.find((r) => r.acad === acad);
  if (!found) {
    throw new Error(`Loan schedule not found for academic year: ${acad}`);
  }
  return found;
}

export function getLoanAmount(
  acad: string,
  degree: Degree,
  marital: MaritalStatus,
  mode1405: Mode1405
): number {
  const row = getLoanScheduleRow(acad, mode1405);
  if (marital === 'married') {
    if (row.married) {
      return Math.round(row.married[degree]);
    }
    return Math.round(row[degree] * row.marriedMult);
  }
  return Math.round(row[degree]);
}

/**
 * Real purchasing power in base-period constant Tomans:
 * V_real(t) = Loan(t) * (CPI_base / CPI(t))
 */
export function computeRealValue(loanToman: number, cpi: number, baseCpi: number): number {
  return Math.round(loanToman * (baseCpi / cpi));
}

/**
 * Inflation-indexed loan required to preserve base-period purchasing power:
 * Loan_required(t) = Loan_base * (CPI(t) / CPI_base)
 */
export function computeIndexedLoan(baseLoanToman: number, cpi: number, baseCpi: number): number {
  return Math.round(baseLoanToman * (cpi / baseCpi));
}

/**
 * Real purchasing power gap percentage:
 * Gap%(t) = ((Loan(t) - Loan_required(t)) / Loan_required(t)) * 100
 */
export function computePurchasingPowerGapPct(loanToman: number, indexedLoanToman: number): number {
  return Number((((loanToman - indexedLoanToman) / indexedLoanToman) * 100).toFixed(2));
}

export function getBaseYearLabel(basePeriod: BasePeriod): { shortFa: string; fullFa: string } {
  if (basePeriod === '1398-07') return { shortFa: '۹۸', fullFa: 'مهر ۱۳۹۸' };
  if (basePeriod === '1390-07') return { shortFa: '۹۰', fullFa: 'مهر ۱۳۹۰' };
  return { shortFa: '۸۲', fullFa: 'مهر ۱۳۸۲' };
}

export function buildComputedDataset(state: AppState): ComputedMonthlyPoint[] {
  const usdByTime = new Map<string, MonthlyUsdRow>();
  for (const row of usdSeries) {
    usdByTime.set(row.time, row);
  }

  const filteredCpi = cpiSeries.filter((r) => r.jalali >= state.basePeriod);
  const baseRow = filteredCpi[0];
  const baseCpi1395 = baseRow.cpi1395;
  const baseLoanToman = getLoanAmount(baseRow.acad, state.degree, state.marital, state.mode1405);

  const combinedCpi: Array<MonthlyCpiRow & { isSimulated?: boolean; customLoan?: number; customUsd?: MonthlyUsdRow }> =
    filteredCpi.map((r) => ({ ...r }));

  // Build lookup of full cpiSeries so YoY inflation is still exact during first 12 months of 1398-07 base
  const fullCpiByJalali = new Map<string, number>();
  for (const row of cpiSeries) {
    fullCpiByJalali.set(row.jalali, row.cpi1395);
  }

  if (state.simulation) {
    const lastCpi = cpiSeries[cpiSeries.length - 1];
    const lastUsd = usdSeries[usdSeries.length - 1];
    const nextCpi1395 = Number((lastCpi.cpi1395 * (1 + state.simulation.monthlyInflationPct / 100)).toFixed(1));
    const nextCpi = Number(((nextCpi1395 / baseCpi1395) * 100).toFixed(2));
    const simUsdClose = state.simulation.usdToman;
    const simUsdRow: MonthlyUsdRow = {
      time: '2026-11-22',
      jalali: '1405-09',
      jLabel: 'آذر ۱۴۰۵ (شبیه‌سازی)',
      acad: '1405-1406',
      o: lastUsd.c,
      h: Math.round(Math.max(lastUsd.c, simUsdClose * 1.02)),
      l: Math.round(Math.min(lastUsd.c, simUsdClose * 0.98)),
      c: simUsdClose,
      status: 'estimated',
      sourceId: 'cbi-cpi-urban',
    };
    combinedCpi.push({
      time: '2026-11-22',
      jalali: '1405-09',
      jLabel: 'آذر ۱۴۰۵ (شبیه‌سازی)',
      acad: '1405-1406',
      cpi: nextCpi,
      cpi1395: nextCpi1395,
      status: 'estimated',
      sourceId: 'cbi-cpi-urban',
      isSimulated: true,
      customLoan: state.simulation.loanToman,
      customUsd: simUsdRow,
    });
  }

  const result: ComputedMonthlyPoint[] = [];

  for (let i = 0; i < combinedCpi.length; i++) {
    const cpiRow = combinedCpi[i];
    const usdRow = cpiRow.customUsd ?? usdByTime.get(cpiRow.time);
    if (!usdRow) {
      throw new Error(`Missing USD entry for time: ${cpiRow.time}`);
    }

    const loanScheduleRow = getLoanScheduleRow(cpiRow.acad, state.mode1405);
    const loanToman = cpiRow.customLoan ?? getLoanAmount(cpiRow.acad, state.degree, state.marital, state.mode1405);
    const rebasedCpi = Number(((cpiRow.cpi1395 / baseCpi1395) * 100).toFixed(2));
    const realValueToman = computeRealValue(loanToman, cpiRow.cpi1395, baseCpi1395);
    const indexedLoanToman = computeIndexedLoan(baseLoanToman, cpiRow.cpi1395, baseCpi1395);
    const purchasingPowerGapPct = computePurchasingPowerGapPct(loanToman, indexedLoanToman);

    const [jy, jm] = cpiRow.jalali.split('-').map(Number);
    const prevYearJalali = `${jy - 1}-${String(jm).padStart(2, '0')}`;
    const prevYearCpi = fullCpiByJalali.get(prevYearJalali);
    const yoyInflationPct =
      prevYearCpi !== undefined
        ? Number((((cpiRow.cpi1395 - prevYearCpi) / prevYearCpi) * 100).toFixed(1))
        : null;

    const ohlc = computeInverseOhlc(loanToman, usdRow.o, usdRow.h, usdRow.l, usdRow.c);

    result.push({
      time: cpiRow.time,
      jalali: cpiRow.jalali,
      jLabel: cpiRow.jLabel,
      acad: cpiRow.acad,
      loanToman,
      cpi: rebasedCpi,
      cpi1395: cpiRow.cpi1395,
      yoyInflationPct,
      realValueToman,
      indexedLoanToman,
      purchasingPowerGapPct,
      realValueMa12: null,
      usdOpen: usdRow.o,
      usdHigh: usdRow.h,
      usdLow: usdRow.l,
      usdClose: usdRow.c,
      pairOpen: ohlc.open,
      pairHigh: ohlc.high,
      pairLow: ohlc.low,
      pairClose: ohlc.close,
      pairMa12: null,
      cpiStatus: cpiRow.status,
      usdStatus: usdRow.status,
      loanStatus: loanScheduleRow.status,
      isSimulated: cpiRow.isSimulated,
    });
  }

  for (let i = 0; i < result.length; i++) {
    if (i >= 11) {
      let sumReal = 0;
      let sumPair = 0;
      for (let j = i - 11; j <= i; j++) {
        sumReal += result[j].realValueToman;
        sumPair += result[j].pairClose;
      }
      result[i].realValueMa12 = Math.round(sumReal / 12);
      result[i].pairMa12 = Number((sumPair / 12).toFixed(2));
    }
  }

  return result;
}
