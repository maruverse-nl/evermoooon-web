import { useSyncExternalStore } from 'react';
import { Alert } from 'react-native';
import { finish, startDraft } from '../gym/log';
import { localDate } from '../gym/rotation';
import { startingPlan } from '../gym/routine';
import type { Day, Draft, Plan, Session } from '../gym/types';
import { drop, keys, load, save } from './disk';

type Gym = { plan: Plan; sessions: Session[]; draft?: Draft }; // sessions newest first

let gym: Gym = { plan: startingPlan, sessions: [] };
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
  const [plan, sessions, draft] = await Promise.all([
    load<Plan>('plan'),
    Promise.all(ids.map(k => load<Session>(k))),
    // a draft cut off halfway through a write must not lock the whole app
    load<Draft>('draft').catch(() => undefined),
  ]);
  set({
    plan: plan ?? startingPlan,
    sessions: sessions.filter(s => s !== undefined).sort((a, b) => b.at - a.at),
    draft,
  });
}

export function setPlan(plan: Plan) {
  set({ plan });
  store(() => save('plan', plan));
}

export function changeDay(id: string, change: (day: Day) => Day) {
  setPlan({ ...gym.plan, days: gym.plan.days.map(d => (d.id === id ? change(d) : d)) });
}

export function setDraft(draft: Draft) {
  set({ draft });
  store(() => save('draft', draft));
}

export const begin = (day: Day) => setDraft(startDraft(gym.plan, day));

export function dropDraft() {
  set({ draft: undefined });
  store(() => drop('draft'));
}

export function finishDraft() {
  if (!gym.draft) return;
  const session = finish(gym.draft);
  if (session.lines.length) {
    if (!gym.plan.start) setPlan({ ...gym.plan, start: localDate(session.at) });
    set({ sessions: [session, ...gym.sessions] });
    store(() => save(`session-${session.id}`, session));
  }
  dropDraft();
}

export function deleteSession(id: string) {
  set({ sessions: gym.sessions.filter(s => s.id !== id) });
  store(() => drop(`session-${id}`));
}
