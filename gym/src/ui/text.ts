import { themed } from './look';

export const useText = themed(ink => ({
  title: { color: ink.text, fontSize: 34, lineHeight: 40, fontWeight: '700' },
  heading: { color: ink.text, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  body: { color: ink.text, fontSize: 17, lineHeight: 24 },
  strong: { color: ink.text, fontSize: 17, lineHeight: 24, fontWeight: '500' },
  dim: { color: ink.dim, fontSize: 17, lineHeight: 24 },
}));

export const shortDate = (d: Date | number) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const dayDate = (d: Date | number) =>
  new Date(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export const longDate = (d: Date | number) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
