export type Slot = { id: string; options: string[] }; // the first one is current, a swap moves it to the back
export type Day = { id: string; name: string; short: string; slots: Slot[] };
export type Plan = { days: Day[]; start?: string; rest?: number; mins?: number }; // start is the Monday of week 1 (YYYY-MM-DD), rest is in seconds, mins the AMRAP length

export type Line = { exercise: string; kg: number; reps: number; mins?: number }; // kg 0 is bodyweight, reps are the total, no mins means no timer
export type Session = { id: string; dayId: string; dayName: string; at: number; lines: Line[] };

export type Entry = { exercise: string; kg: string; reps: string; mins?: number };
export type Draft = { dayId: string; dayName: string; at: number; entries: Entry[] };
