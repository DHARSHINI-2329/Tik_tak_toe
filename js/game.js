// Core Tic-Tac-Toe Game Logic
window.GameApp = window.GameApp || {};

window.GameApp.Game = (function () {
  const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  return {
    startNewGame(mode = "pvp", playerSymbol = "X") {
      const state = window.GameApp.state;
      state.board = Array(9).fill("");
      state.gameMode = mode;
      state.gameActive = true;

      if (mode === "ai") {
        state.playerSymbol = playerSymbol;
        state.aiSymbol = playerSymbol === "X" ? "O" : "X";
        // X always starts first, or we can make player start first. Let's make player always go first to keep flow smooth!
        state.currentPlayer = playerSymbol;
      } else {
        // PvP mode starts with X
        state.currentPlayer = "X";
      }
    },

    makeMove(index) {
      const state = window.GameApp.state;
      
      if (!state.gameActive || state.board[index] !== "") {
        return false;
      }

      // Record move
      state.board[index] = state.currentPlayer;
      
      // Check win or draw
      const winStatus = this.checkWin(state.board);
      
      if (winStatus) {
        state.gameActive = false;
        return {
          status: "win",
          winner: winStatus.winner,
          combination: winStatus.combination
        };
      }

      if (this.checkDraw(state.board)) {
        state.gameActive = false;
        return {
          status: "draw"
        };
      }

      // Switch turn
      state.currentPlayer = state.currentPlayer === "X" ? "O" : "X";
      return {
        status: "continue",
        nextPlayer: state.currentPlayer
      };
    },

    checkWin(board) {
      for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
        const [a, b, c] = WINNING_COMBINATIONS[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
          return {
            winner: board[a],
            combination: WINNING_COMBINATIONS[i]
          };
        }
      }
      return null;
    },

    checkDraw(board) {
      return board.every(cell => cell !== "");
    }
  };
})();
