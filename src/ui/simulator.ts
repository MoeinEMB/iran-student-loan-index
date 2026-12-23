import type { ComputedMonthlyPoint, SimulatedScenario } from '../types';
import { computeRealValue } from '../engine/inflation';
import { formatPersianInt } from '../engine/jalali';

export function mountSimulator(
  container: HTMLElement,
  getLatestRealPoint: () => ComputedMonthlyPoint,
  getBaseCpi1395: () => number,
  getBaseShortLabel: () => string,
  onApply: (sim: SimulatedScenario) => void,
  onRemove: () => void
): void {
  container.innerHTML = `
    <div class="bg-[#ffffff] border border-[#ded9ce] p-5 grid grid-cols-1 md:grid-cols-4 gap-5 items-stretch">
      <div>
        <label for="sim-loan-input" class="block text-xs font-medium text-[#5a564e] mb-1.5">مبلغ وام تحصیلی فرضی (تومان)</label>
        <input id="sim-loan-input" type="number" step="500000" value="12000000"
          class="w-full bg-[#f6f4ef] border border-[#c7c0b1] rounded-[3px] px-3 py-2 text-sm text-[#1a1917] mono-num focus:outline-none focus:border-[#0f5c5c]" />
        <p class="text-[11px] text-[#8a8479] mt-1.5">مصوبه رسمی ۱۴۰۵: ۱۰ / ۱۵ / ۲۰ میلیون</p>
      </div>

      <div>
        <label for="sim-inf-input" class="block text-xs font-medium text-[#5a564e] mb-1.5">تورم ماهانه فرضی آذر ۱۴۰۵ (٪)</label>
        <input id="sim-inf-input" type="number" step="0.5" value="4.6"
          class="w-full bg-[#f6f4ef] border border-[#c7c0b1] rounded-[3px] px-3 py-2 text-sm text-[#1a1917] mono-num focus:outline-none focus:border-[#0f5c5c]" />
        <p class="text-[11px] text-[#8a8479] mt-1.5">تورم ماهانه مهر و آبان ۱۴۰۵: ۴.۶٪</p>
      </div>

      <div>
        <label for="sim-usd-input" class="block text-xs font-medium text-[#5a564e] mb-1.5">نرخ دلار فرضی آذر ۱۴۰۵ (تومان)</label>
        <input id="sim-usd-input" type="number" step="1000" value="290090"
          class="w-full bg-[#f6f4ef] border border-[#c7c0b1] rounded-[3px] px-3 py-2 text-sm text-[#1a1917] mono-num focus:outline-none focus:border-[#0f5c5c]" />
        <p class="text-[11px] text-[#8a8479] mt-1.5">پایانی واقعی آذر ۱۴۰۵ (TGJU): ۲۹۰٬۰۹۰</p>
      </div>

      <div class="flex flex-col justify-between bg-[#f6f4ef] border border-[#ded9ce] p-3.5 gap-2">
        <div class="flex items-center justify-between text-xs">
          <span id="sim-real-label" class="text-[#5a564e]">ارزش واقعی:</span>
          <strong id="sim-preview-real" class="text-[#0f5c5c] tnum">—</strong>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-[#5a564e]">معادل دلاری:</span>
          <strong id="sim-preview-usd" class="mono-num text-[#1a1917]">—</strong>
        </div>
        <div class="flex items-center gap-2 pt-1.5">
          <button id="sim-apply-btn" class="ed-btn-primary flex-1">اعمال روی نمودار</button>
          <button id="sim-remove-btn" class="ed-btn-ghost">حذف</button>
        </div>
      </div>
    </div>
  `;

  const loanInput = container.querySelector<HTMLInputElement>('#sim-loan-input')!;
  const infInput = container.querySelector<HTMLInputElement>('#sim-inf-input')!;
  const usdInput = container.querySelector<HTMLInputElement>('#sim-usd-input')!;
  const previewReal = container.querySelector<HTMLElement>('#sim-preview-real')!;
  const previewUsd = container.querySelector<HTMLElement>('#sim-preview-usd')!;
  const realLabel = container.querySelector<HTMLElement>('#sim-real-label')!;

  const updatePreview = () => {
    const loanVal = Math.max(0, Number(loanInput.value) || 0);
    const infPct = Number(infInput.value) || 0;
    const usdVal = Math.max(1, Number(usdInput.value) || 1);
    const latest = getLatestRealPoint();
    const nextCpi1395 = latest.cpi1395 * (1 + infPct / 100);
    const realVal = computeRealValue(loanVal, nextCpi1395, getBaseCpi1395());
    const usdEq = loanVal / usdVal;

    realLabel.textContent = `ارزش واقعی (تومان ${getBaseShortLabel()}):`;
    previewReal.textContent = `${formatPersianInt(realVal)} تومان`;
    previewUsd.textContent = `$${usdEq.toFixed(2)}`;
  };

  [loanInput, infInput, usdInput].forEach((el) => el.addEventListener('input', updatePreview));

  container.querySelector('#sim-apply-btn')?.addEventListener('click', () => {
    onApply({
      loanToman: Math.max(100_000, Number(loanInput.value) || 10_000_000),
      monthlyInflationPct: Number(infInput.value) || 0,
      usdToman: Math.max(1000, Number(usdInput.value) || 290_090),
    });
  });

  container.querySelector('#sim-remove-btn')?.addEventListener('click', () => {
    onRemove();
  });

  updatePreview();
}
