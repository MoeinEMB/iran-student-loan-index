import { describe, expect, it } from 'vitest';
import loansData from '../data/loans.json';
import cpiData from '../data/cpi-monthly.json';
import usdData from '../data/usd-monthly.json';
import sourcesData from '../data/sources.json';

describe('Academic Dataset Integrity', () => {
  const validSourceIds = new Set(sourcesData.sources.map((s) => s.id));
  const validStatuses = new Set(['official', 'provisional', 'estimated']);

  it('has matching chronological length and timestamps between CPI and USD series', () => {
    expect(cpiData.series.length).toBeGreaterThan(0);
    expect(cpiData.series.length).toBe(usdData.series.length);

    for (let i = 0; i < cpiData.series.length; i++) {
      const cpi = cpiData.series[i];
      const usd = usdData.series[i];
      expect(cpi.time).toBe(usd.time);
      expect(cpi.jalali).toBe(usd.jalali);
      expect(cpi.acad).toBe(usd.acad);

      if (i > 0) {
        expect(cpi.time > cpiData.series[i - 1].time).toBe(true);
      }
    }
  });

  it('validates all CPI entries have positive values, valid status, and registered sourceId', () => {
    expect(cpiData.series[0].cpi).toBe(100.0);
    for (const row of cpiData.series) {
      expect(row.cpi).toBeGreaterThan(0);
      expect(validStatuses.has(row.status)).toBe(true);
      expect(validSourceIds.has(row.sourceId)).toBe(true);
    }
  });

  it('validates all USD OHLC bounds (low <= open,close <= high) and provenance', () => {
    for (const row of usdData.series) {
      expect(row.l).toBeGreaterThan(0);
      expect(row.l).toBeLessThanOrEqual(row.o);
      expect(row.l).toBeLessThanOrEqual(row.c);
      expect(row.h).toBeGreaterThanOrEqual(row.o);
      expect(row.h).toBeGreaterThanOrEqual(row.c);
      expect(validStatuses.has(row.status)).toBe(true);
      expect(validSourceIds.has(row.sourceId)).toBe(true);
    }
  });

  it('validates all loan schedules have valid sourceIds and positive amounts', () => {
    for (const row of loansData.schedule) {
      expect(row.bachelor).toBeGreaterThan(0);
      expect(row.master).toBeGreaterThanOrEqual(row.bachelor);
      expect(row.phd).toBeGreaterThanOrEqual(row.master);
      expect(row.marriedMult).toBeGreaterThanOrEqual(1);
      expect(validStatuses.has(row.status)).toBe(true);
      expect(validSourceIds.has(row.sourceId)).toBe(true);
    }
  });
});
