import sourcesData from '../../data/sources.json';
import type { SourceEntry } from '../types';

const BIBTEX = `@misc{moeinemb2026iranstudentloan,
  author       = {MoeinEMB},
  title        = {Iran Student Loan Real Purchasing Power Index (CPI \\& USD): 1382--1405 SH},
  year         = {2026},
  version      = {2.0.0},
  publisher    = {GitHub},
  howpublished = {\\url{https://github.com/MoeinEMB/iran-student-loan-index}},
  note         = {Open-source dataset (CC BY 4.0) and interactive web tool (MIT)}
}`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpsUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' ? parsed.href : '#';
  } catch {
    return '#';
  }
}

export function mountMethodologyModal(modalEl: HTMLElement): void {
  const sources = sourcesData.sources as SourceEntry[];

  const sourcesHtml = sources
    .map(
      (s) => {
        const href = escapeHtml(safeHttpsUrl(s.url));
        return `
      <li class="py-2.5 border-b border-[#ece8df] last:border-b-0 flex flex-col gap-1">
        <div class="flex items-start justify-between gap-3">
          <span class="text-xs font-medium text-[#1a1917] leading-5">${escapeHtml(s.title)}</span>
          <span class="mono-num text-[10px] text-[#8a8479] shrink-0">${escapeHtml(s.id)}</span>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8a8479]">
          <span>${escapeHtml(s.organization)}</span>
          <a href="${href}" target="_blank" rel="noopener noreferrer" class="text-[#0f5c5c] hover:underline mono-num break-all">${escapeHtml(s.url)}</a>
        </div>
      </li>
    `;
      }
    )
    .join('');

  modalEl.innerHTML = `
    <div class="bg-[#ffffff] border border-[#c7c0b1] max-w-2xl w-full max-h-[86vh] overflow-y-auto p-6 shadow-xl">
      <div class="flex items-center justify-between border-b border-[#ded9ce] pb-3.5 mb-5">
        <div>
          <h2 class="text-base font-bold text-[#1a1917]">روش‌شناسی علمی، منابع داده و استناد</h2>
          <p class="text-[11px] text-[#8a8479] mt-0.5">نسخه ۲.۰.۰ — پوشش ۲۷۸ ماه رسمی (مهر ۱۳۸۲ تا آبان ۱۴۰۵)</p>
        </div>
        <button id="close-methodology-btn" class="ed-btn-ghost">بستن ✕</button>
      </div>

      <div class="space-y-5 text-xs leading-6 text-[#5a564e]">
        <div class="bg-[#f6f4ef] border border-[#ded9ce] p-4 space-y-1.5">
          <h3 class="font-bold text-[#1a1917] text-[13px] mb-1">فرمول‌های محاسبه</h3>
          <p>• <strong class="text-[#1a1917]">ارزش واقعی (تومان ثابت سال پایه):</strong> <span class="mono-num text-[#0f5c5c]">V_real(t) = Loan(t) × (CPI_base / CPI(t))</span></p>
          <p>• <strong class="text-[#1a1917]">وام متناسب با تورم:</strong> <span class="mono-num text-[#b83227]">Loan_required(t) = Loan_base × (CPI(t) / CPI_base)</span></p>
          <p>• <strong class="text-[#1a1917]">شکاف قدرت خرید:</strong> <span class="mono-num text-[#1a1917]">Gap%(t) = ((Loan(t) − Loan_required(t)) / Loan_required(t)) × 100</span></p>
          <p>• <strong class="text-[#1a1917]">ارزش دلاری معکوس:</strong> <span class="mono-num text-[#5a564e]">High = Loan / USD_Low , Low = Loan / USD_High</span></p>
        </div>

        <div class="border-s-2 border-[#0f5c5c] ps-3.5 py-0.5">
          <h3 class="font-bold text-[#1a1917] text-[13px]">به‌روزرسانی سند رسمی ۱۴۰۵–۱۴۰۶</h3>
          <p class="mt-1">
            بر اساس جدول رسمی ابلاغی صندوق رفاه دانشجویان وزارت علوم برای نیمسال اول ۱۴۰۵–۱۴۰۶ (آرشیوشده در
            <a href="https://github.com/MoeinEMB/iran-student-loan-index/blob/main/docs/sources/swf-1405-1406-sem1.jpg" target="_blank" rel="noopener noreferrer" class="text-[#0f5c5c] hover:underline mono-num">docs/sources/swf-1405-1406-sem1.jpg</a>)،
            مبلغ وام تحصیلی روزانه غیرشاغل <strong class="text-[#1a1917]">۱۰ / ۱۵ / ۲۰ میلیون تومان</strong> (مجرد؛ متاهل ۲ برابر) ثبت شده و دوگانه قبلی (<span class="tnum">۷/۱۰/۱۵</span> میلیون) حذف شد. سایر اقلام همان جدول برای شفافیت: ودیعه مسکن متاهلی (<span class="tnum">۱۵۰/۲۲۵/۳۰۰</span> میلیون)، ضروری (<span class="tnum">۲۰</span> میلیون) و شهریه (<span class="tnum">۵/۷/۱۰</span> میلیون تومان).
          </p>
        </div>

        <div>
          <h3 class="font-bold text-[#1a1917] text-[13px] mb-2">راهنمای وضعیت داده‌ها</h3>
          <div class="flex flex-wrap gap-x-5 gap-y-1.5 text-[11.5px]">
            <span class="status-badge-official">رسمی (بانک مرکزی / روزنامه رسمی / TGJU / بخشنامه صندوق)</span>
            <span class="status-badge-provisional">مقدماتی (گزارش سرانه یا تداوم مصوبه سال قبل)</span>
            <span class="status-badge-estimated">برآوردی (سناریوی شبیه‌سازی‌شده کاربر)</span>
          </div>
        </div>

        <div>
          <h3 class="font-bold text-[#1a1917] text-[13px] mb-1">فهرست منابع (<span class="mono-num">data/sources.json</span>)</h3>
          <ul class="border-t border-[#ded9ce]">${sourcesHtml}</ul>
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-bold text-[#1a1917] text-[13px]">استناد آکادمیک (BibTeX)</h3>
            <button id="copy-bibtex-btn" class="ed-btn-ghost text-[11px] py-1 px-2.5">کپی BibTeX</button>
          </div>
          <pre id="bibtex-block" dir="ltr" class="bg-[#f2efe8] border border-[#ded9ce] p-3 text-[11px] mono-num text-[#1a1917] overflow-x-auto select-all block"></pre>
        </div>
      </div>
    </div>
  `;

  modalEl.querySelector('#bibtex-block')!.textContent = BIBTEX;

  const open = () => modalEl.classList.remove('hidden');
  const close = () => modalEl.classList.add('hidden');

  document.querySelectorAll<HTMLElement>('[data-open-methodology]').forEach((btn) => {
    btn.addEventListener('click', open);
  });
  modalEl.querySelector('#close-methodology-btn')?.addEventListener('click', close);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalEl.classList.contains('hidden')) close();
  });

  const copyBibBtn = modalEl.querySelector<HTMLButtonElement>('#copy-bibtex-btn')!;
  copyBibBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      copyBibBtn.textContent = 'کپی شد';
      setTimeout(() => {
        copyBibBtn.textContent = 'کپی BibTeX';
      }, 2000);
    } catch {
      copyBibBtn.textContent = 'خطا در کپی';
    }
  });
}
