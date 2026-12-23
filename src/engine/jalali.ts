import type { DataStatus, Degree, MaritalStatus } from '../types';

export function formatPersianInt(value: number): string {
  return Math.round(value).toLocaleString('fa-IR');
}

export function formatPersianDecimal(value: number, digits = 1): string {
  return Number(value).toLocaleString('fa-IR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatMillionsToman(toman: number): string {
  const mil = toman / 1_000_000;
  return `${formatPersianDecimal(mil, mil >= 10 ? 1 : 2)} میلیون`;
}

export function formatShortTomanAxis(toman: number): string {
  if (toman >= 1_000_000) {
    return `${(toman / 1_000_000).toFixed(2)}M`;
  }
  if (toman >= 1_000) {
    return `${Math.round(toman / 1_000)}K`;
  }
  return `${Math.round(toman)}`;
}

export function getDegreeLabel(degree: Degree): string {
  switch (degree) {
    case 'bachelor':
      return 'کارشناسی';
    case 'master':
      return 'ارشد و دکتری حرفه‌ای';
    case 'phd':
      return 'دکتری تخصصی';
  }
}

export function getMaritalLabel(marital: MaritalStatus): string {
  return marital === 'married' ? 'متاهل' : 'مجرد';
}

export function getStatusMeta(status: DataStatus): { label: string; className: string } {
  switch (status) {
    case 'official':
      return { label: 'رسمی', className: 'status-badge-official' };
    case 'provisional':
      return { label: 'مقدماتی', className: 'status-badge-provisional' };
    case 'estimated':
      return { label: 'برآوردی', className: 'status-badge-estimated' };
  }
}

/**
 * Lightweight Jalali short label from YYYY-MM-DD using lookup map built from dataset.
 */
export function formatJalaliAxisTick(timeStr: string, jalaliByTime: Map<string, string>): string {
  const j = jalaliByTime.get(timeStr);
  if (j) return j;
  return timeStr.slice(0, 7);
}
