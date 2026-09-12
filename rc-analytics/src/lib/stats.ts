import type { Report, TagEvent } from '../db/db';
import { MOMENTS, subprincipleById } from '../data/taxonomy';
import { ZONES } from '../data/zones';

export const fmtTime = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

/** Minuto de partido considerando el desfase del video. */
export const matchMinute = (t: number, offset: number) => Math.max(0, Math.floor((t - offset) / 60)) + 1;

export interface Counted {
  key: string;
  label: string;
  count: number;
  positive: number;
  negative: number;
  color?: string;
}

export function countBySubprinciple(events: TagEvent[]): Counted[] {
  const map = new Map<string, Counted>();
  for (const e of events) {
    const sp = subprincipleById(e.subprincipleId);
    const key = e.subprincipleId;
    const entry = map.get(key) ?? {
      key,
      label: sp?.name ?? key,
      count: 0,
      positive: 0,
      negative: 0,
      color: sp?.color,
    };
    entry.count += 1;
    if (e.outcome === 'positivo') entry.positive += 1;
    if (e.outcome === 'negativo') entry.negative += 1;
    map.set(key, entry);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function countByMoment(events: TagEvent[]): Counted[] {
  return MOMENTS.map((m) => {
    const list = events.filter((e) => e.momentId === m.id);
    return {
      key: m.id,
      label: m.name,
      count: list.length,
      positive: list.filter((e) => e.outcome === 'positivo').length,
      negative: list.filter((e) => e.outcome === 'negativo').length,
      color: m.color,
    };
  }).filter((c) => c.count > 0);
}

export function zoneHeat(events: TagEvent[]): Record<string, number> {
  const heat: Record<string, number> = {};
  for (const z of ZONES) heat[z.id] = 0;
  for (const e of events) {
    if (e.zoneFrom && heat[e.zoneFrom] !== undefined) heat[e.zoneFrom] += 1;
    if (e.zoneTo && e.zoneTo !== e.zoneFrom && heat[e.zoneTo] !== undefined) heat[e.zoneTo] += 0.5;
  }
  return heat;
}

/** Patrones recurrentes: subprincipios con al menos `min` repeticiones. */
export function recurringPatterns(events: TagEvent[], min = 3): Counted[] {
  return countBySubprinciple(events).filter((c) => c.count >= min);
}

export function outcomeBalance(events: TagEvent[]) {
  const positivo = events.filter((e) => e.outcome === 'positivo').length;
  const negativo = events.filter((e) => e.outcome === 'negativo').length;
  const neutro = events.length - positivo - negativo;
  return { positivo, neutro, negativo, total: events.length };
}

export function avgRating(events: TagEvent[]) {
  if (!events.length) return 0;
  return events.reduce((acc, e) => acc + (e.rating || 0), 0) / events.length;
}

/** Tasa de acierto predictivo acumulada sobre los informes con predicciones verificadas. */
export function predictionAccuracy(reports: Report[]) {
  const items = reports.flatMap((r) => r.predictions).filter((p) => p.confirmed !== null);
  if (!items.length) return { rate: null as number | null, checked: 0, confirmed: 0 };
  const confirmed = items.filter((p) => p.confirmed).length;
  return { rate: confirmed / items.length, checked: items.length, confirmed };
}

/** Reducción de tiempo de producción entre los primeros informes y los últimos. */
export function efficiencyTrend(reports: Report[]) {
  const withTime = reports
    .filter((r) => typeof r.minutesSpent === 'number' && r.minutesSpent! > 0)
    .sort((a, b) => a.createdAt - b.createdAt);
  if (withTime.length < 4) return null;
  const half = Math.floor(withTime.length / 2);
  const mean = (xs: Report[]) => xs.reduce((a, r) => a + (r.minutesSpent ?? 0), 0) / xs.length;
  const first = mean(withTime.slice(0, half));
  const last = mean(withTime.slice(half));
  return { first, last, deltaPct: first ? ((first - last) / first) * 100 : 0 };
}
