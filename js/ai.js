// AI Opponent with Minimax Algorithm
window.GameApp = window.GameApp || {};

window.GameApp.AI = (function () {
  
  // Get all available indices on the board
  function getEmptyIndices(board) {
    const indices = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i] === "") {
        indices.push(i);
      }
    }
    return indices;
  }

  // Minimax scoring function
  function minimax(board, depth, isMaximizing, aiSymbol, playerSymbol) {
    const winStatus = window.GameApp.Game.checkWin(board);
    if (winStatus) {
      return winStatus.winner === aiSymbol ? (10 - depth) : (depth - 10);
    }
    
    if (window.GameApp.Game.checkDraw(board)) {
      return 0;
    }

    const emptyIndices = getEmptyIndices(board);

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (const index of emptyIndices) {
        board[index] = aiSymbol;
        const score = minimax(board, depth + 1, false, aiSymbol, playerSymbol);
        board[index] = "";
        bestScore = Math.max(score, bestScore);
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (const index of emptyIndices) {
        board[index] = playerSymbol;
        const score = minimax(board, depth + 1, true, aiSymbol, playerSymbol);
        board[index] = "";
        bestScore = Math.min(score, bestScore);
      }
      return bestScore;
    }
  }

  // Find the absolute best move for the AI using Minimax
  function getBestMove(board, aiSymbol, playerSymbol) {
    let bestScore = -Infinity;
    let move = -1;
    const emptyIndices = getEmptyIndices(board);

    for (const index of emptyIndices) {
      board[index] = aiSymbol;
      const score = minimax(board, 0, false, aiSymbol, playerSymbol);
      board[index] = "";
      
      if (score > bestScore) {
        bestScore = score;
        move = index;
      }
    }
    return move;
  }

  // Find a move that blocks the player or wins immediately, otherwise random
  function getMediumMove(board, aiSymbol, playerSymbol) {
    const emptyIndices = getEmptyIndices(board);
    
    // 1. Can AI win immediately?
    for (const index of emptyIndices) {
      board[index] = aiSymbol;
      const isWin = window.GameApp.Game.checkWin(board);
      board[index] = "";
      if (isWin && isWin.winner === aiSymbol) {
        return index;
      }
    }

    // 2. Can AI block player from winning?
    for (const index of emptyIndices) {
      board[index] = playerSymbol;
      const isWin = window.GameApp.Game.checkWin(board);
      board[index] = "";
      if (isWin && isWin.winner === playerSymbol) {
        return index;
      }
    }

    // 3. Fallback to a random move
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  }

  // Purely random move
  function getEasyMove(board) {
    const emptyIndices = getEmptyIndices(board);
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  }

  return {
    computeMove() {
      const state = window.GameApp.state;
      const board = [...state.board]; // clone board state
      const difficulty = state.settings.difficulty;
      const aiSymbol = state.aiSymbol;
      const playerSymbol = state.playerSymbol;

      if (getEmptyIndices(board).length === 0) return -1;

      switch (difficulty) {
        case "easy":
          return getEasyMove(board);
        case "medium":
          return getMediumMove(board, aiSymbol, playerSymbol);
        case "expert":
        default:
          return getBestMove(board, aiSymbol, playerSymbol);
      }
    }
  };
})();
