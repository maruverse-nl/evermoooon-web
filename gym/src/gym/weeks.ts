import type { Plan, Session } from './types';

export const WEEKS = 4;

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function monday(at: number) {
  const d = new Date(at);
  return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
}

export function dateFrom(start: string, days: number) {
  const [y, m, d] = start.split('-').map(Number);
  return new Date(y, m - 1, d + days);
}

// Counted in calendar days, so the switch to summer time can't move a workout to another week.
const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 864e5;
export const weekOf = (at: number, start: string) => Math.floor((dayNumber(iso(new Date(at))) - dayNumber(start)) / 7);

export function block(plan: Plan, now = Date.now()) {
  const start = plan.start ?? monday(now);
  const week = Math.max(0, weekOf(now, start));
  return { start, week, over: week >= WEEKS, ends: dateFrom(start, WEEKS * 7) };
}

export const inBlock = (sessions: Session[], start: string) => sessions.filter(s => weekOf(s.at, start) >= 0);
