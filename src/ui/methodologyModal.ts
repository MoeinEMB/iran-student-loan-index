import sourcesData from '../../data/sources.json';
import type { SourceEntry } from '../types';

const BIBTEX = `@misc{moeinemb2026iranstudentloan,
  author       = {MoeinEMB},
  title        = {Iran Student Loan Real Purchasing Power Index (CPI \\& USD): 1390--1405 SH},
  year         = {2026},
  publisher    = {GitHub},
  howpublished = {\\url{https://github.com/MoeinEMB/iran-student-loan-index}},
  note         = {Open-source dataset (CC BY 4.0) and interactive web tool (MIT)}
}`;

export function mountMethodologyModal(modalEl: HTMLElement, openBtn: HTMLElement): void {
  const sources = sourcesData.sources as SourceEntry[];

  const sourcesHtml = sources
    .map(
      (s) => `
      <li class="bg-[#131722] border border-[#2a2e39] rounded p-2.5 flex flex-col gap-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-white">${s.title}</span>
          <span class="mono-num text-[10px] text-[#787b86]">${s.id}</span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-[#787b86]">
          <span>${s.organization}</span>
          <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="text-[#5b8def] hover:underline mono-num">${s.url}</a>
        </div>
      </li>
    `
    )
    .join('');

  modalEl.innerHTML = `
    <div class="bg-[#1e222d] border border-[#2a2e39] rounded-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 shadow-2xl">
      <div class="flex items-center justify-between border-b border-[#2a2e39] pb-3 mb-4">
        <h2 class="text-base font-bold text-white">روش‌شناسی علمی، منابع داده و استناد آکادمیک</h2>
        <button id="close-methodology-btn" class="tv-btn text-xs px-2.5 py-1 rounded">بستن ✕</button>
      </div>

      <div class="space-y-4 text-xs leading-6 text-[#d1d4dc]">
        <div class="bg-[#131722] border border-[#2a2e39] rounded p-3 space-y-1.5">
          <h3 class="font-bold text-white text-sm">فرمول‌های محاسبه قدرت خرید واقعی</h3>
          <p>• <strong>ارزش واقعی (تومان ثابت سال پایه):</strong> <span class="mono-num text-[#26a69a]">V_real(t) = Loan(t) × (CPI_base / CPI(t))</span></p>
          <p>• <strong>وام متناسب با تورم:</strong> <span class="mono-num text-[#f59e0b]">Loan_required(t) = Loan_base × (CPI(t) / CPI_base)</span></p>
          <p>• <strong>شکاف قدرت خرید:</strong> <span class="mono-num text-[#ef5350]">Gap%(t) = ((Loan(t) - Loan_required(t)) / Loan_required(t)) × 100</span></p>
          <p>• <strong>ارزش دلاری معکوس:</strong> <span class="mono-num text-[#5b8def]">High = Loan / USD_Low , Low = Loan / USD_High</span></p>
        </div>

        <div>
          <h3 class="font-bold text-white text-sm mb-2">شفافیت وضعیت داده‌ها</h3>
          <div class="flex flex-wrap gap-2">
            <span class="px-2 py-1 rounded text-[11px] status-badge-official">رسمی: منتشرشده در روزنامه رسمی / بانک مرکزی / TGJU / بخشنامه صندوق رفاه</span>
            <span class="px-2 py-1 rounded text-[11px] status-badge-provisional">مقدماتی: بر اساس گزارش‌های سرانه یا تداوم بخشنامه سال قبل</span>
            <span class="px-2 py-1 rounded text-[11px] status-badge-estimated">برآوردی: سناریوی شبیه‌سازی‌شده کاربر</span>
          </div>
        </div>

        <div>
          <h3 class="font-bold text-white text-sm mb-2">فهرست منابع (data/sources.json)</h3>
          <ul class="space-y-2">${sourcesHtml}</ul>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <h3 class="font-bold text-white text-sm">استناد آکادمیک (BibTeX)</h3>
            <button id="copy-bibtex-btn" class="tv-btn text-[11px] px-2.5 py-1 rounded">کپی BibTeX</button>
          </div>
          <pre id="bibtex-block" dir="ltr" class="bg-[#0d1017] border border-[#2a2e39] rounded p-2.5 text-[11px] mono-num text-[#d1d4dc] overflow-x-auto select-all"></pre>
        </div>
      </div>
    </div>
  `;

  modalEl.querySelector('#bibtex-block')!.textContent = BIBTEX;

  const close = () => modalEl.classList.add('hidden');
  openBtn.addEventListener('click', () => modalEl.classList.remove('hidden'));
  modalEl.querySelector('#close-methodology-btn')?.addEventListener('click', close);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  const copyBibBtn = modalEl.querySelector<HTMLButtonElement>('#copy-bibtex-btn')!;
  copyBibBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      copyBibBtn.textContent = 'کپی شد!';
      setTimeout(() => {
        copyBibBtn.textContent = 'کپی BibTeX';
      }, 2000);
    } catch {
      copyBibBtn.textContent = 'خطا در کپی';
    }
  });
}
