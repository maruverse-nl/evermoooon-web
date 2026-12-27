const light = {
  page: '#FFFFFF',
  text: '#111111',
  dim: '#595959',
  off: '#B0B0B0',
  open: '#F0F0F0',
  done: '#FFD93B',
  onDone: '#111111',
  strong: '#111111',
  onStrong: '#FFFFFF',
  danger: '#B3261E',
};
export type Ink = typeof light;

const dark: Ink = {
  page: '#111111',
  text: '#F5F5F5',
  dim: '#ABABAB',
  off: '#5E5E5E',
  open: '#262626',
  done: '#FFD93B',
  onDone: '#111111',
  strong: '#333333',
  onStrong: '#FFFFFF',
  danger: '#FF8A80',
};

export const inks = { light, dark };
