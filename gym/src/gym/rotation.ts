import type { Plan, Slot } from './types';

const pad = (n: number) => String(n).padStart(2, '0');
export const localDate = (at: number) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Whole calendar days, so the switch to summer time can't shift a block.
const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 864e5;

export function block(plan: Plan, now = Date.now()) {
  if (!plan.weeks) return { index: 0 };
  if (!plan.start) return { index: 0, week: 1 };
  const length = plan.weeks * 7;
  const passed = Math.max(0, dayNumber(localDate(now)) - dayNumber(plan.start));
  const index = Math.floor(passed / length);
  const [y, m, d] = plan.start.split('-').map(Number);
  return {
    index,
    week: Math.floor((passed % length) / 7) + 1,
    next: new Date(y, m - 1, d + (index + 1) * length),
  };
}

export const pick = (slot: Slot, index: number) => slot.options[index % slot.options.length];
