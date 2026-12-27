const BAR = 20;
const plates = [25, 20, 15, 10, 5, 2.5, 1.25];

export const onBar = (exercise: string) => /barbell/i.test(exercise);

export function perSide(kg: number) {
  if (kg < BAR) return;
  let left = (kg - BAR) / 2;
  const side: number[] = [];
  for (const p of plates) {
    for (; left >= p; left -= p) side.push(p);
  }
  return { side, short: left * 2 };
}
