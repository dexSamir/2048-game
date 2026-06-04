import AsyncStorage from '@react-native-async-storage/async-storage';

const BEST_SCORE_KEY = 'twenty-forty-eight:best-score';

export async function loadBestScore(): Promise<number> {
  const storedScore = await AsyncStorage.getItem(BEST_SCORE_KEY);
  const parsedScore = Number(storedScore);

  return Number.isFinite(parsedScore) ? parsedScore : 0;
}

export async function saveBestScore(score: number): Promise<void> {
  await AsyncStorage.setItem(BEST_SCORE_KEY, String(score));
}
