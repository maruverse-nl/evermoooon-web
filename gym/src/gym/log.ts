import type { Day, Draft, Entry, Line, Part, Plan, Session } from './types';
import { inBlock, monday } from './weeks';

export const LOOSE = { id: 'loose', name: 'Workout' }; // saved before 1.6, not tied to the routine
export const OTHER = { id: 'other', name: 'Other workout' }; // on purpose not a day of the routine

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type Lifted = Pick<Line, 'kg' | 'reps' | 'parts' | 'body'>;
const sumReps = (parts: Part[] = []) => parts.reduce((n, p) => n + p.reps, 0);

export const partsOf = ({ kg, reps, parts = [] }: Lifted): Part[] => [...parts, { kg, reps: reps - sumReps(parts) }];
export const total = (line: Lifted) => partsOf(line).reduce((n, p) => n + p.kg * p.reps, 0);
export const showKg = (line: Lifted) => (line.body ? 'body weight' : total(line) ? `${partsOf(line).map(p => p.kg).join(' / ')} kg` : '');

export const showLine = ({ secs, ...line }: Omit<Line, 'exercise'>) =>
  `${showKg(line) && `${showKg(line)}, `}${line.reps} reps${secs ? ` in ${clock(secs)}` : ''}`;

export const showAmount = (kg: number) => `${(Math.round(kg * 100) / 100).toLocaleString('en-GB')} kg`;
export const showTotal = (line: Lifted) => showAmount(total(line));

export const totalOf = (lines: Line[]) => lines.reduce((kg, l) => kg + total(l), 0);

// Newest week first, weeks without a workout are left out.
export function byWeek(sessions: Session[]) {
  const starts = [...new Set(sessions.map(s => monday(s.at)))];
  return starts.map(start => {
    const own = sessions.filter(s => monday(s.at) === start);
    return { start, count: own.length, kg: totalOf(own.flatMap(s => s.lines)) };
  });
}

export const showSum = (line: Lifted) =>
  partsOf(line).map(p => `${p.kg} kg × ${p.reps}`).join(' + ');

// Sessions are always newest first.
export const lastLine = (sessions: Session[], exercise: string) =>
  sessions.flatMap(s => s.lines).find(l => l.exercise === exercise);

// Before 1.6 a workout begun with any exercise wasn't tied to a day. The newest was the one that was next.
export function tieLoose(plan: Plan, sessions: Session[]) {
  const { id, name } = nextDay(plan, sessions);
  return sessions.map((s, i) =>
    s.dayId !== LOOSE.id ? s : i === 0 ? { ...s, dayId: id, dayName: name } : { ...s, dayId: OTHER.id, dayName: OTHER.name },
  );
}

export const before = (sessions: Session[], at: number) => sessions.filter(s => s.at < at);

export function nextDay(plan: Plan, sessions: Session[]) {
  const ids = plan.days.map(d => d.id);
  const last = ids.indexOf(sessions.find(s => ids.includes(s.dayId))?.dayId ?? '');
  return plan.days[(last + 1) % plan.days.length];
}

// Looks at the last round. More than 12 reps means the weight was light, fewer than 8 that it was heavy.
export function stepsFor(kg: number, reps: number) {
  if (reps > 12) return [2.5, 5, 10];
  if (reps < 8) return [-2.5, -5, -10].filter(step => kg + step > 0);
  return [];
}

// What you filled in last as your own weight.
export const bodyKg = (lines: Pick<Line, 'kg' | 'body'>[]) => lines.find(l => l.body && l.kg)?.kg;

const newEntry = (exercise: string, sessions: Session[], rounds?: number): Entry => {
  const last = lastLine(sessions, exercise);
  const kg = last?.body && last.kg ? bodyKg(sessions.flatMap(s => s.lines)) : (last?.next ?? last?.kg);
  return { exercise, kg: kg ? String(kg) : '', reps: '', ...(rounds && { rounds }), ...(last?.body && { body: true }) };
};

export function startDraft(day: Day, sessions: Session[], at = Date.now()): Draft {
  return { dayId: day.id, dayName: day.name, at, entries: day.slots.map(s => newEntry(s.options[0], sessions, s.rounds)) };
}

// Session ids and the order of the log come from the time, so two workouts on one day can't share it.
export function pastDraft(date: Date, day: Day | undefined, sessions: Session[], now = Date.now()): Draft {
  let at = Math.min(new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12).getTime(), now);
  while (sessions.some(s => s.at === at)) at++;
  const base = day ?? { ...OTHER, short: '', slots: [] };
  return { ...startDraft(base, before(sessions, at), at), past: true };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Without a running workout this starts one, which counts for the given day.
export function withExercise(draft: Draft | undefined, exercise: string, sessions: Session[], day: Pick<Day, 'id' | 'name'>, at = Date.now()): Draft {
  const base = draft ?? { dayId: day.id, dayName: day.name, at, entries: [], free: true };
  if (base.entries.some(e => same(e.exercise, exercise))) return base;
  return { ...base, entries: [...base.entries, newEntry(exercise, before(sessions, base.at))] };
}

export function knownExercises(plan: Plan, sessions: Session[]) {
  const done = sessions.flatMap(s => s.lines.map(l => l.exercise));
  return [...new Set([...done, ...plan.days.flatMap(d => d.slots.flatMap(s => s.options))])];
}

export const findExercise = (names: string[], typed: string) => names.find(n => same(n, typed)) ?? typed.trim();

export const readKg = (kg: string) => {
  const weight = Number(kg.trim().replace(',', '.'));
  return Number.isFinite(weight) && weight >= 0 ? weight : undefined;
};
const round2 = (kg: number) => Math.round(kg * 100) / 100;

// The fixed steps only count while they fit the last round, your own always does.
function stepFrom(kg: number, { step, own, round }: Entry) {
  if (!step || kg + step <= 0) return;
  return own || stepsFor(kg, Number(round) || 0).includes(step) ? step : undefined;
}

// The weight of the next round: what was typed, or else the chosen step.
export function nextKg(entry: Entry) {
  const now = readKg(entry.kg) ?? 0;
  if (entry.want?.trim()) return readKg(entry.want) ?? now;
  return round2(now + (stepFrom(now, entry) ?? 0));
}

export function newRound(entry: Entry): Entry {
  const [now, next] = [readKg(entry.kg) ?? 0, nextKg(entry)];
  const base = { ...entry, step: undefined, own: undefined, want: undefined, nth: (entry.nth ?? 0) + 1 };
  if (now === next) return base;
  const done = (Number(entry.reps) || 0) - sumReps(entry.parts);
  const parts = done > 0 ? [...(entry.parts ?? []), { kg: now, reps: done }] : entry.parts;
  return { ...base, kg: next ? String(next) : '', parts };
}

export function readEntry(entry: Entry): Line | undefined {
  const { exercise, kg, reps, secs, round, parts, body } = entry;
  const weight = readKg(kg);
  const total = Number(reps.trim());
  if (weight === undefined || !Number.isInteger(total) || total < 1 || total <= sumReps(parts)) return;
  const last = Number(round?.trim());
  const known = Number.isInteger(last) && last >= 1 && last <= total;
  const step = !body && (known || entry.own) ? stepFrom(weight, entry) : undefined;
  const next = step && round2(weight + step);
  return { exercise, kg: weight, reps: total, ...(secs && { secs }), ...(known && { round: last }), ...(next && { next }), ...(parts?.length && { parts }), ...(body && { body }) };
}

export const readEntries = (entries: Entry[]) => entries.map(readEntry).filter(l => l !== undefined);

export const historyOf = (sessions: Session[], exercise: string) =>
  sessions.flatMap(s => s.lines.filter(l => l.exercise === exercise).map(l => ({ ...l, at: s.at, id: s.id }))).reverse();

export function gained(sessions: Session[], start: string, exercise: string) {
  const past = historyOf(inBlock(sessions, start), exercise);
  if (!past.length) return 'not done';
  const [first, last] = [past[0], past[past.length - 1]];
  if (!last.kg || last.body) return showLine(last);
  return first.kg === last.kg ? `${last.kg} kg` : `${first.kg} to ${last.kg} kg`;
}

export function swap(plan: Plan, kept: string[], now = Date.now()): Plan {
  const days = plan.days.map(d => ({
    ...d,
    slots: d.slots.map(s => (kept.includes(s.id) ? s : { ...s, options: [...s.options.slice(1), s.options[0]] })),
  }));
  return { ...plan, days, start: monday(now) };
}
