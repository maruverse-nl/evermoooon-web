import type { Day, Plan } from './types';

type Pick = [rounds: number, ...options: string[]]; // the first exercise is for now, the others come after a swap

// Machines go by their Technogym names, Pure is the Pure Strength line. Full body is all free weights.
// Done once a week each, this is 10 rounds for chest, back, quads and hamstrings, spread over two days.
const week: { id: string; name: string; short: string; picks: Pick[] }[] = [
  {
    id: 'lower', name: 'Lower body', short: 'Lower',
    picks: [
      [3, 'Hack squat (Pure)', 'Leg press (Pure)'],
      [3, 'Leg curl', 'Leg curl (Pure)'],
      [3, 'Leg extension', 'Leg extension (Pure)'],
      [3, 'Standing leg curl (Pure)'],
      [3, 'Hip thrust (Pure)'],
      [4, 'Calf (Pure)', 'Seated calf (Pure)'],
    ],
  },
  {
    id: 'upper', name: 'Upper body', short: 'Upper',
    picks: [
      [3, 'Incline chest press (Pure)'],
      [3, 'Pulldown (Pure)', 'Lat machine'],
      [3, 'Wide chest press (Pure)', 'Chest press (Pure)'],
      [3, 'Low row (Pure)', 'Row (Pure)'],
      [3, 'Shoulder press (Pure)', 'Shoulder press'],
      [3, 'Biceps (Pure)', 'Arm curl'],
      [3, 'Seated dip (Pure)', 'Arm extension'],
    ],
  },
  {
    id: 'core', name: 'Core', short: 'Core',
    picks: [
      [3, 'Abdominal crunch'],
      [3, 'Lower back'],
      [3, 'Rotary torso'],
      [3, 'Hanging knee raise', 'Hanging leg raise'],
    ],
  },
  {
    id: 'full', name: 'Full body', short: 'Full',
    picks: [
      [4, 'Barbell back squat', 'Front squat'],
      [4, 'Barbell bench press', 'Incline bench press', 'Decline bench press'],
      [4, 'Romanian deadlift', 'Dumbbell Romanian deadlift'],
      [4, 'Barbell row', 'Pull-up'],
      [3, 'Dumbbell lateral raise'],
    ],
  },
];

export const suggested: Day[] = week.map(({ picks, ...day }) => ({
  ...day,
  slots: picks.map(([rounds, ...options], i) => ({ id: `${day.id}-${i}`, options, rounds })),
}));

// Days that aren't chosen stay as they are. Core only joins the plan when chosen.
export function withSuggested(plan: Plan, chosen: string[]): Plan {
  const days = suggested.flatMap(day => {
    const now = plan.days.find(d => d.id === day.id);
    return chosen.includes(day.id) ? [day] : now ? [now] : [];
  });
  return { ...plan, days };
}

// Happens once. What you had is kept, so you can put it back.
export function fill(plan: Plan): Plan {
  if (plan.filled) return plan;
  const own = plan.days.some(d => d.slots.some(s => !s.rounds));
  return { ...withSuggested(plan, suggested.map(d => d.id)), filled: true, ...(own && { mine: plan.days }) };
}
