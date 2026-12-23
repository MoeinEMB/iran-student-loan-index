import type { AppState, ComputedMonthlyPoint } from '../types';
import {
  formatMillionsToman,
  formatPersianDecimal,
  formatPersianInt,
  getStatusMeta,
} from '../engine/jalali';

const ACAD_YEARS = [
  { key: '1398-1399', label: '۱۳۹۸ - ۱۳۹۹' },
  { key: '1399-1400', label: '۱۳۹۹ - ۱۴۰۰' },
  { key: '1400-1401', label: '۱۴۰۰ - ۱۴۰۱' },
  { key: '1401-1402', label: '۱۴۰۱ - ۱۴۰۲' },
  { key: '1402-1403', label: '۱۴۰۲ - ۱۴۰۳' },
  { key: '1403-1404', label: '۱۴۰۳ - ۱۴۰۴' },
  { key: '1404-1405', label: '۱۴۰۴ - ۱۴۰۵' },
  { key: '1405-1406', label: '۱۴۰۵ - ۱۴۰۶ (تا آبان)' },
];

export function renderAcademicTable(
  tbody: HTMLElement,
  data: ComputedMonthlyPoint[],
  state: AppState
): void {
  tbody.innerHTML = '';

  for (const yr of ACAD_YEARS) {
    const months = data.filter((d) => d.acad === yr.key && !d.isSimulated);
    if (months.length === 0) continue;

    const start = months[0];
    const end = months[months.length - 1];
    const avgCpi = months.reduce((s, m) => s + m.cpi, 0) / months.length;
    const avgReal = months.reduce((s, m) => s + m.realValueToman, 0) / months.length;
    const avgIndexed = months.reduce((s, m) => s + m.indexedLoanToman, 0) / months.length;
    const avgGap = ((start.loanToman - avgIndexed) / avgIndexed) * 100;
    const gapColor = avgGap >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]';
    const statusMeta = getStatusMeta(end.cpiStatus);

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-[#2a2e39]/50 transition';
    tr.innerHTML = `
      <td class="p-2.5 font-semibold text-white whitespace-nowrap">${yr.label}${yr.key === '1405-1406' && state.mode1405 === 'cap' ? ' (سقف)' : ''}</td>
      <td class="p-2.5 whitespace-nowrap">${formatPersianInt(start.loanToman)}</td>
      <td class="p-2.5 whitespace-nowrap">${formatPersianDecimal(avgCpi, 1)}</td>
      <td class="p-2.5 font-medium text-[#26a69a] whitespace-nowrap">${formatPersianInt(avgReal)}</td>
      <td class="p-2.5 font-medium text-[#f59e0b] whitespace-nowrap">${formatMillionsToman(avgIndexed)}</td>
      <td class="p-2.5 mono-num font-semibold ${gapColor} whitespace-nowrap">${avgGap > 0 ? '+' : ''}${avgGap.toFixed(1)}%</td>
      <td class="p-2.5 mono-num whitespace-nowrap">
        <span class="text-[#26a69a]">$${start.pairOpen.toFixed(2)}</span>
        <span class="text-[#787b86] mx-1">→</span>
        <span class="text-[#ef5350]">$${end.pairClose.toFixed(2)}</span>
      </td>
      <td class="p-2.5 whitespace-nowrap">
        <span class="text-[10px] px-1.5 py-0.5 rounded ${statusMeta.className}">${statusMeta.label}</span>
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
    'cpi_base_1398_07',
    'yoy_inflation_pct',
    'real_value_1398_toman',
    'inflation_indexed_loan_toman',
    'purchasing_power_gap_pct',
    'usd_open',
    'usd_high',
    'usd_low',
    'usd_close',
    'loan_usd_close',
    'cpi_status',
    'usd_status',
  ];

  const rows = data.map((d) =>
    [
      d.time,
      d.jalali,
      d.acad,
      d.loanToman,
      d.cpi,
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
    ].join(',')
  );

  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  triggerFileDownload(csv, `iran-student-loan-${state.degree}-${state.marital}.csv`, 'text/csv;charset=utf-8;');
}

export function downloadDatasetJson(data: ComputedMonthlyPoint[], state: AppState): void {
  const payload = {
    meta: {
      project: 'iran-student-loan-index',
      repository: 'https://github.com/MoeinEMB/iran-student-loan-index',
      license: 'CC BY 4.0',
      degree: state.degree,
      marital: state.marital,
      mode1405: state.mode1405,
      exportedAt: new Date().toISOString(),
    },
    series: data,
  };
  triggerFileDownload(
    JSON.stringify(payload, null, 2),
    `iran-student-loan-${state.degree}-${state.marital}.json`,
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
