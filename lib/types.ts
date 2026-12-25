export type Lang = 'en' | 'fr';
export type Theme = 'light' | 'dark';

export interface AssetInfo {
  short: string;
  cat: 'indices' | 'stocks' | 'crypto' | 'commodities' | 'bonds' | 'fx' | 'etfs';
  /** Preferred colour slot (1 to 8, see lib/colors.ts). */
  slot: number;
  name: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export interface AssetData {
  dates: string[];
  prices: number[];
  /** When the server read them, in milliseconds. */
  readAt?: number;
}

export type DataStore = Record<string, AssetData>;

export interface RollingPoint {
  date: string;
  /** `null` where the correlation is undefined: the line has a gap. */
  value: number | null;
}

export interface TimeWindow {
  id: '30D' | '90D' | '1Y' | '3Y';
  /** Calendar days, not trading sessions. */
  days: number;
}

export interface PanelState {
  sym1: string;
  sym2: string;
}
