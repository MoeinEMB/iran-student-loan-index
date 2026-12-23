const PINE_SCRIPT_V6 = `//@version=6
indicator("Iran Student Loan in USD (LOAN_IR/USD) 1382-1405 SH", shorttitle="LOAN_IR/USD", overlay=false, precision=2)

// Attach to a USD/IRT (Toman) or USD/IRR (Rial) chart in TradingView.
// If your symbol is quoted in Rials (10x Toman), set chartUnit = "Rial (10x)".
degree    = input.string("Bachelor", "Degree / مقطع", options=["Bachelor", "Master", "PhD"])
isMarried = input.bool(false, "Married / متاهل")
chartUnit = input.string("Toman (1x)", "Chart Currency Unit", options=["Toman (1x)", "Rial (10x)"])

getLoanToman(deg, married) =>
    y = year(time)
    m = month(time)
    acadYear = m >= 9 ? y : y - 1

    singleLoan = switch acadYear
        2003 => 50000.0    // 1382-1383 SH
        2004 => 50000.0    // 1383-1384 SH
        2005 => 60000.0    // 1384-1385 SH
        2006 => 75000.0    // 1385-1386 SH
        2007 => 75000.0    // 1386-1387 SH
        2008 => 100000.0   // 1387-1388 SH
        2009 => 100000.0   // 1388-1389 SH
        2010 => 100000.0   // 1389-1390 SH
        2011 => 250000.0   // 1390-1391 SH
        2012 => 375000.0   // 1391-1392 SH
        2013 => 375000.0   // 1392-1393 SH
        2014 => 382500.0   // 1393-1394 SH
        2015 => 382500.0   // 1394-1395 SH
        2016 => deg == "Bachelor" ? 500000.0 : deg == "Master" ? 550000.0 : 625000.0   // 1395-1396 SH
        2017 => deg == "Bachelor" ? 500000.0 : deg == "Master" ? 550000.0 : 625000.0   // 1396-1397 SH
        2018 => deg == "Bachelor" ? 500000.0 : deg == "Master" ? 550000.0 : 625000.0   // 1397-1398 SH
        2019 => deg == "Bachelor" ? 500000.0 : deg == "Master" ? 550000.0 : 625000.0   // 1398-1399 SH
        2020 => 1500000.0                                                               // 1399-1400 SH
        2021 => deg == "Bachelor" ? 1950000.0 : deg == "Master" ? 2600000.0 : 6000000.0 // 1400-1401 SH
        2022 => deg == "Bachelor" ? 2500000.0 : deg == "Master" ? 3000000.0 : 6500000.0 // 1401-1402 SH
        2023 => deg == "Bachelor" ? 3000000.0 : deg == "Master" ? 5000000.0 : 7000000.0 // 1402-1403 SH
        2024 => deg == "Bachelor" ? 5000000.0 : deg == "Master" ? 7500000.0 : 10000000.0 // 1403-1404 SH
        2025 => deg == "Bachelor" ? 5000000.0 : deg == "Master" ? 7500000.0 : 10000000.0 // 1404-1405 SH
        => deg == "Bachelor" ? 10000000.0 : deg == "Master" ? 15000000.0 : 20000000.0    // 1405-1406 SH (official circular)

    marriedLoan = switch acadYear
        2003 => 75000.0
        2004 => 75000.0
        2005 => 100000.0
        2006 => 125000.0
        2007 => 125000.0
        2008 => 175000.0
        2009 => 175000.0
        2010 => 175000.0
        2011 => 350000.0
        2012 => 525000.0
        2013 => 525000.0
        2014 => 517500.0
        2015 => 517500.0
        2016 => deg == "Bachelor" ? 625000.0 : deg == "Master" ? 750000.0 : 875000.0
        2017 => deg == "Bachelor" ? 625000.0 : deg == "Master" ? 750000.0 : 875000.0
        2018 => deg == "Bachelor" ? 625000.0 : deg == "Master" ? 750000.0 : 875000.0
        2019 => deg == "Bachelor" ? 625000.0 : deg == "Master" ? 750000.0 : 875000.0
        2020 => 2000000.0
        => singleLoan * 2.0

    married ? marriedLoan : singleLoan

unitFactor = chartUnit == "Rial (10x)" ? 10.0 : 1.0
loanValue  = getLoanToman(degree, isMarried) * unitFactor

pairOpen  = loanValue / open
pairClose = loanValue / close
pairHigh  = loanValue / low
pairLow   = loanValue / high

candleColor = pairClose >= pairOpen ? #0f5c5c : #b83227
plotcandle(pairOpen, pairHigh, pairLow, pairClose, title="LOAN_IR/USD", color=candleColor, wickcolor=candleColor, bordercolor=candleColor)
plot(ta.sma(pairClose, 12), title="MA(12)", color=#a66f14, linewidth=1)`;

export function mountPineScriptTab(container: HTMLElement): void {
  container.innerHTML = `
    <div class="bg-[#ffffff] border border-[#ded9ce] p-5">
      <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 class="text-sm font-bold text-[#1a1917]">اسکریپت Pine Script v6 برای TradingView (۱۳۸۲–۱۴۰۵)</h3>
          <p class="text-xs text-[#5a564e] mt-1 leading-6">
            کد زیر را در Pine Editor سایت تریدینگ‌ویو قرار دهید و روی نمودار دلار به تومان یا ریال اجرا کنید؛ مطابق بخشنامه رسمی نیمسال اول ۱۴۰۵–۱۴۰۶ (<span class="tnum">۱۰ / ۱۵ / ۲۰</span> میلیون تومان).
          </p>
        </div>
        <button id="copy-pine-btn" class="ed-btn-primary">کپی کد</button>
      </div>
      <pre id="pine-code-block" dir="ltr" class="bg-[#f2efe8] border border-[#ded9ce] p-4 text-[11.5px] mono-num text-[#1a1917] overflow-x-auto max-h-72 leading-relaxed select-all block"></pre>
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
    copyBtn.textContent = 'کپی شد';
    setTimeout(() => {
      copyBtn.textContent = 'کپی کد';
    }, 2000);
  });
}
