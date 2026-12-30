export type Slot = { id: string; options: string[]; rounds?: number }; // the first one is current, a swap moves it to the back
export type Day = { id: string; name: string; short: string; slots: Slot[] };
export type Plan = { days: Day[]; start?: string; rest?: number; filled?: boolean; mine?: Day[] };
// start is the Monday of week 1 (YYYY-MM-DD), rest is in seconds,
// filled means the suggested routine was put in once, mine is what stood there before

export type Part = { kg: number; reps: number }; // reps done at another weight, earlier in the same exercise
export type Line = { exercise: string; kg: number; reps: number; secs?: number; round?: number; next?: number; parts?: Part[]; body?: boolean };
// kg 0 is bodyweight, reps are the total, no secs means filled in by hand,
// round is the reps of the last round, next is the weight chosen for next time.
// body means your own weight, with kg 0 if you didn't fill it in.
// With parts, kg is the last weight, and reps still counts all of them.
export type Session = { id: string; dayId: string; dayName: string; at: number; lines: Line[] };

export type Entry = { exercise: string; kg: string; reps: string; secs?: number; round?: string; step?: number; own?: boolean; want?: string; parts?: Part[]; rounds?: number; nth?: number; body?: boolean };
// step is the kg to go up or down after this round, own that you typed it yourself, want is a weight typed in during a pause,
// rounds is how many the routine asks for, nth is the one you are in
export type Draft = { dayId: string; dayName: string; at: number; entries: Entry[]; past?: boolean; free?: boolean };
// past means typed in afterwards, free that it began with any exercise and not with a day of the routine
