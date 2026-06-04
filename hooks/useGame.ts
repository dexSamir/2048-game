// filepath: hooks/useGame.ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  addRandomTile,
  Board,
  checkGameOver,
  checkWin,
  cloneBoard,
  createEmptyBoard,
  Direction,
  findAddedTilePosition,
  findLikelyMergedPositions,
  move,
} from '../utils/gameLogic';
import { loadBestScore, saveBestScore } from '../utils/storage';

export type TilePosition = {
  row: number;
  col: number;
};

export interface GameState {
  board: Board;
  score: number;
  bestScore: number;
  isGameOver: boolean;
  hasWon: boolean;
  continueAfterWin: boolean;
}

export type MoveTransition = {
  id: number;
  fromBoard: Board;
  toBoard: Board;
  direction: Direction;
};

const createStartingBoard = (): { board: Board; newTile: TilePosition | null } => {
  const firstBoard = addRandomTile(createEmptyBoard());
  const secondBoard = addRandomTile(firstBoard);

  return {
    board: secondBoard,
    newTile: findAddedTilePosition(firstBoard, secondBoard),
  };
};

export function useGame() {
  const transitionIdRef = useRef(0);
  const [state, setState] = useState<GameState>(() => {
    const { board } = createStartingBoard();

    return {
      board,
      score: 0,
      bestScore: 0,
      isGameOver: false,
      hasWon: false,
      continueAfterWin: false,
    };
  });
  const [newTile, setNewTile] = useState<TilePosition | null>(null);
  const [mergedTiles, setMergedTiles] = useState<TilePosition[]>([]);
  const [lastScoreGain, setLastScoreGain] = useState(0);
  const [moveTransition, setMoveTransition] = useState<MoveTransition | null>(null);

  useEffect(() => {
    let isMounted = true;

    loadBestScore()
      .then((bestScore) => {
        if (isMounted) {
          setState((currentState) => ({ ...currentState, bestScore }));
        }
      })
      .catch(() => {
        if (isMounted) {
          setState((currentState) => ({ ...currentState, bestScore: 0 }));
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const persistBestScore = useCallback((score: number) => {
    void saveBestScore(score);
  }, []);

  const initGame = useCallback((bestScoreOverride?: number) => {
    const { board, newTile: startingNewTile } = createStartingBoard();

    setState((currentState) => ({
      board,
      score: 0,
      bestScore: bestScoreOverride ?? currentState.bestScore,
      isGameOver: false,
      hasWon: false,
      continueAfterWin: false,
    }));
    setNewTile(startingNewTile);
    setMergedTiles([]);
    setLastScoreGain(0);
    setMoveTransition(null);
  }, []);

  const resetGame = useCallback(() => {
    initGame();
  }, [initGame]);

  const continueGame = useCallback(() => {
    setState((currentState) => ({
      ...currentState,
      continueAfterWin: true,
    }));
  }, []);

  const handleMove = useCallback(
    (direction: Direction) => {
      setState((currentState) => {
        if (currentState.isGameOver || (currentState.hasWon && !currentState.continueAfterWin)) {
          return currentState;
        }

        const previousBoard = cloneBoard(currentState.board);
        const result = move(previousBoard, direction);

        if (!result.moved) {
          setLastScoreGain(0);
          return currentState;
        }

        const boardWithTile = addRandomTile(result.newBoard);
        const nextScore = currentState.score + result.score;
        const nextBestScore = Math.max(currentState.bestScore, nextScore);
        const won = currentState.hasWon || checkWin(boardWithTile);
        const addedTile = findAddedTilePosition(result.newBoard, boardWithTile);
        const mergedPositions = findLikelyMergedPositions(previousBoard, result.newBoard);
        const nextTransitionId = transitionIdRef.current + 1;

        transitionIdRef.current = nextTransitionId;

        if (nextBestScore > currentState.bestScore) {
          persistBestScore(nextBestScore);
        }

        setNewTile(addedTile);
        setMergedTiles(mergedPositions);
        setLastScoreGain(result.score);
        setMoveTransition({
          id: nextTransitionId,
          fromBoard: previousBoard,
          toBoard: cloneBoard(result.newBoard),
          direction,
        });

        return {
          board: boardWithTile,
          score: nextScore,
          bestScore: nextBestScore,
          isGameOver: checkGameOver(boardWithTile),
          hasWon: won,
          continueAfterWin: won ? currentState.continueAfterWin : false,
        };
      });
    },
    [persistBestScore],
  );

  const overlayStatus = useMemo<'win' | 'game-over' | null>(() => {
    if (state.hasWon && !state.continueAfterWin) {
      return 'win';
    }

    if (state.isGameOver) {
      return 'game-over';
    }

    return null;
  }, [state.continueAfterWin, state.hasWon, state.isGameOver]);

  return {
    ...state,
    newTile,
    mergedTiles,
    moveTransition,
    lastScoreGain,
    overlayStatus,
    initGame,
    handleMove,
    resetGame,
    continueGame,
  };
}
