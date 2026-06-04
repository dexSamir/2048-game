// filepath: components/Tile.tsx
import React, { memo, useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { COLORS, TILE_COLORS } from '../constants/colors';

type TileProps = {
  value: number;
  size: number;
  isNew: boolean;
  isMerged: boolean;
};

function getFontSize(value: number): number {
  const digits = String(value).length;

  if (digits <= 3) {
    return 36;
  }

  if (digits === 4) {
    return 28;
  }

  return 22;
}

function getTileColors(value: number) {
  return TILE_COLORS[value] ?? { bg: '#3c3a32', text: '#f9f6f2' };
}

function TileComponent({ value, size, isNew, isMerged }: TileProps) {
  const scale = useSharedValue(isNew ? 0 : 1);
  const opacity = useSharedValue(isNew ? 0 : 1);
  const colors = getTileColors(value);
  const isEmpty = value === 0;

  useEffect(() => {
    if (isNew && value > 0) {
      scale.value = 0;
      opacity.value = 0;
      scale.value = withSpring(1, { damping: 10, stiffness: 200 });
      opacity.value = withTiming(1, { duration: 120 });
      return;
    }

    scale.value = 1;
    opacity.value = 1;
  }, [isNew, opacity, scale, value]);

  useEffect(() => {
    if (isMerged && value > 0) {
      scale.value = withSequence(withTiming(1.2, { duration: 100 }), withTiming(1, { duration: 100 }));
    }
  }, [isMerged, scale, value]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      accessibilityLabel={isEmpty ? 'Empty tile' : `Tile with value ${value}`}
      accessibilityRole="text"
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          backgroundColor: colors.bg,
          shadowOpacity: value >= 128 ? 0.18 : 0,
        },
        animatedStyle,
      ]}
    >
      {!isEmpty ? (
        <Text style={[styles.tileText, { color: colors.text, fontSize: getFontSize(value) }]}>{value}</Text>
      ) : null}
    </Animated.View>
  );
}

export const Tile = memo(TileComponent);

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    borderRadius: 8,
    elevation: 4,
    justifyContent: 'center',
    shadowColor: COLORS.titleText,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  tileText: {
    fontWeight: '800',
    letterSpacing: 0,
  },
});
