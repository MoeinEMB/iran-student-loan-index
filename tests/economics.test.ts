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
    // Loan doubled (2M), CPI quadrupled (400 vs 100) => real value is 500,000
    expect(computeRealValue(2_000_000, 400, 100)).toBe(500_000);
    // At base period, real value equals nominal loan
    expect(computeRealValue(1_000_000, 100, 100)).toBe(1_000_000);
  });

  it('computes inflation-indexed required loan accurately', () => {
    // Base loan 1M, CPI 1249.8 => required loan = 12,498,000
    expect(computeIndexedLoan(1_000_000, 1249.8, 100)).toBe(12_498_000);
  });

  it('computes purchasing power gap percentage accurately', () => {
    // Actual loan 7M vs required 14M => -50%
    expect(computePurchasingPowerGapPct(7_000_000, 14_000_000)).toBe(-50);
    // Exact match => 0%
    expect(computePurchasingPowerGapPct(5_000_000, 5_000_000)).toBe(0);
  });

  it('applies married multiplier correctly across policy eras', () => {
    // 1.5x in 1398-1399
    expect(getLoanAmount('1398-1399', 'bachelor', 'single', 'exec')).toBe(1_000_000);
    expect(getLoanAmount('1398-1399', 'bachelor', 'married', 'exec')).toBe(1_500_000);
    // 2.0x from 1401-1402 onward
    expect(getLoanAmount('1401-1402', 'bachelor', 'married', 'exec')).toBe(5_000_000);
    // 1405 exec vs cap modes
    expect(getLoanAmount('1405-1406', 'phd', 'single', 'exec')).toBe(15_000_000);
    expect(getLoanAmount('1405-1406', 'phd', 'single', 'cap')).toBe(20_000_000);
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

  it('builds full dataset and appends simulated scenario cleanly', () => {
    const baseData = buildComputedDataset({
      view: 'real-cpi',
      degree: 'bachelor',
      marital: 'single',
      mode1405: 'exec',
      simulation: null,
    });
    expect(baseData.length).toBe(86);
    expect(baseData[0].realValueToman).toBe(1_000_000);
    expect(baseData[0].purchasingPowerGapPct).toBe(0);
    expect(baseData[11].realValueMa12).not.toBeNull();
    expect(baseData[12].yoyInflationPct).toBeCloseTo(41.4, 1);

    const simData = buildComputedDataset({
      view: 'real-cpi',
      degree: 'bachelor',
      marital: 'single',
      mode1405: 'exec',
      simulation: {
        loanToman: 12_000_000,
        monthlyInflationPct: 3.5,
        usdToman: 280_000,
      },
    });
    expect(simData.length).toBe(87);
    expect(simData[simData.length - 1].isSimulated).toBe(true);
    expect(simData[simData.length - 1].loanToman).toBe(12_000_000);
  });
});
