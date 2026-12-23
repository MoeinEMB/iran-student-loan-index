import { describe, expect, it } from 'vitest';
import loansData from '../data/loans.json';
import cpiData from '../data/cpi-monthly.json';
import usdData from '../data/usd-monthly.json';
import sourcesData from '../data/sources.json';

describe('Academic Dataset Integrity', () => {
  const validSourceIds = new Set(sourcesData.sources.map((s) => s.id));
  const validStatuses = new Set(['official', 'provisional', 'estimated']);

  it('has 278 aligned official monthly observations spanning 1382-07 to 1405-08', () => {
    expect(cpiData.series.length).toBe(278);
    expect(cpiData.series.length).toBe(usdData.series.length);
    expect(cpiData.series[0].jalali).toBe('1382-07');
    expect(cpiData.series[cpiData.series.length - 1].jalali).toBe('1405-08');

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

  it('validates all CPI entries have positive values, exact cpi1395 base, status, and sourceId', () => {
    expect(cpiData.series[0].cpi).toBe(100.0);
    expect(cpiData.series[0].cpi1395).toBe(12.468);
    for (const row of cpiData.series) {
      expect(row.cpi).toBeGreaterThan(0);
      expect(row.cpi1395).toBeGreaterThan(0);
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

  it('validates all 24 academic years of loan schedules and exact married overrides', () => {
    const acadSet = new Set(loansData.schedule.map((r) => r.acad));
    expect(acadSet.size).toBe(24);
    for (const row of loansData.schedule) {
      expect(row.bachelor).toBeGreaterThan(0);
      expect(row.master).toBeGreaterThanOrEqual(row.bachelor);
      expect(row.phd).toBeGreaterThanOrEqual(row.master);
      expect(row.marriedMult).toBeGreaterThanOrEqual(1);
      if ('married' in row && row.married) {
        expect(row.married.bachelor).toBeGreaterThanOrEqual(row.bachelor);
        expect(row.married.master).toBeGreaterThanOrEqual(row.master);
        expect(row.married.phd).toBeGreaterThanOrEqual(row.phd);
      }
      expect(validStatuses.has(row.status)).toBe(true);
      expect(validSourceIds.has(row.sourceId)).toBe(true);
    }
  });

  it('validates all source entries use safe https URLs without HTML tags', () => {
    for (const s of sourcesData.sources) {
      expect(() => new URL(s.url)).not.toThrow();
      expect(new URL(s.url).protocol).toBe('https:');
      expect(s.title).not.toMatch(/[<>]/);
      expect(s.organization).not.toMatch(/[<>]/);
      expect(s.id).toMatch(/^[a-z0-9-]+$/);
    }
  });
});
