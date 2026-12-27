import type { Plan, Slot } from './types';

const slot = (id: string, ...options: string[]): Slot => ({ id, options });

export const startingPlan: Plan = {
  days: [
    {
      id: 'lower',
      name: 'Lower body',
      short: 'Lower',
      slots: [
        slot('squat', 'Barbell back squat', 'Leg press', 'Hack squat'),
        slot('hinge', 'Barbell Romanian deadlift', 'Dumbbell Romanian deadlift', 'Back extension'),
        slot('single-leg', 'Bulgarian split squat', 'Walking lunge', 'Dumbbell step-up'),
        slot('leg-curl', 'Seated leg curl', 'Lying leg curl'),
        slot('calves', 'Standing calf raise', 'Seated calf raise'),
        slot('abs', 'Cable crunch', 'Hanging knee raise', 'Ab wheel'),
      ],
    },
    {
      id: 'upper',
      name: 'Upper body',
      short: 'Upper',
      slots: [
        slot('press', 'Barbell bench press', 'Dumbbell bench press', 'Machine chest press'),
        slot('pulldown', 'Lat pulldown', 'Neutral-grip pulldown', 'Single-arm pulldown'),
        slot('shoulders', 'Dumbbell shoulder press', 'Machine shoulder press', 'Barbell overhead press'),
        slot('row', 'Seated cable row', 'Chest-supported row', 'One-arm dumbbell row'),
        slot('side-delts', 'Dumbbell lateral raise', 'Cable lateral raise', 'Machine lateral raise'),
        slot('biceps', 'Incline dumbbell curl', 'Cable curl', 'Preacher curl'),
        slot('triceps', 'Rope pushdown', 'Overhead cable extension'),
      ],
    },
    {
      id: 'full',
      name: 'Full body',
      short: 'Full',
      slots: [
        slot('glutes', 'Barbell hip thrust', 'Machine hip thrust', 'Cable pull-through'),
        slot('incline', 'Incline dumbbell press', 'Barbell incline press', 'Incline machine press'),
        slot('quads', 'Leg extension', 'Goblet squat'),
        slot('back', 'Machine row', 'T-bar row', 'Straight-arm pulldown'),
        slot('rear-delts', 'Reverse pec deck', 'Face pull'),
        slot('core', 'Pallof press', 'Cable woodchop'),
      ],
    },
  ],
};
