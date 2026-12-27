import type { Plan, Slot } from './types';

const slot = (id: string, sets: number, low: number, high: number, rest: number, ...options: string[]): Slot => ({
  id, sets, low, high, rest, options,
});

export const startingPlan: Plan = {
  weeks: 4,
  days: [
    {
      id: 'lower',
      name: 'Lower body',
      slots: [
        slot('squat', 4, 6, 10, 150, 'Barbell back squat', 'Leg press', 'Hack squat'),
        slot('hinge', 3, 8, 12, 120, 'Barbell Romanian deadlift', 'Dumbbell Romanian deadlift', 'Back extension'),
        slot('single-leg', 3, 8, 12, 90, 'Bulgarian split squat', 'Walking lunge', 'Dumbbell step-up'),
        slot('leg-curl', 3, 10, 15, 75, 'Seated leg curl', 'Lying leg curl'),
        slot('calves', 3, 10, 15, 60, 'Standing calf raise', 'Seated calf raise'),
        slot('abs', 3, 10, 15, 60, 'Cable crunch', 'Hanging knee raise', 'Ab wheel'),
      ],
    },
    {
      id: 'upper',
      name: 'Upper body',
      slots: [
        slot('press', 4, 6, 10, 150, 'Barbell bench press', 'Dumbbell bench press', 'Machine chest press'),
        slot('pulldown', 4, 8, 12, 120, 'Lat pulldown', 'Neutral-grip pulldown', 'Single-arm pulldown'),
        slot('shoulders', 3, 8, 12, 120, 'Dumbbell shoulder press', 'Machine shoulder press', 'Barbell overhead press'),
        slot('row', 3, 8, 12, 90, 'Seated cable row', 'Chest-supported row', 'One-arm dumbbell row'),
        slot('side-delts', 3, 12, 15, 60, 'Dumbbell lateral raise', 'Cable lateral raise', 'Machine lateral raise'),
        slot('biceps', 2, 10, 15, 60, 'Incline dumbbell curl', 'Cable curl', 'Preacher curl'),
        slot('triceps', 2, 10, 15, 60, 'Rope pushdown', 'Overhead cable extension'),
      ],
    },
    {
      id: 'full',
      name: 'Full body',
      slots: [
        slot('glutes', 4, 8, 12, 120, 'Barbell hip thrust', 'Machine hip thrust', 'Cable pull-through'),
        slot('incline', 3, 8, 12, 120, 'Incline dumbbell press', 'Barbell incline press', 'Incline machine press'),
        slot('quads', 3, 10, 15, 90, 'Leg extension', 'Goblet squat'),
        slot('back', 3, 8, 12, 90, 'Machine row', 'T-bar row', 'Straight-arm pulldown'),
        slot('rear-delts', 3, 12, 15, 60, 'Reverse pec deck', 'Face pull'),
        slot('core', 3, 10, 15, 60, 'Pallof press', 'Cable woodchop'),
      ],
    },
  ],
};
