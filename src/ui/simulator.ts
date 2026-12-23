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
    <div class="bg-[#131722] border border-[#2a2e39] rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
      <div>
        <label for="sim-loan-input" class="block text-xs text-[#787b86] mb-1.5">مبلغ وام تحصیلی فرضی (تومان)</label>
        <input id="sim-loan-input" type="number" step="500000" value="10000000"
          class="w-full bg-[#1e222d] border border-[#2a2e39] rounded px-3 py-2 text-sm text-white mono-num focus:outline-none focus:border-[#2962ff]" />
        <p class="text-[11px] text-[#787b86] mt-1">مثلاً ۱۰ یا ۱۵ میلیون تومان</p>
      </div>

      <div>
        <label for="sim-inf-input" class="block text-xs text-[#787b86] mb-1.5">تورم ماهانه فرضی آذر ۱۴۰۵ (درصد)</label>
        <input id="sim-inf-input" type="number" step="0.5" value="4.6"
          class="w-full bg-[#1e222d] border border-[#2a2e39] rounded px-3 py-2 text-sm text-white mono-num focus:outline-none focus:border-[#2962ff]" />
        <p class="text-[11px] text-[#787b86] mt-1">تورم ماهانه مهر و آبان ۱۴۰۵: ۴.۶٪</p>
      </div>

      <div>
        <label for="sim-usd-input" class="block text-xs text-[#787b86] mb-1.5">نرخ دلار فرضی آذر ۱۴۰۵ (تومان)</label>
        <input id="sim-usd-input" type="number" step="1000" value="290090"
          class="w-full bg-[#1e222d] border border-[#2a2e39] rounded px-3 py-2 text-sm text-white mono-num focus:outline-none focus:border-[#2962ff]" />
        <p class="text-[11px] text-[#787b86] mt-1">پایانی واقعی آذر ۱۴۰۵ (TGJU): ۲۹۰٬۰۹۰ تومان</p>
      </div>

      <div class="flex flex-col justify-between bg-[#1e222d] border border-[#2a2e39] rounded p-3 gap-2">
        <div class="flex items-center justify-between text-xs">
          <span id="sim-real-label" class="text-[#787b86]">ارزش واقعی (تومان پایه):</span>
          <strong id="sim-preview-real" class="text-[#26a69a]">—</strong>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-[#787b86]">معادل دلاری:</span>
          <strong id="sim-preview-usd" class="mono-num text-[#5b8def]">—</strong>
        </div>
        <div class="flex items-center gap-2 mt-1">
          <button id="sim-apply-btn" class="flex-1 bg-[#2962ff] hover:bg-[#1e53e5] text-white text-xs font-semibold py-2 px-2.5 rounded transition cursor-pointer">
            اعمال روی چارت
          </button>
          <button id="sim-remove-btn" class="tv-btn text-xs py-2 px-2.5 rounded">
            حذف
          </button>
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
