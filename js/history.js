// Game History Management
window.GameApp = window.GameApp || {};

window.GameApp.History = (function () {
  
  function getUserHistoryKey() {
    const user = window.GameApp.state.currentUser;
    return user ? `ttt_history_${user.email}` : null;
  }

  return {
    load() {
      const key = getUserHistoryKey();
      if (!key) return [];
      const data = localStorage.getItem(key);
      const history = data ? JSON.parse(data) : [];
      window.GameApp.state.history = history;
      return history;
    },

    save(entry) {
      const key = getUserHistoryKey();
      if (!key) return;

      const history = this.load();
      
      const newEntry = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        opponent: entry.opponent, // "AI (Expert)", "AI (Medium)", "AI (Easy)", "Player 2"
        playerSymbol: entry.playerSymbol, // "X" or "O"
        result: entry.result // "Win", "Loss", "Draw"
      };

      history.unshift(newEntry); // newest first
      localStorage.setItem(key, JSON.stringify(history));
      window.GameApp.state.history = history;
    },

    clear() {
      const key = getUserHistoryKey();
      if (!key) return;
      localStorage.removeItem(key);
      window.GameApp.state.history = [];
    },

    getStats() {
      const history = this.load();
      let wins = 0;
      let losses = 0;
      let draws = 0;

      history.forEach(item => {
        if (item.result === "Win") wins++;
        else if (item.result === "Loss") losses++;
        else if (item.result === "Draw") draws++;
      });

      return { wins, losses, draws, total: history.length };
    }
  };
})();
