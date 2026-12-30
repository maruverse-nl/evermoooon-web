import type { Day, Plan } from './types';

type Pick = [rounds: number, ...options: string[]]; // the second exercise is for after the swap

// Done once a week each, this is 10 rounds for chest, back, quads and hamstrings, spread over two days.
const week: { id: string; name: string; short: string; picks: Pick[] }[] = [
  {
    id: 'lower', name: 'Lower body', short: 'Lower',
    picks: [
      [3, 'Back squat', 'Front squat'],
      [3, 'Romanian deadlift', 'Dumbbell Romanian deadlift'],
      [3, 'Leg press', 'Bulgarian split squat'],
      [3, 'Seated leg curl', 'Lying leg curl'],
      [4, 'Standing calf raise', 'Seated calf raise'],
    ],
  },
  {
    id: 'upper', name: 'Upper body', short: 'Upper',
    picks: [
      [3, 'Bench press', 'Dumbbell bench press'],
      [3, 'Lat pulldown', 'Pull-up'],
      [3, 'Incline dumbbell press', 'Incline bench press'],
      [3, 'Seated cable row', 'Chest-supported row'],
      [3, 'Overhead press', 'Dumbbell shoulder press'],
      [3, 'Barbell curl', 'Hammer curl'],
      [3, 'Triceps pushdown', 'Overhead triceps extension'],
    ],
  },
  {
    id: 'core', name: 'Core', short: 'Core',
    picks: [
      [3, 'Cable crunch', 'Decline sit-up'],
      [3, 'Hanging knee raise', 'Hanging leg raise'],
      [3, 'Pallof press', 'Cable woodchop'],
      [3, 'Back extension'],
    ],
  },
  {
    id: 'full', name: 'Full body', short: 'Full',
    picks: [
      [4, 'Hack squat', 'Leg extension'],
      [4, 'Machine chest press', 'Cable fly'],
      [4, 'One-arm dumbbell row', 'Barbell row'],
      [4, 'Lying leg curl', 'Seated leg curl'],
      [3, 'Lateral raise', 'Cable lateral raise'],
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
