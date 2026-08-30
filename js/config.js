// Global Configuration and Application State
window.GameApp = window.GameApp || {};

window.GameApp.state = {
  currentUser: null,       // Logged-in user information { email, name }
  board: Array(9).fill(""), // 9-cell board state ("" or "X" or "O")
  gameActive: false,       // Is game active
  currentPlayer: "X",      // Whose turn is it ("X" or "O")
  gameMode: "pvp",         // "pvp" or "ai"
  playerSymbol: "X",      // User's symbol in AI challenge
  aiSymbol: "O",           // AI's symbol in AI challenge
  theme: "dark",           // "dark" or "light"
  history: [],             // Game history array
  settings: {
    difficulty: "expert"   // "easy", "medium", "expert" (Minimax algorithm)
  }
};
