import { useSyncExternalStore } from 'react';
import { Alert } from 'react-native';
import { LOOSE, newRound, nextDay, pastDraft, readEntries, startDraft, tieLoose, withExercise } from '../gym/log';
import { emptyPlan } from '../gym/routine';
import { fill } from '../gym/suggested';
import type { Day, Draft, Entry, Plan, Session, Slot } from '../gym/types';
import { monday } from '../gym/weeks';
import { drop, keys, load, save } from './disk';

export type Look = 'light' | 'dark'; // none means the same as the phone
type Gym = { plan: Plan; sessions: Session[]; draft?: Draft; look?: Look }; // sessions newest first

let gym: Gym = { plan: emptyPlan, sessions: [] };
const watchers = new Set<() => void>();

const set = (change: Partial<Gym>) => {
  gym = { ...gym, ...change };
  watchers.forEach(w => w());
};

export const useGym = () =>
  useSyncExternalStore(
    w => (watchers.add(w), () => watchers.delete(w)),
    () => gym,
    () => gym,
  );

// One write at a time, otherwise a slow older draft can land on top of a newer one.
let queue: Promise<unknown> = Promise.resolve();
const store = (write: () => Promise<void>) => {
  queue = queue.then(write).catch(e => Alert.alert('Not saved', `The phone refused to store this. ${e?.message ?? e}`));
};

export async function open() {
  const ids = keys().filter(k => k.startsWith('session-'));
  const [plan, sessions, draft, look] = await Promise.all([
    load<Plan>('plan'),
    Promise.all(ids.map(k => load<Session>(k))),
    // a draft cut off halfway through a write must not lock the whole app
    load<Draft>('draft').catch(() => undefined),
    load<Look>('look').catch(() => undefined),
  ]);
  const days = fill(plan ?? emptyPlan);
  const stored = sessions.filter(s => s !== undefined).sort((a, b) => b.at - a.at);
  const saved = tieLoose(days, stored);
  set({ plan: days, sessions: saved, draft, look });
  if (!plan?.filled) setPlan(days);
  saved.filter(s => !stored.includes(s)).forEach(correct);
  if (draft?.dayId === LOOSE.id) {
    const { id, name } = nextDay(days, saved);
    setDraft({ ...draft, dayId: id, dayName: name, free: true });
  }
}

export function setLook(look?: Look) {
  set({ look });
  store(() => (look ? save('look', look) : drop('look')));
}

export function setPlan(plan: Plan) {
  set({ plan });
  store(() => save('plan', plan));
}

export const changeSlots = (dayId: string, change: (slots: Slot[]) => Slot[]) =>
  setPlan({ ...gym.plan, days: gym.plan.days.map(d => (d.id === dayId ? { ...d, slots: change(d.slots) } : d)) });

export const addSlot = (dayId: string, options: string[]) =>
  changeSlots(dayId, slots => [...slots, { id: Date.now().toString(36), options }]);

export const clearRoutine = () => setPlan({ ...gym.plan, days: gym.plan.days.map(d => ({ ...d, slots: [] })), start: undefined });

export const restoreMine = () => gym.plan.mine && setPlan({ ...gym.plan, days: gym.plan.mine, mine: undefined });

export function setDraft(draft: Draft) {
  set({ draft });
  store(() => save('draft', draft));
}

export const setEntry = (i: number, change: Partial<Entry>) =>
  gym.draft && setDraft({ ...gym.draft, entries: gym.draft.entries.map((e, j) => (j === i ? { ...e, ...change } : e)) });

// Counts from the stored number: two quick taps can land before the screen has drawn the first.
// A round is what you do between two pauses. Leave it out to correct only the total.
export const addReps = (i: number, n: number, round?: 'new' | 'same') => {
  const old = gym.draft?.entries[i];
  if (!old) return;
  const entry = round === 'new' ? newRound(old) : old;
  // a correction stays within the current weight, the reps before that are settled
  const least = entry.parts?.reduce((sum, p) => sum + p.reps, 0) ?? 0;
  const reps = Math.max(least ? least + 1 : 0, (Number(entry.reps) || 0) + n);
  const before = round === 'new' ? 0 : Number(entry.round) || 0;
  setEntry(i, { ...entry, reps: reps ? String(reps) : '', ...(round && { round: String(Math.max(least ? 1 : 0, before + n)) }) });
};

export const begin = (day: Day) => setDraft(startDraft(day, gym.sessions));

export const beginPast = (date: Date, day?: Day) => setDraft(pastDraft(date, day, gym.sessions));

export function addExercise(exercise: string, dayId?: string) {
  const { plan, sessions } = gym;
  const day = plan.days.find(d => d.id === dayId) ?? nextDay(plan, sessions);
  const draft = withExercise(gym.draft, exercise, sessions, day);
  setDraft(draft);
  return draft.entries.findIndex(e => e.exercise.toLowerCase() === exercise.toLowerCase());
}

export const removeEntry = (i: number) =>
  gym.draft && setDraft({ ...gym.draft, entries: gym.draft.entries.filter((_, j) => j !== i) });

export function dropDraft() {
  set({ draft: undefined });
  store(() => drop('draft'));
}

// The first workout of a routine day starts the four weeks, an older one typed in later doesn't.
function startWeeks({ dayId, at }: Session) {
  if (gym.plan.start || monday(at) !== monday(Date.now())) return;
  if (gym.plan.days.some(d => d.id === dayId)) setPlan({ ...gym.plan, start: monday(at) });
}

export function finishDraft() {
  if (!gym.draft) return;
  const { entries, dayId, dayName, at } = gym.draft;
  const session: Session = { id: at.toString(36), dayId, dayName, at, lines: readEntries(entries) };
  startWeeks(session);
  set({ sessions: [session, ...gym.sessions].sort((a, b) => b.at - a.at) });
  store(() => save(`session-${session.id}`, session));
  dropDraft();
}

export function correct(next: Session) {
  startWeeks(next);
  set({ sessions: gym.sessions.map(s => (s.id === next.id ? next : s)) });
  store(() => save(`session-${next.id}`, next));
}

export function deleteSession(id: string) {
  set({ sessions: gym.sessions.filter(s => s.id !== id) });
  store(() => drop(`session-${id}`));
}
