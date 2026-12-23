import './styles/main.css';
import type { AppState, BasePeriod, ChartView, ComputedMonthlyPoint, Degree, MaritalStatus, Mode1405 } from './types';
import { buildComputedDataset, getBaseYearLabel } from './engine/inflation';
import { readStateFromUrl, writeStateToUrl } from './engine/urlState';
import { getDegreeLabel, getMaritalLabel } from './engine/jalali';
import { ChartManager } from './chart/chartManager';
import { renderChartLegend, renderKpiCards } from './ui/kpiCards';
import { downloadDatasetCsv, downloadDatasetJson, renderAcademicTable } from './ui/academicTable';
import { mountSimulator } from './ui/simulator';
import { mountPineScriptTab } from './ui/pineScript';
import { mountMethodologyModal } from './ui/methodologyModal';

const urlInitial = readStateFromUrl();

const state: AppState = {
  view: urlInitial.view ?? 'real-cpi',
  degree: urlInitial.degree ?? 'bachelor',
  marital: urlInitial.marital ?? 'single',
  mode1405: urlInitial.mode1405 ?? 'exec',
  basePeriod: urlInitial.basePeriod ?? '1390-07',
  simulation: null,
};

let currentData: ComputedMonthlyPoint[] = [];

const headerSymbolEl = document.getElementById('header-symbol')!;
const kpiStripEl = document.getElementById('kpi-strip')!;
const chartLegendEl = document.getElementById('chart-legend')!;
const chartContainerEl = document.getElementById('tv-chart-container')!;
const tableBodyEl = document.getElementById('history-table-body')!;
const simContainerEl = document.getElementById('tab-content-sim')!;
const pineContainerEl = document.getElementById('tab-content-pine')!;
const methodologyModalEl = document.getElementById('methodology-modal')!;
const methodologyBtnEl = document.getElementById('btn-methodology')!;

const chartManager = new ChartManager(chartContainerEl, (point) => {
  renderChartLegend(chartLegendEl, point, state);
});

function updateActiveButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
    btn.className =
      btn.dataset.view === state.view
        ? 'tv-btn tv-btn-active text-xs px-2.5 py-1 rounded'
        : 'tv-btn text-xs px-2.5 py-1 rounded border-0';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-deg]').forEach((btn) => {
    btn.className =
      btn.dataset.deg === state.degree
        ? 'tv-btn tv-btn-active text-xs px-2.5 py-1 rounded'
        : 'tv-btn text-xs px-2.5 py-1 rounded border-0';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mar]').forEach((btn) => {
    btn.className =
      btn.dataset.mar === state.marital
        ? 'tv-btn tv-btn-active text-xs px-2.5 py-1 rounded'
        : 'tv-btn text-xs px-2.5 py-1 rounded border-0';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    btn.className =
      btn.dataset.mode === state.mode1405
        ? 'tv-btn tv-btn-active text-xs px-2.5 py-1 rounded'
        : 'tv-btn text-xs px-2.5 py-1 rounded border-0';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-base]').forEach((btn) => {
    btn.className =
      btn.dataset.base === state.basePeriod
        ? 'tv-btn tv-btn-active text-xs px-2.5 py-1 rounded'
        : 'tv-btn text-xs px-2.5 py-1 rounded border-0';
  });

  headerSymbolEl.textContent =
    state.view === 'usd-candle'
      ? 'LOAN_IR / USD'
      : state.view === 'nominal-vs-indexed'
        ? 'LOAN_IR vs CPI'
        : 'LOAN_IR / CPI';
}

function renderAll(): void {
  currentData = buildComputedDataset(state);
  updateActiveButtons();
  writeStateToUrl(state);
  chartManager.render(currentData, state);
  renderKpiCards(kpiStripEl, currentData, state);
  renderAcademicTable(tableBodyEl, currentData, state);
}

// Wire toolbar buttons
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.view = btn.dataset.view as ChartView;
    renderAll();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-deg]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.degree = btn.dataset.deg as Degree;
    renderAll();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-mar]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.marital = btn.dataset.mar as MaritalStatus;
    renderAll();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.mode1405 = btn.dataset.mode as Mode1405;
    renderAll();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-base]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.basePeriod = btn.dataset.base as BasePeriod;
    renderAll();
  });
});

// Tabs
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab!;
    ['table', 'sim', 'pine'].forEach((t) => {
      const tabBtn = document.getElementById(`tab-btn-${t}`)!;
      const content = document.getElementById(`tab-content-${t}`)!;
      if (t === target) {
        tabBtn.className = 'tv-btn tv-btn-active text-xs md:text-sm px-3.5 py-1.5 rounded-md';
        content.classList.remove('hidden');
      } else {
        tabBtn.className = 'tv-btn text-xs md:text-sm px-3.5 py-1.5 rounded-md';
        content.classList.add('hidden');
      }
    });
  });
});

// Action buttons
document.getElementById('btn-reset-zoom')?.addEventListener('click', () => {
  chartManager.fitContent();
});

document.getElementById('btn-export-png')?.addEventListener('click', () => {
  const baseLabel = getBaseYearLabel(state.basePeriod);
  const modeTitle =
    state.view === 'usd-candle'
      ? 'ارزش دلاری وام تحصیلی (LOAN_IR / USD)'
      : state.view === 'nominal-vs-indexed'
        ? 'مقایسه وام مصوب با وام متناسب با تورم (CPI)'
        : `ارزش واقعی وام تحصیلی تعدیل‌شده با تورم (تومان ثابت ${baseLabel.fullFa})`;
  const subtitle = `مقطع ${getDegreeLabel(state.degree)} (${getMaritalLabel(state.marital)}) — ${baseLabel.fullFa} تا آبان ۱۴۰۵`;
  chartManager.exportPng(modeTitle, subtitle);
});

const shareBtn = document.getElementById('btn-share-url') as HTMLButtonElement;
shareBtn?.addEventListener('click', async () => {
  const url = writeStateToUrl(state);
  try {
    await navigator.clipboard.writeText(url);
    shareBtn.textContent = 'لینک کپی شد!';
    setTimeout(() => {
      shareBtn.textContent = 'اشتراک لینک';
    }, 2000);
  } catch {
    shareBtn.textContent = 'خطا در کپی';
  }
});

document.getElementById('btn-download-csv')?.addEventListener('click', () => {
  downloadDatasetCsv(currentData, state);
});

document.getElementById('btn-download-json')?.addEventListener('click', () => {
  downloadDatasetJson(currentData, state);
});

// Initial render & secondary modules
renderAll();

mountSimulator(
  simContainerEl,
  () => {
    const nonSim = currentData.filter((d) => !d.isSimulated);
    return nonSim[nonSim.length - 1];
  },
  () => currentData[0].cpi1395,
  () => getBaseYearLabel(state.basePeriod).shortFa,
  (sim) => {
    state.simulation = sim;
    renderAll();
  },
  () => {
    state.simulation = null;
    renderAll();
  }
);

mountPineScriptTab(pineContainerEl);
mountMethodologyModal(methodologyModalEl, methodologyBtnEl);
