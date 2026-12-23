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

export function renderHeroThesis(
  thesisEl: HTMLElement,
  deckEl: HTMLElement,
  data: ComputedMonthlyPoint[],
  state: AppState
): void {
  if (data.length === 0) return;

  const first = data[0];
  const latest = data[data.length - 1];
  const baseLabel = getBaseYearLabel(state.basePeriod);
  const degLabel = getDegreeLabel(state.degree);
  const marLabel = getMaritalLabel(state.marital);
  const cpiFactor = latest.cpi / first.cpi;
  const usdFactor = latest.usdClose / first.usdClose;

  if (state.view === 'usd-candle') {
    const pct = ((latest.pairClose - first.pairClose) / first.pairClose) * 100;
    const absPct = formatPersianDecimal(Math.abs(pct), 1);
    const directionPhrase =
      pct >= 0
        ? `<span class="text-[#0f5c5c]">${absPct}٪ بیشتر</span>`
        : `<span class="text-[#b83227]">${absPct}٪ کمتر</span>`;

    thesisEl.innerHTML = `ارزش دلاری وام ${degLabel} (${marLabel}) در ${latest.jLabel} معادل <span class="mono-num">${'$' + latest.pairClose.toFixed(2)}</span> است — ${directionPhrase} از ${baseLabel.fullFa}.`;
    deckEl.innerHTML = `نرخ دلار آزاد در این بازه <span class="tnum">${formatPersianDecimal(usdFactor, 1)}</span> برابر شد (<span class="tnum">${formatPersianInt(first.usdClose)}</span> ← <span class="tnum">${formatPersianInt(latest.usdClose)}</span> تومان). مبنای جدول ۱۴۰۵–۱۴۰۶: بخشنامه رسمی نیمسال اول صندوق رفاه دانشجویان (<span class="tnum">۱۰ / ۱۵ / ۲۰</span> میلیون تومان مجرد).`;
    return;
  }

  const gap = latest.purchasingPowerGapPct;
  const absGap = formatPersianDecimal(Math.abs(gap), 1);
  const verbPhrase =
    gap >= 0
      ? `<span class="text-[#0f5c5c]">${absGap}٪ بالاتر</span>`
      : `<span class="text-[#b83227]">${absGap}٪ پایین‌تر</span>`;

  thesisEl.innerHTML = `قدرت خرید واقعی وام ${degLabel} (${marLabel}) در ${latest.jLabel}، ${verbPhrase} از سطح ${baseLabel.fullFa} است.`;
  deckEl.innerHTML = `شاخص کل بهای بانک مرکزی در این بازه <span class="tnum">${formatPersianDecimal(cpiFactor, 1)}</span> برابر شد. برای حفظ قدرت خرید ${baseLabel.fullFa} (<span class="tnum">${formatPersianInt(first.loanToman)}</span> تومان)، مبلغ وام امروز باید <span class="tnum font-semibold text-[#1a1917]">${formatMillionsToman(latest.indexedLoanToman)} تومان</span> باشد؛ مصوبه فعلی: <span class="tnum font-semibold text-[#1a1917]">${formatMillionsToman(latest.loanToman)} تومان</span>.`;
}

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
    const dropColor = totalDropPct >= 0 ? 'text-[#0f5c5c]' : 'text-[#b83227]';

    container.innerHTML = `
      <div class="py-4 pe-4 lg:pe-6 flex flex-col justify-between gap-1">
        <span class="text-[11px] font-medium text-[#8a8479]">ارزش دلاری (${latest.jLabel})</span>
        <span class="mono-num text-2xl font-semibold text-[#1a1917]">$${latest.pairClose.toFixed(2)}</span>
        <span class="text-[11px] text-[#5a564e] tnum">دلار: ${formatPersianInt(latest.usdClose)} تومان</span>
      </div>

      <div class="py-4 ps-4 lg:px-6 lg:border-s border-[#ded9ce] flex flex-col justify-between gap-1">
        <span class="text-[11px] font-medium text-[#8a8479]">اوج تاریخی (High)</span>
        <span class="mono-num text-2xl font-semibold text-[#0f5c5c]">$${peak.pairHigh.toFixed(2)}</span>
        <span class="text-[11px] text-[#5a564e]">${peak.jLabel}</span>
      </div>

      <div class="py-4 pe-4 lg:px-6 lg:border-s border-[#ded9ce] flex flex-col justify-between gap-1">
        <span class="text-[11px] font-medium text-[#8a8479]">کف تاریخی (Low)</span>
        <span class="mono-num text-2xl font-semibold text-[#b83227]">$${lowest.pairLow.toFixed(2)}</span>
        <span class="text-[11px] text-[#5a564e]">${lowest.jLabel}</span>
      </div>

      <div class="py-4 ps-4 lg:ps-6 lg:border-s border-[#ded9ce] flex flex-col justify-between gap-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-medium text-[#8a8479]">تغییر از ${baseLabel.shortFa}</span>
          <span class="text-[10px] ${statusMeta.className}">${statusMeta.label}</span>
        </div>
        <span class="mono-num text-2xl font-semibold ${dropColor}">${totalDropPct > 0 ? '+' : ''}${totalDropPct.toFixed(1)}%</span>
        <span class="text-[11px] text-[#5a564e] tnum">رشد اسمی وام: ${formatPersianDecimal(nominalGrowth, 1)} برابر</span>
      </div>
    `;
    return;
  }

  const gapColor = latest.purchasingPowerGapPct >= 0 ? 'text-[#0f5c5c]' : 'text-[#b83227]';
  const diffToman = latest.indexedLoanToman - latest.loanToman;

  container.innerHTML = `
    <div class="py-4 pe-4 lg:pe-6 flex flex-col justify-between gap-1">
      <span class="text-[11px] font-medium text-[#8a8479]">ارزش واقعی (تومان ثابت ${baseLabel.shortFa})</span>
      <span class="text-2xl font-bold text-[#1a1917] tnum">${formatPersianInt(latest.realValueToman)}</span>
      <span class="text-[11px] text-[#5a564e] tnum">در برابر ${formatPersianInt(first.loanToman)} تومان (${baseLabel.shortFa})</span>
    </div>

    <div class="py-4 ps-4 lg:px-6 lg:border-s border-[#ded9ce] flex flex-col justify-between gap-1">
      <span class="text-[11px] font-medium text-[#8a8479]">وام متناسب با تورم امروز</span>
      <span class="text-2xl font-bold text-[#b83227] tnum">${formatMillionsToman(latest.indexedLoanToman)}</span>
      <span class="text-[11px] text-[#5a564e] tnum">وام مصوب فعلی: ${formatMillionsToman(latest.loanToman)}</span>
    </div>

    <div class="py-4 pe-4 lg:px-6 lg:border-s border-[#ded9ce] flex flex-col justify-between gap-1">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-medium text-[#8a8479]">شکاف قدرت خرید</span>
        <span class="text-[10px] ${statusMeta.className}">${statusMeta.label}</span>
      </div>
      <span class="mono-num text-2xl font-semibold ${gapColor}">${latest.purchasingPowerGapPct > 0 ? '+' : ''}${latest.purchasingPowerGapPct.toFixed(1)}%</span>
      <span class="text-[11px] text-[#5a564e] tnum">${diffToman > 0 ? `کسری: ${formatMillionsToman(diffToman)}` : `مازاد: ${formatMillionsToman(Math.abs(diffToman))}`}</span>
    </div>

    <div class="py-4 ps-4 lg:ps-6 lg:border-s border-[#ded9ce] flex flex-col justify-between gap-1">
      <span class="text-[11px] font-medium text-[#8a8479]">تورم تجمعی از ${baseLabel.fullFa}</span>
      <span class="text-2xl font-bold text-[#1a1917] tnum">${formatPersianDecimal(cumulativeCpiFactor, 1)} <span class="text-sm font-medium text-[#5a564e]">برابر</span></span>
      <span class="text-[11px] text-[#5a564e] tnum">رشد اسمی وام: ${formatPersianDecimal(nominalGrowth, 1)} برابر</span>
    </div>
  `;
}

export function renderChartLegend(
  container: HTMLElement,
  point: ComputedMonthlyPoint,
  state: AppState
): void {
  const baseLabel = getBaseYearLabel(state.basePeriod);
  const statusMeta = getStatusMeta(state.view === 'usd-candle' ? point.usdStatus : point.cpiStatus);

  if (state.view === 'usd-candle') {
    const diff = point.pairClose - point.pairOpen;
    const pct = (diff / point.pairOpen) * 100;
    const isUp = diff >= 0;

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11.5px]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span class="font-bold text-[#1a1917]">${point.jLabel}</span>
          <span class="text-[10.5px] ${statusMeta.className}">${statusMeta.label}</span>
          <span class="text-[#c7c0b1]">·</span>
          <span class="text-[#5a564e] tnum">وام: <strong class="text-[#1a1917]">${formatPersianInt(point.loanToman)}</strong> تومان</span>
          <span class="text-[#c7c0b1]">·</span>
          <span class="text-[#5a564e] tnum">دلار پایانی: <strong class="text-[#1a1917]">${formatPersianInt(point.usdClose)}</strong> تومان</span>
        </div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 mono-num text-[11px]" dir="ltr">
          <span class="text-[#8a8479]">O <strong class="text-[#1a1917]">$${point.pairOpen.toFixed(2)}</strong></span>
          <span class="text-[#8a8479]">H <strong class="text-[#0f5c5c]">$${point.pairHigh.toFixed(2)}</strong></span>
          <span class="text-[#8a8479]">L <strong class="text-[#b83227]">$${point.pairLow.toFixed(2)}</strong></span>
          <span class="text-[#8a8479]">C <strong class="${isUp ? 'text-[#0f5c5c]' : 'text-[#b83227]'}">$${point.pairClose.toFixed(2)}</strong></span>
          <span class="${isUp ? 'text-[#0f5c5c]' : 'text-[#b83227]'} font-semibold">${isUp ? '+' : ''}${pct.toFixed(1)}%</span>
          <span class="text-[#8a8479]">MA12 <strong class="text-[#a66f14]">${point.pairMa12 !== null ? '$' + point.pairMa12.toFixed(2) : '—'}</strong></span>
        </div>
      </div>
    `;
    return;
  }

  const gapColor = point.purchasingPowerGapPct >= 0 ? 'text-[#0f5c5c]' : 'text-[#b83227]';

  container.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11.5px]">
      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span class="font-bold text-[#1a1917]">${point.jLabel}</span>
        <span class="text-[10.5px] ${statusMeta.className}">${statusMeta.label}</span>
        <span class="text-[#c7c0b1]">·</span>
        <span class="text-[#5a564e] tnum">CPI (${baseLabel.shortFa}=۱۰۰): <strong class="text-[#1a1917]">${formatPersianDecimal(point.cpi, 1)}</strong></span>
        ${point.yoyInflationPct !== null ? `<span class="text-[#8a8479] tnum">(تورم سالانه: <strong class="text-[#a66f14]">${formatPersianDecimal(point.yoyInflationPct, 1)}٪</strong>)</span>` : ''}
      </div>

      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] tnum">
        <span class="inline-flex items-center gap-1.5 text-[#5a564e]">
          <span class="inline-block w-3 h-[2px] bg-[#0f5c5c]" aria-hidden="true"></span>
          ${state.view === 'nominal-vs-indexed'
            ? `وام مصوب: <strong class="text-[#1a1917]">${formatPersianInt(point.loanToman)}</strong>`
            : `ارزش واقعی (${baseLabel.shortFa}): <strong class="text-[#1a1917]">${formatPersianInt(point.realValueToman)}</strong>`
          }
        </span>
        <span class="inline-flex items-center gap-1.5 text-[#5a564e]">
          <span class="inline-block w-3 border-t-2 border-dashed border-[#b83227]" aria-hidden="true"></span>
          متناسب با تورم: <strong class="text-[#1a1917]">${formatPersianInt(point.indexedLoanToman)}</strong>
        </span>
        ${state.view === 'real-cpi' && point.realValueMa12 !== null
          ? `<span class="inline-flex items-center gap-1.5 text-[#5a564e] hidden sm:inline-flex">
               <span class="inline-block w-3 h-[1.5px] bg-[#a66f14]" aria-hidden="true"></span>
               MA12: <strong class="text-[#1a1917]">${formatPersianInt(point.realValueMa12)}</strong>
             </span>`
          : ''
        }
        <span class="mono-num text-[11px] font-semibold ${gapColor}">${point.purchasingPowerGapPct > 0 ? '+' : ''}${point.purchasingPowerGapPct.toFixed(1)}%</span>
      </div>
    </div>
  `;
}
