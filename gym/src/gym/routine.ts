import type { Plan } from './types';

export const emptyPlan: Plan = {
  days: [
    { id: 'lower', name: 'Lower body', short: 'Lower', slots: [] },
    { id: 'upper', name: 'Upper body', short: 'Upper', slots: [] },
    { id: 'full', name: 'Full body', short: 'Full', slots: [] },
  ],
};
