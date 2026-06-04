// filepath: components/GameOverlay.tsx
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../constants/colors';

type GameOverlayProps = {
  status: 'win' | 'game-over' | null;
  onTryAgain: () => void;
  onContinue: () => void;
};

function GameOverlayComponent({ status, onTryAgain, onContinue }: GameOverlayProps) {
  if (!status) {
    return null;
  }

  const isWin = status === 'win';

  return (
    <View accessibilityRole="alert" style={styles.overlay}>
      <Text style={styles.title}>{isWin ? 'You Win!' : 'Game Over!'}</Text>
      <Pressable accessibilityRole="button" onPress={onTryAgain} style={styles.button}>
        <Text style={styles.buttonText}>Try Again</Text>
      </Pressable>
      {isWin ? (
        <Pressable accessibilityRole="button" onPress={onContinue} style={[styles.button, styles.secondaryButton]}>
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export const GameOverlay = memo(GameOverlayComponent);

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
    borderRadius: 8,
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 10,
  },
  title: {
    color: COLORS.titleText,
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 0,
    marginBottom: 18,
  },
  button: {
    alignItems: 'center',
    backgroundColor: COLORS.buttonBg,
    borderRadius: 8,
    minWidth: 136,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  secondaryButton: {
    marginTop: 10,
  },
  buttonText: {
    color: COLORS.buttonText,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
  },
});
