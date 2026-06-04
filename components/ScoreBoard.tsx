// filepath: components/ScoreBoard.tsx
import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { COLORS } from '../constants/colors';

type ScoreBoardProps = {
  score: number;
  bestScore: number;
  lastScoreGain: number;
};

function ScoreBoardComponent({ score, bestScore, lastScoreGain }: ScoreBoardProps) {
  const gainOpacity = useSharedValue(0);
  const gainTranslateY = useSharedValue(0);

  useEffect(() => {
    if (lastScoreGain <= 0) {
      gainOpacity.value = 0;
      return;
    }

    gainTranslateY.value = 0;
    gainOpacity.value = withSequence(withTiming(1, { duration: 80 }), withTiming(0, { duration: 520 }));
    gainTranslateY.value = withTiming(-34, { duration: 600 });
  }, [gainOpacity, gainTranslateY, lastScoreGain]);

  const gainStyle = useAnimatedStyle(() => ({
    opacity: gainOpacity.value,
    transform: [{ translateY: gainTranslateY.value }],
  }));

  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        2048
      </Text>

      <View style={styles.scoreGroup}>
        <View style={styles.scoreBox}>
          {lastScoreGain > 0 ? (
            <Animated.Text style={[styles.scoreGain, gainStyle]}>+{lastScoreGain}</Animated.Text>
          ) : null}
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>

        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>BEST</Text>
          <Text style={styles.scoreValue}>{bestScore}</Text>
        </View>
      </View>
    </View>
  );
}

export const ScoreBoard = memo(ScoreBoardComponent);

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  title: {
    color: COLORS.titleText,
    fontSize: 58,
    fontWeight: '900',
    letterSpacing: 0,
  },
  scoreGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  scoreBox: {
    alignItems: 'center',
    backgroundColor: COLORS.scoreBox,
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 58,
    minWidth: 78,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  scoreLabel: {
    color: '#eee4da',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
  },
  scoreValue: {
    color: COLORS.scoreText,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0,
  },
  scoreGain: {
    color: COLORS.titleText,
    fontSize: 22,
    fontWeight: '900',
    position: 'absolute',
    top: -8,
  },
});
