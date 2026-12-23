import type { AppState, BasePeriod, ChartView, Degree, MaritalStatus } from '../types';

const VALID_VIEWS: ChartView[] = ['real-cpi', 'nominal-vs-indexed', 'usd-candle'];
const VALID_DEGREES: Degree[] = ['bachelor', 'master', 'phd'];
const VALID_MARITAL: MaritalStatus[] = ['single', 'married'];
const VALID_BASES: BasePeriod[] = ['1382-07', '1390-07', '1398-07'];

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

  const base = params.get('base') as BasePeriod | null;
  if (base && VALID_BASES.includes(base)) partial.basePeriod = base;

  return partial;
}

export function writeStateToUrl(state: AppState): string {
  const url = new URL(window.location.href);
  url.searchParams.set('view', state.view);
  url.searchParams.set('deg', state.degree);
  url.searchParams.set('mar', state.marital);
  url.searchParams.set('base', state.basePeriod);
  url.searchParams.delete('mode');
  window.history.replaceState({}, '', url.toString());
  return url.toString();
}
