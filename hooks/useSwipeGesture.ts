// filepath: hooks/useSwipeGesture.ts
import { useCallback, useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { HandlerStateChangeEvent } from 'react-native-gesture-handler';

import { Direction } from '../utils/gameLogic';

const SWIPE_THRESHOLD = 30;

type SwipeHandler = (direction: Direction) => void;

type KeyboardEventLike = {
  key: string;
  preventDefault: () => void;
};

export function useSwipeGesture(onSwipe: SwipeHandler) {
  const onGestureEvent = useCallback(
    (event: HandlerStateChangeEvent<Record<string, unknown>>) => {
      const translationX = Number(event.nativeEvent.translationX ?? 0);
      const translationY = Number(event.nativeEvent.translationY ?? 0);
      const horizontalDistance = Math.abs(translationX);
      const verticalDistance = Math.abs(translationY);

      if (Math.max(horizontalDistance, verticalDistance) < SWIPE_THRESHOLD) {
        return;
      }

      if (horizontalDistance > verticalDistance) {
        onSwipe(translationX > 0 ? 'RIGHT' : 'LEFT');
        return;
      }

      onSwipe(translationY > 0 ? 'DOWN' : 'UP');
    },
    [onSwipe],
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEventLike) => {
      const keyMap: Partial<Record<string, Direction>> = {
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
      };
      const direction = keyMap[event.key];

      if (direction) {
        event.preventDefault();
        onSwipe(direction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onSwipe]);

  return useMemo(() => ({ onGestureEvent }), [onGestureEvent]);
}
