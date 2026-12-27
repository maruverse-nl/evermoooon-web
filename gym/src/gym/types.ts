export type Slot = {
  id: string;
  sets: number;
  low: number;
  high: number;
  rest: number; // seconds
  options: string[]; // the rotation moves through these in order
};

export type Day = { id: string; name: string; slots: Slot[] };

export type Plan = {
  days: Day[];
  weeks: number; // 0 turns rotation off
  start?: string; // local date of the first workout, YYYY-MM-DD
};

export type LoggedSet = { kg: number; reps: number };
export type Session = {
  id: string;
  dayId: string;
  dayName: string;
  at: number;
  lines: { exercise: string; sets: LoggedSet[] }[];
};

export type DraftSet = { kg: string; reps: string; done: boolean };
export type DraftLine = Pick<Slot, 'low' | 'high' | 'rest'> & { exercise: string; sets: DraftSet[] };
export type Draft = { dayId: string; dayName: string; at: number; lines: DraftLine[] };
