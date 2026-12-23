import './styles/main.css';
import type { AppState, BasePeriod, ChartView, ComputedMonthlyPoint, Degree, MaritalStatus } from './types';
import { buildComputedDataset, getBaseYearLabel } from './engine/inflation';
import { readStateFromUrl, writeStateToUrl } from './engine/urlState';
import { getDegreeLabel, getMaritalLabel } from './engine/jalali';
import { ChartManager } from './chart/chartManager';
import { renderChartLegend, renderHeroThesis, renderKpiCards } from './ui/kpiCards';
import { downloadDatasetCsv, downloadDatasetJson, renderAcademicTable } from './ui/academicTable';
import { mountSimulator } from './ui/simulator';
import { mountPineScriptTab } from './ui/pineScript';
import { mountMethodologyModal } from './ui/methodologyModal';

const urlInitial = readStateFromUrl();

const state: AppState = {
  view: urlInitial.view ?? 'real-cpi',
  degree: urlInitial.degree ?? 'bachelor',
  marital: urlInitial.marital ?? 'single',
  basePeriod: urlInitial.basePeriod ?? '1382-07',
  simulation: null,
};

let currentData: ComputedMonthlyPoint[] = [];

const headerSymbolEl = document.getElementById('header-symbol')!;
const heroThesisEl = document.getElementById('hero-thesis')!;
const heroDeckEl = document.getElementById('hero-deck')!;
const kpiStripEl = document.getElementById('kpi-strip')!;
const chartLegendEl = document.getElementById('chart-legend')!;
const chartContainerEl = document.getElementById('tv-chart-container')!;
const tableBodyEl = document.getElementById('history-table-body')!;
const simContainerEl = document.getElementById('tab-content-sim')!;
const pineContainerEl = document.getElementById('tab-content-pine')!;
const methodologyModalEl = document.getElementById('methodology-modal')!;

const chartManager = new ChartManager(chartContainerEl, (point) => {
  renderChartLegend(chartLegendEl, point, state);
});

function updateActiveButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
    const active = btn.dataset.view === state.view;
    btn.className = active
      ? 'ed-tab ed-tab-active text-xs sm:text-[13px]'
      : 'ed-tab text-xs sm:text-[13px]';
    btn.setAttribute('aria-selected', String(active));
  });

  document.querySelectorAll<HTMLButtonElement>('[data-deg]').forEach((btn) => {
    btn.className = btn.dataset.deg === state.degree ? 'ed-seg ed-seg-active' : 'ed-seg';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mar]').forEach((btn) => {
    btn.className = btn.dataset.mar === state.marital ? 'ed-seg ed-seg-active' : 'ed-seg';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-base]').forEach((btn) => {
    btn.className =
      btn.dataset.base === state.basePeriod ? 'ed-seg ed-seg-active tnum' : 'ed-seg tnum';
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
  renderHeroThesis(heroThesisEl, heroDeckEl, currentData, state);
  chartManager.render(currentData, state);
  renderKpiCards(kpiStripEl, currentData, state);
  renderAcademicTable(tableBodyEl, currentData, state);
}

// Wire controls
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

document.querySelectorAll<HTMLButtonElement>('[data-base]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.basePeriod = btn.dataset.base as BasePeriod;
    renderAll();
  });
});

// Bottom underline tabs
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab!;
    ['table', 'sim', 'pine'].forEach((t) => {
      const tabBtn = document.getElementById(`tab-btn-${t}`)!;
      const content = document.getElementById(`tab-content-${t}`)!;
      const active = t === target;
      tabBtn.className = active
        ? 'ed-tab ed-tab-active text-xs sm:text-[13px] py-3'
        : 'ed-tab text-xs sm:text-[13px] py-3';
      tabBtn.setAttribute('aria-selected', String(active));
      content.classList.toggle('hidden', !active);
    });
  });
});

// Utility actions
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
    shareBtn.textContent = 'کپی شد';
    setTimeout(() => {
      shareBtn.textContent = 'کپی لینک';
    }, 2000);
  } catch {
    shareBtn.textContent = 'خطا';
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
mountMethodologyModal(methodologyModalEl);
