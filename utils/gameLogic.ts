// filepath: utils/gameLogic.ts
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type Board = number[][];

export const BOARD_SIZE = 4;

type CellPosition = {
  row: number;
  col: number;
};

type LineResult = {
  line: number[];
  score: number;
};

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

export function addRandomTile(board: Board): Board {
  const newBoard = cloneBoard(board);
  const emptyCells: CellPosition[] = [];

  newBoard.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      if (value === 0) {
        emptyCells.push({ row: rowIndex, col: colIndex });
      }
    });
  });

  if (emptyCells.length === 0) {
    return newBoard;
  }

  const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  newBoard[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;

  return newBoard;
}

export function move(board: Board, direction: Direction): { newBoard: Board; score: number; moved: boolean } {
  const sourceBoard = normalizeBoard(board);
  let totalScore = 0;
  let newBoard = createEmptyBoard();

  if (direction === 'LEFT' || direction === 'RIGHT') {
    newBoard = sourceBoard.map((row) => {
      const workingRow = direction === 'RIGHT' ? [...row].reverse() : [...row];
      const result = mergeLineLeft(workingRow);
      totalScore += result.score;
      return direction === 'RIGHT' ? result.line.reverse() : result.line;
    });
  } else {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const column = sourceBoard.map((row) => row[col]);
      const workingColumn = direction === 'DOWN' ? [...column].reverse() : column;
      const result = mergeLineLeft(workingColumn);
      totalScore += result.score;
      const finalColumn = direction === 'DOWN' ? result.line.reverse() : result.line;

      finalColumn.forEach((value, row) => {
        newBoard[row][col] = value;
      });
    }
  }

  return {
    newBoard,
    score: totalScore,
    moved: !areBoardsEqual(sourceBoard, newBoard),
  };
}

export function checkWin(board: Board): boolean {
  return board.some((row) => row.some((value) => value >= 2048));
}

export function checkGameOver(board: Board): boolean {
  const normalizedBoard = normalizeBoard(board);

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const value = normalizedBoard[row][col];

      if (value === 0) {
        return false;
      }

      if (col < BOARD_SIZE - 1 && value === normalizedBoard[row][col + 1]) {
        return false;
      }

      if (row < BOARD_SIZE - 1 && value === normalizedBoard[row + 1][col]) {
        return false;
      }
    }
  }

  return true;
}

export function areBoardsEqual(first: Board, second: Board): boolean {
  return first.every((row, rowIndex) => row.every((value, colIndex) => value === second[rowIndex]?.[colIndex]));
}

export function findAddedTilePosition(before: Board, after: Board): CellPosition | null {
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      if ((before[row]?.[col] ?? 0) === 0 && (after[row]?.[col] ?? 0) > 0) {
        return { row, col };
      }
    }
  }

  return null;
}

export function findLikelyMergedPositions(before: Board, after: Board): CellPosition[] {
  const positions: CellPosition[] = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const nextValue = after[row]?.[col] ?? 0;
      const previousValue = before[row]?.[col] ?? 0;

      if (nextValue > 0 && nextValue !== previousValue && nextValue % 2 === 0 && hasPairForValue(before, nextValue / 2)) {
        positions.push({ row, col });
      }
    }
  }

  return positions;
}

function mergeLineLeft(line: number[]): LineResult {
  const compacted = line.filter((value) => value !== 0);
  const merged: number[] = [];
  let score = 0;
  let index = 0;

  while (index < compacted.length) {
    const current = compacted[index];
    const next = compacted[index + 1];

    if (current === next) {
      const mergedValue = current * 2;
      merged.push(mergedValue);
      score += mergedValue;
      index += 2;
    } else {
      merged.push(current);
      index += 1;
    }
  }

  while (merged.length < BOARD_SIZE) {
    merged.push(0);
  }

  return { line: merged.slice(0, BOARD_SIZE), score };
}

function normalizeBoard(board: Board): Board {
  return Array.from({ length: BOARD_SIZE }, (_, rowIndex) => {
    const row = board[rowIndex] ?? [];
    return Array.from({ length: BOARD_SIZE }, (_, colIndex) => row[colIndex] ?? 0);
  });
}

function hasPairForValue(board: Board, value: number): boolean {
  let count = 0;

  for (const row of board) {
    for (const cell of row) {
      if (cell === value) {
        count += 1;
      }

      if (count >= 2) {
        return true;
      }
    }
  }

  return false;
}
