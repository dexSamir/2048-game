import React, { useCallback } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { Board } from '../components/Board';
import { GameOverlay } from '../components/GameOverlay';
import { ScoreBoard } from '../components/ScoreBoard';
import { COLORS } from '../constants/colors';
import { useGame } from '../hooks/useGame';
import { Direction } from '../utils/gameLogic';

export default function HomeScreen() {
  const {
    board,
    score,
    bestScore,
    newTile,
    mergedTiles,
    moveTransition,
    lastScoreGain,
    overlayStatus,
    handleMove,
    resetGame,
    continueGame,
  } = useGame();

  const onMove = useCallback(
    (direction: Direction) => {
      handleMove(direction);
    },
    [handleMove],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor={COLORS.background} style="dark" />
      <View style={styles.container}>
        <ScoreBoard score={score} bestScore={bestScore} lastScoreGain={lastScoreGain} />

        <View style={styles.boardWrap}>
          <Board
            board={board}
            onMove={onMove}
            newTile={newTile}
            mergedTiles={mergedTiles}
            moveTransition={moveTransition}
          />
          <GameOverlay status={overlayStatus} onTryAgain={resetGame} onContinue={continueGame} />
        </View>

        <Pressable accessibilityRole="button" onPress={resetGame} style={styles.newGameButton}>
          <Text style={styles.newGameText}>New Game</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  boardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 26,
    position: 'relative',
  },
  newGameButton: {
    alignItems: 'center',
    backgroundColor: COLORS.buttonBg,
    borderRadius: 8,
    marginTop: 24,
    minWidth: 142,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  newGameText: {
    color: COLORS.buttonText,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0,
  },
  instructions: {
    color: COLORS.subtitleText,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 24,
    marginTop: 22,
    maxWidth: 320,
    textAlign: 'center',
  },
});
