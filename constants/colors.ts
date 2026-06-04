// filepath: constants/colors.ts
export const TILE_COLORS: Record<number, { bg: string; text: string }> = {
  0: { bg: '#cdc1b4', text: '#776e65' },
  2: { bg: '#eee4da', text: '#776e65' },
  4: { bg: '#ede0c8', text: '#776e65' },
  8: { bg: '#f2b179', text: '#f9f6f2' },
  16: { bg: '#f59563', text: '#f9f6f2' },
  32: { bg: '#f67c5f', text: '#f9f6f2' },
  64: { bg: '#f65e3b', text: '#f9f6f2' },
  128: { bg: '#edcf72', text: '#f9f6f2' },
  256: { bg: '#edcc61', text: '#f9f6f2' },
  512: { bg: '#edc850', text: '#f9f6f2' },
  1024: { bg: '#edc53f', text: '#f9f6f2' },
  2048: { bg: '#edc22e', text: '#f9f6f2' },
};

export const COLORS = {
  background: '#faf8ef',
  header: '#bbada0',
  boardBg: '#bbada0',
  cellBg: '#cdc1b4',
  scoreBox: '#bbada0',
  scoreText: '#f9f6f2',
  titleText: '#776e65',
  buttonBg: '#8f7a66',
  buttonText: '#f9f6f2',
  overlay: 'rgba(238, 228, 218, 0.73)',
  subtitleText: '#8f7a66',
} as const;
