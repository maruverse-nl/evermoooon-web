import { block, pick } from './rotation';
import type { Day, Draft, DraftLine, DraftSet, LoggedSet, Plan, Session } from './types';

export const parseKg = (text: string) => {
  const kg = Number(text.trim().replace(',', '.'));
  return Number.isFinite(kg) && kg >= 0 ? kg : undefined;
};

export const showKg = (kg: number) => (kg ? `${+kg.toFixed(2)} kg` : 'bodyweight');
export const showSets = (sets: LoggedSet[]) =>
  sets.map(s => (s.kg ? `${+s.kg.toFixed(2)}×${s.reps}` : `${s.reps}`)).join('  ');

export function nextDay(plan: Plan, sessions: Session[]): Day | undefined {
  const last = plan.days.findIndex(d => d.id === sessions[0]?.dayId);
  return plan.days[(last + 1) % plan.days.length];
}

export const lastSets = (sessions: Session[], exercise: string) =>
  sessions.flatMap(s => s.lines).find(l => l.exercise === exercise)?.sets;

export function startDraft(plan: Plan, day: Day, at = Date.now()): Draft {
  const { index } = block(plan, at);
  return {
    dayId: day.id,
    dayName: day.name,
    at,
    lines: day.slots.map(({ low, high, rest, sets, ...slot }) => ({
      low, high, rest,
      exercise: pick({ low, high, rest, sets, ...slot }, index),
      sets: Array.from({ length: sets }, () => ({ kg: '', reps: '', done: false })),
    })),
  };
}

// What an empty field stands for: today's previous set first, then last time.
export function suggest(line: DraftLine, i: number, last?: LoggedSet[]) {
  const before = line.sets.slice(0, i).filter(s => s.done).at(-1);
  const then = last?.[i] ?? last?.at(-1);
  return { kg: before ? parseKg(before.kg) : then?.kg, reps: then?.reps };
}

export function fill(set: DraftSet, hint: { kg?: number; reps?: number }): DraftSet | undefined {
  const kg = set.kg.trim() ? parseKg(set.kg) : (hint.kg ?? 0);
  const reps = set.reps.trim() ? Number(set.reps) : hint.reps;
  if (kg === undefined || !reps || !Number.isInteger(reps) || reps < 1) return;
  return { kg: String(kg), reps: String(reps), done: true };
}

export const readyForMore = (line: DraftLine, last?: LoggedSet[]) =>
  !!last && last.length >= line.sets.length && last.every(s => s.kg > 0 && s.reps >= line.high);

export function finish(draft: Draft): Session {
  const lines = draft.lines.flatMap(l => {
    const sets = l.sets.filter(s => s.done).map(s => ({ kg: Number(s.kg), reps: Number(s.reps) }));
    return sets.length ? [{ exercise: l.exercise, sets }] : [];
  });
  return { id: draft.at.toString(36), dayId: draft.dayId, dayName: draft.dayName, at: draft.at, lines };
}

const heavier = (a: LoggedSet, b: LoggedSet) => (b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a);

export const historyOf = (sessions: Session[], exercise: string) =>
  sessions
    .flatMap(s => s.lines.filter(l => l.exercise === exercise).map(l => ({ at: s.at, sets: l.sets, top: l.sets.reduce(heavier) })))
    .reverse();
