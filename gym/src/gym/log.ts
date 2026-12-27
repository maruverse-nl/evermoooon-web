import type { Day, Draft, Entry, Line, Plan, Session } from './types';
import { inBlock, monday } from './weeks';

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const showLine = ({ kg, reps, secs }: Omit<Line, 'exercise'>) =>
  `${kg ? `${kg} kg, ` : ''}${reps} reps${secs ? ` in ${clock(secs)}` : ''}`;

export const showTotal = ({ kg, reps }: Pick<Line, 'kg' | 'reps'>) =>
  `${(Math.round(kg * reps * 100) / 100).toLocaleString('en-GB')} kg`;

// Sessions are always newest first.
export const lastLine = (sessions: Session[], exercise: string) =>
  sessions.flatMap(s => s.lines).find(l => l.exercise === exercise);

export function nextDay(plan: Plan, sessions: Session[]) {
  const last = plan.days.findIndex(d => d.id === sessions[0]?.dayId);
  return plan.days[(last + 1) % plan.days.length];
}

export function startDraft(day: Day, sessions: Session[], at = Date.now()): Draft {
  const entries = day.slots.map(({ options: [exercise] }) => {
    const kg = lastLine(sessions, exercise)?.kg;
    return { exercise, kg: kg ? String(kg) : '', reps: '' };
  });
  return { dayId: day.id, dayName: day.name, at, entries };
}

export function readEntry({ exercise, kg, reps, secs }: Entry): Line | undefined {
  const weight = Number(kg.trim().replace(',', '.'));
  const total = Number(reps.trim());
  if (!Number.isFinite(weight) || weight < 0 || !Number.isInteger(total) || total < 1) return;
  return { exercise, kg: weight, reps: total, ...(secs && { secs }) };
}

export const readEntries = (entries: Entry[]) => entries.map(readEntry).filter(l => l !== undefined);

export const historyOf = (sessions: Session[], exercise: string) =>
  sessions.flatMap(s => s.lines.filter(l => l.exercise === exercise).map(l => ({ ...l, at: s.at, id: s.id }))).reverse();

export function gained(sessions: Session[], start: string, exercise: string) {
  const past = historyOf(inBlock(sessions, start), exercise);
  if (!past.length) return 'not done';
  const [first, last] = [past[0], past[past.length - 1]];
  if (!last.kg) return showLine(last);
  return first.kg === last.kg ? `${last.kg} kg` : `${first.kg} to ${last.kg} kg`;
}

export function swap(plan: Plan, kept: string[], now = Date.now()): Plan {
  const days = plan.days.map(d => ({
    ...d,
    slots: d.slots.map(s => (kept.includes(s.id) ? s : { ...s, options: [...s.options.slice(1), s.options[0]] })),
  }));
  return { ...plan, days, start: monday(now) };
}
