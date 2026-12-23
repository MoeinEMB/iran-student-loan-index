import type { AppState, ComputedMonthlyPoint } from '../types';
import { getBaseYearLabel } from '../engine/inflation';
import {
  formatMillionsToman,
  formatPersianDecimal,
  formatPersianInt,
  getDegreeLabel,
  getMaritalLabel,
  getStatusMeta,
} from '../engine/jalali';

export function renderKpiCards(
  container: HTMLElement,
  data: ComputedMonthlyPoint[],
  state: AppState
): void {
  if (data.length === 0) return;

  const first = data[0];
  const latest = data[data.length - 1];
  const baseLabel = getBaseYearLabel(state.basePeriod);
  const nominalGrowth = latest.loanToman / first.loanToman;
  const cumulativeCpiFactor = latest.cpi / first.cpi;
  const statusMeta = getStatusMeta(state.view === 'usd-candle' ? latest.usdStatus : latest.cpiStatus);

  if (state.view === 'usd-candle') {
    let peak = data[0];
    let lowest = data[0];
    for (const d of data) {
      if (d.pairHigh > peak.pairHigh) peak = d;
      if (d.pairLow < lowest.pairLow) lowest = d;
    }
    const totalDropPct = ((latest.pairClose - first.pairClose) / first.pairClose) * 100;
    const latestColor = latest.pairClose >= latest.pairOpen ? 'text-[#26a69a]' : 'text-[#ef5350]';
    const dropColor = totalDropPct >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]';

    container.innerHTML = `
      <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
        <div class="flex items-center justify-between text-xs text-[#787b86]">
          <span>ارزش دلاری فعلی (${latest.jLabel})</span>
          <span class="text-[11px] text-[#5b8def] font-medium">${formatPersianInt(latest.loanToman)} تومان</span>
        </div>
        <div class="mt-1.5 flex items-baseline justify-between gap-2">
          <span class="mono-num text-xl md:text-2xl font-bold ${latestColor}">$${latest.pairClose.toFixed(2)}</span>
          <span class="text-[11px] text-[#787b86]">دلار: <strong class="mono-num text-[#d1d4dc]">${latest.usdClose.toLocaleString('en-US')}</strong> تومان</span>
        </div>
      </div>

      <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
        <div class="flex items-center justify-between text-xs text-[#787b86]">
          <span>سقف تاریخی دلاری (High)</span>
          <span class="text-[11px] text-[#26a69a] font-medium">${peak.jLabel}</span>
        </div>
        <div class="mt-1.5 flex items-baseline justify-between gap-2">
          <span class="mono-num text-xl md:text-2xl font-bold text-[#26a69a]">$${peak.pairHigh.toFixed(2)}</span>
          <span class="text-[11px] text-[#787b86]">وام ${formatMillionsToman(peak.loanToman)} / دلار ${formatPersianInt(peak.usdLow)}</span>
        </div>
      </div>

      <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
        <div class="flex items-center justify-between text-xs text-[#787b86]">
          <span>کف تاریخی دلاری (Low)</span>
          <span class="text-[11px] text-[#ef5350] font-medium">${lowest.jLabel}</span>
        </div>
        <div class="mt-1.5 flex items-baseline justify-between gap-2">
          <span class="mono-num text-xl md:text-2xl font-bold text-[#ef5350]">$${lowest.pairLow.toFixed(2)}</span>
          <span class="text-[11px] text-[#787b86]">وام ${formatMillionsToman(lowest.loanToman)} / دلار ${formatPersianInt(lowest.usdHigh)}</span>
        </div>
      </div>

      <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
        <div class="flex items-center justify-between text-xs text-[#787b86]">
          <span>تغییر قدرت خرید دلاری (${baseLabel.shortFa} تا امروز)</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded ${statusMeta.className}">${statusMeta.label}</span>
        </div>
        <div class="mt-1.5 flex items-baseline justify-between gap-2">
          <span class="mono-num text-xl md:text-2xl font-bold ${dropColor}">${totalDropPct > 0 ? '+' : ''}${totalDropPct.toFixed(1)}%</span>
          <span class="text-[11px] text-[#787b86]">رشد اسمی: <strong class="text-[#d1d4dc]">${formatPersianDecimal(nominalGrowth, 1)} برابر</strong></span>
        </div>
      </div>
    `;
    return;
  }

  const gapColor = latest.purchasingPowerGapPct >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]';
  const deficitToman = latest.indexedLoanToman - latest.loanToman;

  container.innerHTML = `
    <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
      <div class="flex items-center justify-between text-xs text-[#787b86]">
        <span>ارزش واقعی فعلی (تومان ثابت ${baseLabel.shortFa})</span>
        <span class="text-[11px] text-[#5b8def] font-medium">${latest.jLabel}</span>
      </div>
      <div class="mt-1.5 flex items-baseline justify-between gap-2">
        <span class="text-lg md:text-xl font-bold ${gapColor}">${formatPersianInt(latest.realValueToman)} <span class="text-xs font-normal text-[#787b86]">تومان</span></span>
        <span class="text-[11px] text-[#787b86]">پایه ${baseLabel.shortFa}: <strong class="text-[#d1d4dc]">${formatPersianInt(first.loanToman)}</strong></span>
      </div>
    </div>

    <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
      <div class="flex items-center justify-between text-xs text-[#787b86]">
        <span>وام متناسب با تورم امروز</span>
        <span class="text-[11px] text-[#f59e0b] font-medium">CPI: ${formatPersianDecimal(latest.cpi, 1)}</span>
      </div>
      <div class="mt-1.5 flex items-baseline justify-between gap-2">
        <span class="text-lg md:text-xl font-bold text-[#f59e0b]">${formatMillionsToman(latest.indexedLoanToman)}</span>
        <span class="text-[11px] text-[#787b86]">وام فعلی: <strong class="text-[#d1d4dc]">${formatMillionsToman(latest.loanToman)}</strong></span>
      </div>
    </div>

    <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
      <div class="flex items-center justify-between text-xs text-[#787b86]">
        <span>شکاف قدرت خرید واقعی (نسبت به ${baseLabel.shortFa})</span>
        <span class="text-[10px] px-1.5 py-0.5 rounded ${statusMeta.className}">${statusMeta.label}</span>
      </div>
      <div class="mt-1.5 flex items-baseline justify-between gap-2">
        <span class="mono-num text-xl md:text-2xl font-bold ${gapColor}">${latest.purchasingPowerGapPct > 0 ? '+' : ''}${latest.purchasingPowerGapPct.toFixed(1)}%</span>
        <span class="text-[11px] text-[#787b86]">${deficitToman > 0 ? `کسری: ${formatMillionsToman(deficitToman)}` : `مازاد: ${formatMillionsToman(Math.abs(deficitToman))}`}</span>
      </div>
    </div>

    <div class="bg-[#1e222d] border border-[#2a2e39] rounded-md p-3 flex flex-col justify-between">
      <div class="flex items-center justify-between text-xs text-[#787b86]">
        <span>تورم تجمعی در برابر رشد اسمی</span>
        <span class="text-[11px] text-[#787b86]">از ${baseLabel.fullFa}</span>
      </div>
      <div class="mt-1.5 flex items-baseline justify-between gap-2">
        <span class="text-lg md:text-xl font-bold text-white">${formatPersianDecimal(cumulativeCpiFactor, 1)}× <span class="text-xs font-normal text-[#ef5350]">تورم</span></span>
        <span class="text-xs text-[#787b86]">در برابر <strong class="text-[#5b8def]">${formatPersianDecimal(nominalGrowth, 1)}×</strong> رشد وام</span>
      </div>
    </div>
  `;
}

export function renderChartLegend(
  container: HTMLElement,
  point: ComputedMonthlyPoint,
  state: AppState
): void {
  const degTitle = `وام تحصیلی ${getDegreeLabel(state.degree)} (${getMaritalLabel(state.marital)})`;
  const baseLabel = getBaseYearLabel(state.basePeriod);
  const statusMeta = getStatusMeta(state.view === 'usd-candle' ? point.usdStatus : point.cpiStatus);

  if (state.view === 'usd-candle') {
    const diff = point.pairClose - point.pairOpen;
    const pct = (diff / point.pairOpen) * 100;
    const isUp = diff >= 0;
    const badgeCls = isUp
      ? 'bg-[#26a69a]/20 text-[#26a69a]'
      : 'bg-[#ef5350]/20 text-[#ef5350]';

    container.innerHTML = `
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="font-bold text-white">${degTitle} به دلار آزاد</span>
        <span class="text-[#787b86]">•</span>
        <span class="bg-[#2962ff]/20 text-[#5b8def] px-2 py-0.5 rounded font-semibold">${point.jLabel}</span>
        <span class="text-[10px] px-1.5 py-0.5 rounded ${statusMeta.className}">${statusMeta.label}</span>
        <span class="text-[#787b86]">•</span>
        <span class="text-[#787b86]">وام: <strong class="text-[#d1d4dc]">${formatPersianInt(point.loanToman)} تومان</strong></span>
        <span class="text-[#787b86]">•</span>
        <span class="text-[#787b86]">دلار بسته: <strong class="text-[#d1d4dc]">${formatPersianInt(point.usdClose)} تومان</strong></span>
      </div>
      <div class="flex flex-wrap items-center gap-3 text-xs mono-num" dir="ltr">
        <span><span class="text-[#787b86]">O</span> <strong class="text-[#d1d4dc]">$${point.pairOpen.toFixed(2)}</strong></span>
        <span><span class="text-[#787b86]">H</span> <strong class="text-[#26a69a]">$${point.pairHigh.toFixed(2)}</strong></span>
        <span><span class="text-[#787b86]">L</span> <strong class="text-[#ef5350]">$${point.pairLow.toFixed(2)}</strong></span>
        <span><span class="text-[#787b86]">C</span> <strong class="${isUp ? 'text-[#26a69a]' : 'text-[#ef5350]'}">$${point.pairClose.toFixed(2)}</strong></span>
        <span class="px-1.5 py-0.5 rounded text-[11px] font-semibold ${badgeCls}">${isUp ? '+' : '-'}$${Math.abs(diff).toFixed(2)} (${isUp ? '+' : ''}${pct.toFixed(2)}%)</span>
        <span class="text-[#787b86] text-[11px]">MA(12): <strong class="text-[#f59e0b]">${point.pairMa12 !== null ? '$' + point.pairMa12.toFixed(2) : '—'}</strong></span>
      </div>
    `;
    return;
  }

  const gapBadge =
    point.purchasingPowerGapPct >= 0
      ? 'bg-[#26a69a]/20 text-[#26a69a]'
      : 'bg-[#ef5350]/20 text-[#ef5350]';

  container.innerHTML = `
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-bold text-white">${degTitle} — تعدیل‌شده با تورم (CPI)</span>
      <span class="text-[#787b86]">•</span>
      <span class="bg-[#2962ff]/20 text-[#5b8def] px-2 py-0.5 rounded font-semibold">${point.jLabel}</span>
      <span class="text-[10px] px-1.5 py-0.5 rounded ${statusMeta.className}">${statusMeta.label}</span>
      <span class="text-[#787b86]">•</span>
      <span class="text-[#787b86]">CPI(${baseLabel.shortFa}=۱۰۰): <strong class="text-[#d1d4dc]">${formatPersianDecimal(point.cpi, 1)}</strong></span>
      ${point.yoyInflationPct !== null ? `<span class="text-[#787b86]">(تورم نقطه‌به‌نقطه: <strong class="text-[#f59e0b]">${formatPersianDecimal(point.yoyInflationPct, 1)}%</strong>)</span>` : ''}
    </div>
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <span><span class="text-[#787b86]">وام مصوب:</span> <strong class="text-[#5b8def]">${formatPersianInt(point.loanToman)} تومان</strong></span>
      <span><span class="text-[#787b86]">ارزش واقعی (تومان ${baseLabel.shortFa}):</span> <strong class="text-[#26a69a]">${formatPersianInt(point.realValueToman)} تومان</strong></span>
      <span><span class="text-[#787b86]">وام متناسب با تورم:</span> <strong class="text-[#ef5350]">${formatPersianInt(point.indexedLoanToman)} تومان</strong></span>
      <span class="px-1.5 py-0.5 rounded text-[11px] font-semibold mono-num ${gapBadge}">${point.purchasingPowerGapPct > 0 ? '+' : ''}${point.purchasingPowerGapPct.toFixed(1)}%</span>
    </div>
  `;
}
