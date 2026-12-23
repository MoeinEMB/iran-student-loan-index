import type { AppState, ComputedMonthlyPoint } from '../types';
import { getBaseYearLabel } from '../engine/inflation';
import {
  formatMillionsToman,
  formatPersianDecimal,
  formatPersianInt,
  getStatusMeta,
} from '../engine/jalali';

const toFaDigits = (s: string) => s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export function renderAcademicTable(
  tbody: HTMLElement,
  data: ComputedMonthlyPoint[],
  state: AppState
): void {
  tbody.innerHTML = '';

  const baseLabel = getBaseYearLabel(state.basePeriod);
  const theadCpi = document.getElementById('th-cpi');
  const theadReal = document.getElementById('th-real');
  if (theadCpi) theadCpi.textContent = `شاخص CPI (پایه ${baseLabel.shortFa}=۱۰۰)`;
  if (theadReal) theadReal.textContent = `ارزش واقعی (تومان ${baseLabel.shortFa})`;

  const acadKeys = [...new Set(data.filter((d) => !d.isSimulated).map((d) => d.acad))].sort();

  for (const key of acadKeys) {
    const months = data.filter((d) => d.acad === key && !d.isSimulated);
    if (months.length === 0) continue;

    const start = months[0];
    const end = months[months.length - 1];
    const avgCpi = months.reduce((s, m) => s + m.cpi, 0) / months.length;
    const avgReal = months.reduce((s, m) => s + m.realValueToman, 0) / months.length;
    const avgIndexed = months.reduce((s, m) => s + m.indexedLoanToman, 0) / months.length;
    const avgGap = ((start.loanToman - avgIndexed) / avgIndexed) * 100;
    const gapColor = avgGap >= 0 ? 'text-[#0f5c5c]' : 'text-[#b83227]';
    const statusMeta = getStatusMeta(end.loanStatus === 'official' ? end.cpiStatus : end.loanStatus);
    const label =
      key === '1405-1406'
        ? `${toFaDigits(key.replace('-', ' – '))} <span class="text-[#8a8479] font-normal">(تا آبان)</span>`
        : toFaDigits(key.replace('-', ' – '));

    const tr = document.createElement('tr');
    tr.className = key === '1405-1406' ? 'bg-[#f6f4ef]/70 hover:bg-[#efece4]/70 transition' : 'hover:bg-[#f6f4ef] transition';
    tr.innerHTML = `
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] font-semibold text-[#1a1917] whitespace-nowrap">${label}</td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] text-[#1a1917] whitespace-nowrap">${formatPersianInt(start.loanToman)}</td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] text-[#5a564e] whitespace-nowrap">${formatPersianDecimal(avgCpi, 1)}</td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] font-medium text-[#0f5c5c] whitespace-nowrap">${formatPersianInt(avgReal)}</td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] text-[#5a564e] whitespace-nowrap">${formatMillionsToman(avgIndexed)}</td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] mono-num font-semibold ${gapColor} whitespace-nowrap">${avgGap > 0 ? '+' : ''}${avgGap.toFixed(1)}%</td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] mono-num text-[#5a564e] whitespace-nowrap">
        <span>$${start.pairOpen.toFixed(2)}</span>
        <span class="text-[#c7c0b1] mx-1">→</span>
        <span class="text-[#1a1917] font-medium">$${end.pairClose.toFixed(2)}</span>
      </td>
      <td class="px-3.5 py-2.5 border-b border-[#ece8df] whitespace-nowrap">
        <span class="text-[11px] ${statusMeta.className}">${statusMeta.label}</span>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

export function downloadDatasetCsv(data: ComputedMonthlyPoint[], state: AppState): void {
  const headers = [
    'time',
    'jalali',
    'acad_year',
    'loan_toman',
    'cpi_rebased_100',
    'cpi_cbi_1395_base',
    'yoy_inflation_pct',
    'real_value_base_toman',
    'inflation_indexed_loan_toman',
    'purchasing_power_gap_pct',
    'usd_open',
    'usd_high',
    'usd_low',
    'usd_close',
    'loan_usd_close',
    'cpi_status',
    'usd_status',
    'loan_status',
  ];

  const rows = data.map((d) =>
    [
      d.time,
      d.jalali,
      d.acad,
      d.loanToman,
      d.cpi,
      d.cpi1395,
      d.yoyInflationPct ?? '',
      d.realValueToman,
      d.indexedLoanToman,
      d.purchasingPowerGapPct,
      d.usdOpen,
      d.usdHigh,
      d.usdLow,
      d.usdClose,
      d.pairClose,
      d.cpiStatus,
      d.usdStatus,
      d.loanStatus,
    ].join(',')
  );

  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  triggerFileDownload(
    csv,
    `iran-student-loan-${state.degree}-${state.marital}-base-${state.basePeriod}.csv`,
    'text/csv;charset=utf-8;'
  );
}

export function downloadDatasetJson(data: ComputedMonthlyPoint[], state: AppState): void {
  const payload = {
    meta: {
      project: 'iran-student-loan-index',
      version: '2.0.0',
      repository: 'https://github.com/MoeinEMB/iran-student-loan-index',
      license: 'CC BY 4.0',
      basePeriod: state.basePeriod,
      degree: state.degree,
      marital: state.marital,
      exportedAt: new Date().toISOString(),
    },
    series: data,
  };
  triggerFileDownload(
    JSON.stringify(payload, null, 2),
    `iran-student-loan-${state.degree}-${state.marital}-base-${state.basePeriod}.json`,
    'application/json;charset=utf-8;'
  );
}

function triggerFileDownload(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
