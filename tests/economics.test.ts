import { describe, expect, it } from 'vitest';
import {
  buildComputedDataset,
  computeIndexedLoan,
  computePurchasingPowerGapPct,
  computeRealValue,
  getLoanAmount,
} from '../src/engine/inflation';
import { computeInverseOhlc } from '../src/engine/usd';

describe('Economic Calculation Engine', () => {
  it('computes constant-Toman real purchasing power accurately', () => {
    expect(computeRealValue(2_000_000, 400, 100)).toBe(500_000);
    expect(computeRealValue(250_000, 40.2, 40.2)).toBe(250_000);
  });

  it('computes inflation-indexed required loan accurately', () => {
    expect(computeIndexedLoan(250_000, 3777.8, 40.2)).toBe(23_493_781);
  });

  it('computes purchasing power gap percentage accurately', () => {
    expect(computePurchasingPowerGapPct(10_000_000, 20_000_000)).toBe(-50);
    expect(computePurchasingPowerGapPct(5_000_000, 5_000_000)).toBe(0);
  });

  it('handles exact historical married loan overrides and 2x policy era accurately', () => {
    // 1382-1383 & 1385-1386 & 1389-1390
    expect(getLoanAmount('1382-1383', 'bachelor', 'single')).toBe(50_000);
    expect(getLoanAmount('1382-1383', 'bachelor', 'married')).toBe(75_000);
    expect(getLoanAmount('1385-1386', 'bachelor', 'single')).toBe(75_000);
    expect(getLoanAmount('1389-1390', 'bachelor', 'single')).toBe(100_000);
    expect(getLoanAmount('1389-1390', 'bachelor', 'married')).toBe(175_000);
    // 1390-1391: 250K single / 350K married
    expect(getLoanAmount('1390-1391', 'bachelor', 'single')).toBe(250_000);
    expect(getLoanAmount('1390-1391', 'bachelor', 'married')).toBe(350_000);
    // 1398-1399: degree-tiered married overrides (not uniform multiplier)
    expect(getLoanAmount('1398-1399', 'bachelor', 'single')).toBe(500_000);
    expect(getLoanAmount('1398-1399', 'bachelor', 'married')).toBe(625_000);
    expect(getLoanAmount('1398-1399', 'master', 'married')).toBe(750_000);
    expect(getLoanAmount('1398-1399', 'phd', 'married')).toBe(875_000);
    // 1400-1401 & 1401-1402 official PhD and 2x married rule
    expect(getLoanAmount('1400-1401', 'phd', 'single')).toBe(6_000_000);
    expect(getLoanAmount('1401-1402', 'phd', 'married')).toBe(13_000_000);
    // 1404-1405 corrected Master living loan (7.5M, not 7.0M tuition loan)
    expect(getLoanAmount('1404-1405', 'master', 'single')).toBe(7_500_000);
    // 1405-1406 authoritative Semester 1 official SWF circular (10/15/20M single, 2x married)
    expect(getLoanAmount('1405-1406', 'bachelor', 'single')).toBe(10_000_000);
    expect(getLoanAmount('1405-1406', 'master', 'single')).toBe(15_000_000);
    expect(getLoanAmount('1405-1406', 'phd', 'single')).toBe(20_000_000);
    expect(getLoanAmount('1405-1406', 'bachelor', 'married')).toBe(20_000_000);
    expect(getLoanAmount('1405-1406', 'master', 'married')).toBe(30_000_000);
    expect(getLoanAmount('1405-1406', 'phd', 'married')).toBe(40_000_000);
  });

  it('computes inverse USD OHLC properly (USD low -> pair high)', () => {
    const ohlc = computeInverseOhlc(1_000_000, 11_500, 11_800, 11_200, 11_400);
    expect(ohlc.open).toBeCloseTo(86.96, 2);
    expect(ohlc.high).toBeCloseTo(89.29, 2);
    expect(ohlc.low).toBeCloseTo(84.75, 2);
    expect(ohlc.close).toBeCloseTo(87.72, 2);
    expect(ohlc.high).toBeGreaterThanOrEqual(ohlc.open);
    expect(ohlc.high).toBeGreaterThanOrEqual(ohlc.close);
    expect(ohlc.low).toBeLessThanOrEqual(ohlc.open);
    expect(ohlc.low).toBeLessThanOrEqual(ohlc.close);
  });

  it('builds 278-month (1382), 182-month (1390), and 86-month (1398) datasets accurately', () => {
    const fullData = buildComputedDataset({
      view: 'real-cpi',
      degree: 'bachelor',
      marital: 'single',
      basePeriod: '1382-07',
      simulation: null,
    });
    expect(fullData.length).toBe(278);
    expect(fullData[0].jalali).toBe('1382-07');
    expect(fullData[0].realValueToman).toBe(50_000);
    expect(fullData[0].purchasingPowerGapPct).toBe(0);
    expect(fullData[fullData.length - 1].loanToman).toBe(10_000_000);
    expect(fullData[11].realValueMa12).not.toBeNull();
    // YoY inflation in Mehr 1383 = (14.52 - 12.468) / 12.468 = 16.5%
    expect(fullData[12].yoyInflationPct).toBeCloseTo(16.5, 1);

    const data1390 = buildComputedDataset({
      view: 'real-cpi',
      degree: 'bachelor',
      marital: 'single',
      basePeriod: '1390-07',
      simulation: null,
    });
    expect(data1390.length).toBe(182);
    expect(data1390[0].jalali).toBe('1390-07');
    expect(data1390[0].cpi).toBe(100);
    expect(data1390[0].realValueToman).toBe(250_000);
    expect(data1390[0].yoyInflationPct).not.toBeNull();

    const data1398 = buildComputedDataset({
      view: 'real-cpi',
      degree: 'bachelor',
      marital: 'single',
      basePeriod: '1398-07',
      simulation: null,
    });
    expect(data1398.length).toBe(86);
    expect(data1398[0].jalali).toBe('1398-07');
    expect(data1398[0].cpi).toBe(100);
    expect(data1398[0].realValueToman).toBe(500_000);
    expect(data1398[0].yoyInflationPct).not.toBeNull();

    const simData = buildComputedDataset({
      view: 'real-cpi',
      degree: 'bachelor',
      marital: 'single',
      basePeriod: '1382-07',
      simulation: {
        loanToman: 12_000_000,
        monthlyInflationPct: 4.6,
        usdToman: 290_090,
      },
    });
    expect(simData.length).toBe(279);
    expect(simData[simData.length - 1].isSimulated).toBe(true);
    expect(simData[simData.length - 1].loanToman).toBe(12_000_000);
  });
});
