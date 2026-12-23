export type Degree = 'bachelor' | 'master' | 'phd';
export type MaritalStatus = 'single' | 'married';
export type Mode1405 = 'exec' | 'cap';
export type BasePeriod = '1382-07' | '1390-07' | '1398-07';
export type ChartView = 'real-cpi' | 'nominal-vs-indexed' | 'usd-candle';
export type DataStatus = 'official' | 'provisional' | 'estimated';

export interface SourceEntry {
  id: string;
  title: string;
  titleEn: string;
  organization: string;
  url: string;
  type: string;
}

export interface LoanScheduleEntry {
  acad: string;
  mode?: Mode1405;
  label: string;
  bachelor: number;
  master: number;
  phd: number;
  married?: {
    bachelor: number;
    master: number;
    phd: number;
  };
  marriedMult: number;
  status: DataStatus;
  sourceId: string;
  note?: string;
}

export interface MonthlyCpiRow {
  time: string;
  jalali: string;
  jLabel: string;
  acad: string;
  cpi: number;
  cpi1395: number;
  status: DataStatus;
  sourceId: string;
}

export interface MonthlyUsdRow {
  time: string;
  jalali: string;
  jLabel: string;
  acad: string;
  o: number;
  h: number;
  l: number;
  c: number;
  status: DataStatus;
  sourceId: string;
}

export interface SimulatedScenario {
  loanToman: number;
  monthlyInflationPct: number;
  usdToman: number;
}

export interface AppState {
  view: ChartView;
  degree: Degree;
  marital: MaritalStatus;
  mode1405: Mode1405;
  basePeriod: BasePeriod;
  simulation: SimulatedScenario | null;
}

export interface ComputedMonthlyPoint {
  time: string;
  jalali: string;
  jLabel: string;
  acad: string;
  loanToman: number;
  cpi: number;
  cpi1395: number;
  yoyInflationPct: number | null;
  realValueToman: number;
  indexedLoanToman: number;
  purchasingPowerGapPct: number;
  realValueMa12: number | null;
  usdOpen: number;
  usdHigh: number;
  usdLow: number;
  usdClose: number;
  pairOpen: number;
  pairHigh: number;
  pairLow: number;
  pairClose: number;
  pairMa12: number | null;
  cpiStatus: DataStatus;
  usdStatus: DataStatus;
  loanStatus: DataStatus;
  isSimulated?: boolean;
}
