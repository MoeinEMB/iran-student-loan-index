const PINE_SCRIPT_V6 = `//@version=6
indicator("Iran Student Loan in USD (LOAN_IR/USD)", shorttitle="LOAN_IR/USD", overlay=false, precision=2)

// Attach this script to a USD/IRT (Toman) or USD/IRR (Rial) chart in TradingView.
// If your chart symbol is quoted in Rials (e.g., 10x Toman), set chartUnit = "Rial (10x)".
degree     = input.string("Bachelor", "Degree / مقطع", options=["Bachelor", "Master", "PhD"])
isMarried  = input.bool(false, "Married / متاهل (1.5x until 1400, 2x from 1401)")
useCap1405 = input.bool(false, "Use 1405 Upper Cap (10-15-20M)")
chartUnit  = input.string("Toman (1x)", "Chart Currency Unit", options=["Toman (1x)", "Rial (10x)"])

getLoanToman(deg, married, cap1405) =>
    y = year(time)
    m = month(time)
    acadYear = m >= 9 ? y : y - 1

    baseLoan = switch acadYear
        2019 => deg == "Bachelor" ? 1000000.0 : deg == "Master" ? 1250000.0 : 1500000.0
        2020 => deg == "Bachelor" ? 1500000.0 : deg == "Master" ? 1750000.0 : 2000000.0
        2021 => deg == "Bachelor" ? 1950000.0 : deg == "Master" ? 2600000.0 : 3250000.0
        2022 => deg == "Bachelor" ? 2500000.0 : deg == "Master" ? 3000000.0 : 3500000.0
        2023 => deg == "Bachelor" ? 3000000.0 : deg == "Master" ? 4000000.0 : 5000000.0
        2024 => deg == "Bachelor" ? 5000000.0 : deg == "Master" ? 7500000.0 : 10000000.0
        2025 => deg == "Bachelor" ? 5000000.0 : deg == "Master" ? 7000000.0 : 10000000.0
        => cap1405 ? (deg == "Bachelor" ? 10000000.0 : deg == "Master" ? 15000000.0 : 20000000.0) : (deg == "Bachelor" ? 7000000.0 : deg == "Master" ? 10000000.0 : 15000000.0)

    mult = married ? (acadYear >= 2022 ? 2.0 : 1.5) : 1.0
    baseLoan * mult

unitFactor = chartUnit == "Rial (10x)" ? 10.0 : 1.0
loanValue  = getLoanToman(degree, isMarried, useCap1405) * unitFactor

pairOpen  = loanValue / open
pairClose = loanValue / close
pairHigh  = loanValue / low
pairLow   = loanValue / high

candleColor = pairClose >= pairOpen ? #26a69a : #ef5350
plotcandle(pairOpen, pairHigh, pairLow, pairClose, title="LOAN_IR/USD", color=candleColor, wickcolor=candleColor, bordercolor=candleColor)
plot(ta.sma(pairClose, 12), title="MA(12)", color=#f59e0b, linewidth=1)`;

export function mountPineScriptTab(container: HTMLElement): void {
  container.innerHTML = `
    <div class="bg-[#131722] border border-[#2a2e39] rounded-lg p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 class="text-sm font-bold text-white">اسکریپت اختصاصی Pine Script v6 برای TradingView.com</h3>
          <p class="text-xs text-[#787b86] mt-0.5">
            این کد را در Pine Editor سایت تریدینگ‌ویو قرار دهید و روی چارت دلار به تومان یا ریال اجرا کنید (پارامتر <span class="mono-num text-[#d1d4dc]">Chart Currency Unit</span> ضریب ۱۰ برابری ریال را خودکار تنظیم می‌کند).
          </p>
        </div>
        <button id="copy-pine-btn" class="bg-[#2962ff] hover:bg-[#1e53e5] text-white text-xs font-semibold px-4 py-2 rounded transition cursor-pointer">
          کپی کد Pine Script
        </button>
      </div>
      <pre id="pine-code-block" dir="ltr" class="bg-[#0d1017] border border-[#2a2e39] rounded p-3 text-xs mono-num text-[#d1d4dc] overflow-x-auto max-h-64 leading-relaxed select-all"></pre>
    </div>
  `;

  const pre = container.querySelector<HTMLElement>('#pine-code-block')!;
  pre.textContent = PINE_SCRIPT_V6;

  const copyBtn = container.querySelector<HTMLButtonElement>('#copy-pine-btn')!;
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PINE_SCRIPT_V6);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PINE_SCRIPT_V6;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    copyBtn.textContent = 'کپی شد!';
    setTimeout(() => {
      copyBtn.textContent = 'کپی کد Pine Script';
    }, 2000);
  });
}
