import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { COLORS } from '../constants/colors';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { BOARD_SIZE, Board as BoardType, Direction } from '../utils/gameLogic';
import { MoveTransition, TilePosition } from '../hooks/useGame';
import { Tile } from './Tile';

type BoardProps = {
  board: BoardType;
  onMove: (direction: Direction) => void;
  newTile: TilePosition | null;
  mergedTiles: TilePosition[];
  moveTransition: MoveTransition | null;
};

type MovingTile = {
  id: string;
  value: number;
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
};

type SourceTile = {
  row: number;
  col: number;
  value: number;
};

const BOARD_PADDING = 10;
const CELL_GAP = 10;
const MAX_BOARD_WIDTH = 420;
const SLIDE_DURATION = 150;

function BoardComponent({ board, onMove, newTile, mergedTiles, moveTransition }: BoardProps) {
  const { onGestureEvent } = useSwipeGesture(onMove);
  const { width } = useWindowDimensions();
  const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSliding, setIsSliding] = useState(false);
  const [movingTiles, setMovingTiles] = useState<MovingTile[]>([]);
  const boardWidth = Math.min(width * 0.9, MAX_BOARD_WIDTH);
  const tileSize = (boardWidth - BOARD_PADDING * 2 - CELL_GAP * (BOARD_SIZE - 1)) / BOARD_SIZE;
  const stride = tileSize + CELL_GAP;

  useEffect(() => {
    if (!moveTransition) {
      setIsSliding(false);
      setMovingTiles([]);
      return undefined;
    }

    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
    setMovingTiles(buildMovingTiles(moveTransition));
    setIsSliding(true);
    animationTimeoutRef.current = setTimeout(() => {
      setIsSliding(false);
      setMovingTiles([]);
    }, SLIDE_DURATION + 20);

    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [moveTransition]);

  const mergedTileKeys = useMemo(() => new Set(mergedTiles.map((tile) => `${tile.row}:${tile.col}`)), [mergedTiles]);

  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
      <PanGestureHandler onEnded={onGestureEvent}>
        <Animated.View
          accessibilityLabel="2048 game board"
          style={[styles.board, { width: boardWidth, height: boardWidth, padding: BOARD_PADDING }]}
        >
          {board.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={[styles.row, rowIndex < BOARD_SIZE - 1 ? styles.rowWithGap : null]}>
              {row.map((_value, colIndex) => {
                const tileKey = `${rowIndex}:${colIndex}`;

                return (
                  <View key={tileKey} style={colIndex < BOARD_SIZE - 1 ? styles.cellWithGap : null}>
                    <View style={[styles.cell, { width: tileSize, height: tileSize }]} />
                  </View>
                );
              })}
            </View>
          ))}
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {isSliding
              ? movingTiles.map((tile) => (
                  <SlidingTile key={tile.id} tile={tile} tileSize={tileSize} stride={stride} />
                ))
              : board.map((row, rowIndex) =>
                  row.map((value, colIndex) => {
                    if (value === 0) {
                      return null;
                    }

                    const tileKey = `${rowIndex}:${colIndex}`;
                    const isNew = newTile?.row === rowIndex && newTile.col === colIndex;
                    const isMerged = mergedTileKeys.has(tileKey);

                    return (
                      <View
                        key={tileKey}
                        style={[
                          styles.tileLayer,
                          {
                            width: tileSize,
                            height: tileSize,
                            transform: [
                              { translateX: BOARD_PADDING + colIndex * stride },
                              { translateY: BOARD_PADDING + rowIndex * stride },
                            ],
                          },
                        ]}
                      >
                        <Tile value={value} size={tileSize} isNew={isNew} isMerged={isMerged} />
                      </View>
                    );
                  }),
                )}
          </View>
        </Animated.View>
      </PanGestureHandler>
    </GestureHandlerRootView>
  );
}

export const Board = memo(BoardComponent);

function SlidingTile({ tile, tileSize, stride }: { tile: MovingTile; tileSize: number; stride: number }) {
  const translateX = useSharedValue(BOARD_PADDING + tile.fromCol * stride);
  const translateY = useSharedValue(BOARD_PADDING + tile.fromRow * stride);

  useEffect(() => {
    translateX.value = BOARD_PADDING + tile.fromCol * stride;
    translateY.value = BOARD_PADDING + tile.fromRow * stride;
    translateX.value = withTiming(BOARD_PADDING + tile.toCol * stride, { duration: SLIDE_DURATION });
    translateY.value = withTiming(BOARD_PADDING + tile.toRow * stride, { duration: SLIDE_DURATION });
  }, [stride, tile, translateX, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.tileLayer, { width: tileSize, height: tileSize }, animatedStyle]}>
      <Tile value={tile.value} size={tileSize} isNew={false} isMerged={false} />
    </Animated.View>
  );
}

function buildMovingTiles(transition: MoveTransition): MovingTile[] {
  const tiles: MovingTile[] = [];

  for (let lineIndex = 0; lineIndex < BOARD_SIZE; lineIndex += 1) {
    const sourceTiles = getSourceTilesForLine(transition.fromBoard, transition.direction, lineIndex);
    let sourceIndex = 0;
    let targetIndex = 0;

    while (sourceIndex < sourceTiles.length) {
      const current = sourceTiles[sourceIndex];
      const next = sourceTiles[sourceIndex + 1];
      const target = getTargetPosition(transition.direction, lineIndex, targetIndex);

      if (next && current.value === next.value) {
        tiles.push(createMovingTile(transition.id, current, target));
        tiles.push(createMovingTile(transition.id, next, target));
        sourceIndex += 2;
      } else {
        tiles.push(createMovingTile(transition.id, current, target));
        sourceIndex += 1;
      }

      targetIndex += 1;
    }
  }

  return tiles;
}

function createMovingTile(transitionId: number, source: SourceTile, target: TilePosition): MovingTile {
  return {
    id: `${transitionId}:${source.row}:${source.col}:${target.row}:${target.col}`,
    value: source.value,
    fromRow: source.row,
    fromCol: source.col,
    toRow: target.row,
    toCol: target.col,
  };
}

function getSourceTilesForLine(board: BoardType, direction: Direction, lineIndex: number): SourceTile[] {
  const tiles: SourceTile[] = [];

  for (let offset = 0; offset < BOARD_SIZE; offset += 1) {
    const position = getSourcePosition(direction, lineIndex, offset);
    const value = board[position.row]?.[position.col] ?? 0;

    if (value > 0) {
      tiles.push({ ...position, value });
    }
  }

  return tiles;
}

function getSourcePosition(direction: Direction, lineIndex: number, offset: number): TilePosition {
  if (direction === 'LEFT') {
    return { row: lineIndex, col: offset };
  }

  if (direction === 'RIGHT') {
    return { row: lineIndex, col: BOARD_SIZE - 1 - offset };
  }

  if (direction === 'UP') {
    return { row: offset, col: lineIndex };
  }

  return { row: BOARD_SIZE - 1 - offset, col: lineIndex };
}

function getTargetPosition(direction: Direction, lineIndex: number, targetIndex: number): TilePosition {
  if (direction === 'LEFT') {
    return { row: lineIndex, col: targetIndex };
  }

  if (direction === 'RIGHT') {
    return { row: lineIndex, col: BOARD_SIZE - 1 - targetIndex };
  }

  if (direction === 'UP') {
    return { row: targetIndex, col: lineIndex };
  }

  return { row: BOARD_SIZE - 1 - targetIndex, col: lineIndex };
}

const styles = StyleSheet.create({
  gestureRoot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    backgroundColor: COLORS.boardBg,
    borderRadius: 8,
  },
  cell: {
    backgroundColor: COLORS.cellBg,
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
  },
  rowWithGap: {
    marginBottom: CELL_GAP,
  },
  cellWithGap: {
    marginRight: CELL_GAP,
  },
  tileLayer: {
    left: 0,
    position: 'absolute',
    top: 0,
  },
});
