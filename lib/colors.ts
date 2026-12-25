import { ASSET_CATALOG } from './catalog';
import type { Theme } from './types';

/**
 * Eight colours, in an order chosen so that neighbours stay apart for colour-blind readers.
 * The same values are the --s1 to --s8 variables of globals.css; Chart.js cannot read those.
 */
export const SERIES: Record<Theme, string[]> = {
  light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
  dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'],
};
/** Eight colours cannot all stay far apart: the second green and the red, close to the orange, are dashed. */
export const DASHED = new Set([6, 8]);
export const MAX_ASSETS = SERIES.light.length;

/** The greys of globals.css, for the charts. */
export const INK: Record<Theme, { grid: string; axis: string; text: string; muted: string; surface: string }> = {
  light: { grid: '#efefef', axis: '#cecece', text: '#141414', muted: '#717171', surface: '#fcfcfc' },
  dark: { grid: '#292929', axis: '#434343', text: '#f0f0f0', muted: '#9a9a9a', surface: '#181818' },
};
export const ROLLING_COLOR: Record<Theme, string> = { light: '#7c4ff0', dark: '#a78bfa' };

/** An asset keeps its colour as long as it is displayed; two assets never share one. */
export function assignSlots(symbols: string[], previous: Record<string, number> = {}): Record<string, number> {
  const slots: Record<string, number> = {};
  const taken = new Set<number>();
  const give = (sym: string, slot: number) => { slots[sym] = slot; taken.add(slot); };
  for (const sym of symbols) if (previous[sym]) give(sym, previous[sym]);
  for (const sym of symbols) {
    if (slots[sym]) continue;
    const wanted = ASSET_CATALOG[sym]?.slot;
    let slot = wanted && !taken.has(wanted) ? wanted : 1;
    while (taken.has(slot)) slot++;
    give(sym, slot);
  }
  return slots;
}

/** Background of a correlation: blue together, red opposite, grey when there is no link. */
export function corrBackground(corr: number): string {
  const share = Math.round(Math.abs(corr) * 62);
  return `color-mix(in srgb, var(--${corr >= 0 ? 'together' : 'opposite'}) ${share}%, var(--inset))`;
}
