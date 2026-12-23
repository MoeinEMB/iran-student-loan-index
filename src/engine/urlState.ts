import type { AppState, ChartView, Degree, MaritalStatus, Mode1405 } from '../types';

const VALID_VIEWS: ChartView[] = ['real-cpi', 'nominal-vs-indexed', 'usd-candle'];
const VALID_DEGREES: Degree[] = ['bachelor', 'master', 'phd'];
const VALID_MARITAL: MaritalStatus[] = ['single', 'married'];
const VALID_MODES: Mode1405[] = ['exec', 'cap'];

export function readStateFromUrl(): Partial<AppState> {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const partial: Partial<AppState> = {};

  const view = params.get('view') as ChartView | null;
  if (view && VALID_VIEWS.includes(view)) partial.view = view;

  const deg = params.get('deg') as Degree | null;
  if (deg && VALID_DEGREES.includes(deg)) partial.degree = deg;

  const mar = params.get('mar') as MaritalStatus | null;
  if (mar && VALID_MARITAL.includes(mar)) partial.marital = mar;

  const mode = params.get('mode') as Mode1405 | null;
  if (mode && VALID_MODES.includes(mode)) partial.mode1405 = mode;

  return partial;
}

export function writeStateToUrl(state: AppState): string {
  const url = new URL(window.location.href);
  url.searchParams.set('view', state.view);
  url.searchParams.set('deg', state.degree);
  url.searchParams.set('mar', state.marital);
  url.searchParams.set('mode', state.mode1405);
  window.history.replaceState({}, '', url.toString());
  return url.toString();
}
