// UI and View Controller
window.GameApp = window.GameApp || {};

window.GameApp.UI = (function () {
  
  // HTML templates for SVG symbols
  // NOTE: Internally the game still uses "X" and "O" as identifiers.
  // Visually: "X" renders as a circle (O), "O" renders as a heart shape.

  const O_SVG = `
    <svg class="o-symbol" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="3" fill="none"
        stroke-linecap="round"/>
    </svg>
  `;

  const HEART_SVG = `
    <svg class="heart-symbol" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
        2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09
        C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5
        c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        stroke="currentColor" stroke-width="0.5" stroke-linejoin="round"/>
    </svg>
  `;

  // Helper to get formatted symbol HTML
  // "X" → Circle (O) symbol in violet
  // "O" → Heart symbol in pink
  function getSymbolHTML(symbol) {
    if (symbol === "X") {
      return `<span class="symbol-container o" aria-label="Circle marker">${O_SVG}</span>`;
    } else if (symbol === "O") {
      return `<span class="symbol-container heart" aria-label="Heart marker">${HEART_SVG}</span>`;
    }
    return "";
  }

  // Private helper to switch login/register tabs
  function switchAuthTab(tabName) {
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const paneLogin = document.getElementById("login-pane");
    const paneRegister = document.getElementById("register-pane");

    if (!tabLogin || !tabRegister || !paneLogin || !paneRegister) return;

    if (tabName === "login") {
      tabLogin.classList.add("active");
      tabLogin.setAttribute("aria-selected", "true");
      tabRegister.classList.remove("active");
      tabRegister.setAttribute("aria-selected", "false");
      
      paneLogin.classList.add("active");
      paneRegister.classList.remove("active");
    } else {
      tabRegister.classList.add("active");
      tabRegister.setAttribute("aria-selected", "true");
      tabLogin.classList.remove("active");
      tabLogin.setAttribute("aria-selected", "false");
      
      paneRegister.classList.add("active");
      paneLogin.classList.remove("active");
    }
  }

  return {
    init() {
      this.bindEvents();
      this.checkLoginState();
    },

    bindEvents() {
      // Auth Tabs Click Bindings
      const tabLogin = document.getElementById("tab-login");
      const tabRegister = document.getElementById("tab-register");

      if (tabLogin) {
        tabLogin.addEventListener("click", () => switchAuthTab("login"));
      }
      if (tabRegister) {
        tabRegister.addEventListener("click", () => switchAuthTab("register"));
      }

      // Link triggers
      const toRegister = document.getElementById("to-register");
      const toLogin = document.getElementById("to-login");

      if (toRegister) {
        toRegister.addEventListener("click", (e) => {
          e.preventDefault();
          switchAuthTab("register");
        });
      }
      if (toLogin) {
        toLogin.addEventListener("click", (e) => {
          e.preventDefault();
          switchAuthTab("login");
        });
      }

      // Password visibility toggles
      document.querySelectorAll(".pwd-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
          const input = btn.previousElementSibling;
          const icon = btn.querySelector("i");
          if (input.type === "password") {
            input.type = "text";
            icon.classList.remove("fa-eye");
            icon.classList.add("fa-eye-slash");
          } else {
            input.type = "password";
            icon.classList.remove("fa-eye-slash");
            icon.classList.add("fa-eye");
          }
        });
      });

      // Submit Login Form
      const loginForm = document.getElementById("login-form");
      if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const email = document.getElementById("login-email").value;
          const pass = document.getElementById("login-password").value;
          const errorMsg = document.getElementById("login-error");

          errorMsg.textContent = "";
          try {
            const res = await window.GameApp.Auth.login(email, pass);
            if (res.success) {
              loginForm.reset();
              this.showAppDashboard(res.name);
            }
          } catch (err) {
            errorMsg.textContent = err.message;
          }
        });
      }

      // Submit Register Form
      const registerForm = document.getElementById("register-form");
      if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const name = document.getElementById("reg-name").value;
          const email = document.getElementById("reg-email").value;
          const pass = document.getElementById("reg-password").value;
          const confirmPass = document.getElementById("reg-confirm-password").value;
          const errorMsg = document.getElementById("reg-error");
          const successMsg = document.getElementById("reg-success");

          errorMsg.textContent = "";
          successMsg.textContent = "";

          try {
            const res = await window.GameApp.Auth.register(name, email, pass, confirmPass);
            if (res.success) {
              successMsg.textContent = res.message;
              registerForm.reset();
              setTimeout(() => {
                switchAuthTab("login");
                document.getElementById("login-email").value = email;
              }, 2000);
            }
          } catch (err) {
            errorMsg.textContent = err.message;
          }
        });
      }

      // Mobile menu toggle
      const sidebarToggle = document.getElementById("sidebar-toggle");
      const sidebar = document.getElementById("sidebar");
      if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", () => {
          sidebar.classList.toggle("open");
        });
      }

      // Close sidebar when clicking menu items on mobile
      const menuLinks = document.querySelectorAll(".menu-link");
      menuLinks.forEach(link => {
        link.addEventListener("click", () => {
          if (window.innerWidth <= 768 && sidebar) {
            sidebar.classList.remove("open");
          }
        });
      });

      // Navigation Link clicks
      menuLinks.forEach(link => {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          const targetView = link.getAttribute("data-view");
          if (targetView) {
            this.switchView(targetView);
          }
        });
      });

      // AI Settings Choice Start Game
      const startAiBtn = document.getElementById("start-ai-btn");
      if (startAiBtn) {
        startAiBtn.addEventListener("click", () => {
          const selectedSymbol = document.querySelector('input[name="ai-symbol-choice"]:checked').value;
          const difficulty = document.getElementById("ai-difficulty-select").value;
          
          window.GameApp.state.settings.difficulty = difficulty;
          
          this.startNewGame("ai", selectedSymbol);
        });
      }

      // Action buttons
      const pvpRestart = document.getElementById("restart-game-btn");
      if (pvpRestart) {
        pvpRestart.addEventListener("click", () => {
          const mode = window.GameApp.state.gameMode;
          const symbol = window.GameApp.state.playerSymbol;
          this.startNewGame(mode, symbol);
        });
      }

      // Modal action buttons
      const modalPlayAgain = document.getElementById("modal-play-again");
      if (modalPlayAgain) {
        modalPlayAgain.addEventListener("click", () => {
          this.closeResultModal();
          const mode = window.GameApp.state.gameMode;
          const symbol = window.GameApp.state.playerSymbol;
          this.startNewGame(mode, symbol);
        });
      }

      const modalDashboard = document.getElementById("modal-dashboard");
      if (modalDashboard) {
        modalDashboard.addEventListener("click", () => {
          this.closeResultModal();
          this.switchView("dashboard");
        });
      }

      // Theme toggles
      const themeToggleLink = document.getElementById("theme-toggle-link");
      if (themeToggleLink) {
        themeToggleLink.addEventListener("click", (e) => {
          e.preventDefault();
          const newTheme = window.GameApp.Theme.toggle();
          this.updateThemeToggleIcon(newTheme);
        });
      }

      // Settings controls
      const clearHistoryBtn = document.getElementById("clear-history-btn");
      if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener("click", () => {
          if (confirm("Are you sure you want to clear your game history? This cannot be undone.")) {
            window.GameApp.History.clear();
            this.renderHistory();
            alert("Game history cleared successfully!");
          }
        });
      }

      // Logout button
      const logoutBtn = document.getElementById("logout-btn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
          e.preventDefault();
          window.GameApp.Auth.logout();
          this.showAuthScreen();
        });
      }
    },

    checkLoginState() {
      const activeUser = window.GameApp.Auth.checkSession();
      if (activeUser) {
        this.showAppDashboard(activeUser.name);
      } else {
        this.showAuthScreen();
      }
      window.GameApp.Theme.init();
      this.updateThemeToggleIcon(window.GameApp.state.theme);
    },

    showAuthScreen() {
      document.getElementById("auth-screen").classList.add("active");
      document.getElementById("app-screen").classList.remove("active");
      switchAuthTab("login");
      document.getElementById("login-error").textContent = "";
      document.getElementById("reg-error").textContent = "";
      document.getElementById("reg-success").textContent = "";
    },

    showAppDashboard(userName) {
      document.getElementById("auth-screen").classList.remove("active");
      document.getElementById("app-screen").classList.add("active");
      
      const userNameEls = document.querySelectorAll(".user-name-display");
      userNameEls.forEach(el => {
        el.textContent = userName;
      });

      // Load initial files
      window.GameApp.History.load();
      this.switchView("dashboard");
    },

    switchView(viewName) {
      // Remove active class from all views
      const views = document.querySelectorAll(".view-section");
      views.forEach(view => view.classList.remove("active"));

      // Remove active class from sidebar menu links
      const menuLinks = document.querySelectorAll(".menu-link");
      menuLinks.forEach(link => link.classList.remove("active"));

      // Activate selected view and navigation link
      const targetView = document.getElementById(`${viewName}-view`);
      if (targetView) {
        targetView.classList.add("active");
      }

      const activeLink = document.querySelector(`.menu-link[data-view="${viewName}"]`);
      if (activeLink) {
        activeLink.classList.add("active");
      }

      // Perform view specific initialization
      if (viewName === "dashboard") {
        this.startNewGame("pvp");
      } else if (viewName === "ai-challenge") {
        // Show AI setup page initially
        document.getElementById("ai-setup-container").classList.add("active");
        document.getElementById("ai-game-container").classList.remove("active");
      } else if (viewName === "history") {
        this.renderHistory();
      } else if (viewName === "settings") {
        this.renderSettings();
      }
    },

    updateThemeToggleIcon(theme) {
      const icon = document.querySelector("#theme-toggle-link i");
      const text = document.querySelector("#theme-toggle-link span");
      if (icon) {
        icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
      }
      if (text) {
        text.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
      }
    },

    startNewGame(mode = "pvp", playerSymbol = "X") {
      window.GameApp.Game.startNewGame(mode, playerSymbol);
      
      if (mode === "ai") {
        document.getElementById("ai-setup-container").classList.remove("active");
        document.getElementById("ai-game-container").classList.add("active");
      }

      this.renderGameBoard();
      this.updateGameStatus();
    },

    renderGameBoard() {
      const mode = window.GameApp.state.gameMode;
      const boardContainerId = mode === "ai" ? "ai-board" : "pvp-board";
      const boardContainer = document.getElementById(boardContainerId);
      
      if (!boardContainer) return;

      boardContainer.innerHTML = "";
      
      const boardState = window.GameApp.state.board;

      for (let i = 0; i < 9; i++) {
        const cell = document.createElement("button");
        cell.className = "game-cell";
        cell.setAttribute("data-index", i);
        cell.setAttribute("aria-label", `Cell ${i+1}`);
        
        // Add existing symbol
        if (boardState[i] !== "") {
          cell.innerHTML = getSymbolHTML(boardState[i]);
          cell.classList.add("filled");
        }

        // Add Click Listener
        cell.addEventListener("click", () => this.handleCellClick(i));

        boardContainer.appendChild(cell);
      }
    },

    updateGameStatus() {
      const state = window.GameApp.state;
      const mode = state.gameMode;
      const statusTextId = mode === "ai" ? "ai-status-text" : "pvp-status-text";
      const statusTextContainer = document.getElementById(statusTextId);

      if (!statusTextContainer) return;

      if (!state.gameActive) {
        statusTextContainer.innerHTML = `<span class="ended">Game Over</span>`;
        return;
      }

      if (mode === "ai") {
        if (state.currentPlayer === state.playerSymbol) {
          statusTextContainer.innerHTML = `Your Turn <span class="indicator">${getSymbolHTML(state.playerSymbol)}</span>`;
        } else {
          statusTextContainer.innerHTML = `AI's Turn <span class="indicator">${getSymbolHTML(state.aiSymbol)}</span>`;
        }
      } else {
        // PvP
        statusTextContainer.innerHTML = `Player <span class="indicator">${getSymbolHTML(state.currentPlayer)}</span>'s Turn`;
      }
    },

    async handleCellClick(index) {
      const state = window.GameApp.state;

      // Ignore if game not active or cell occupied or if it is AI's turn
      if (!state.gameActive || state.board[index] !== "") return;
      if (state.gameMode === "ai" && state.currentPlayer !== state.playerSymbol) return;

      // Process Player Move
      this.executeMove(index);

      // If playing against AI, trigger AI logic
      if (state.gameActive && state.gameMode === "ai") {
        this.disableBoardInteraction(true);
        this.updateGameStatus();
        
        // Wait 600ms for realistic game delay
        setTimeout(() => {
          const aiMove = window.GameApp.AI.computeMove();
          if (aiMove !== -1) {
            this.executeMove(aiMove);
          }
          this.disableBoardInteraction(false);
        }, 750);
      }
    },

    executeMove(index) {
      const activePlayer = window.GameApp.state.currentPlayer;
      const mode = window.GameApp.state.gameMode;
      const moveResult = window.GameApp.Game.makeMove(index);

      if (!moveResult) return;

      // Update grid UI for this specific cell
      const boardContainerId = mode === "ai" ? "ai-board" : "pvp-board";
      const cell = document.querySelector(`#${boardContainerId} .game-cell[data-index="${index}"]`);
      if (cell) {
        cell.innerHTML = getSymbolHTML(activePlayer);
        cell.classList.add("filled");
        const symbol = cell.querySelector(".symbol-container");
        if (symbol) {
          symbol.classList.add("placed-pop");
        }
      }

      this.updateGameStatus();

      if (moveResult.status === "win") {
        // Highlight winning combo
        this.highlightWinningCells(boardContainerId, moveResult.combination);
        
        // Save to History
        let resultString = "Win";
        let opponent = "Player 2";

        if (mode === "ai") {
          opponent = `AI (${window.GameApp.state.settings.difficulty.toUpperCase()})`;
          resultString = moveResult.winner === window.GameApp.state.playerSymbol ? "Win" : "Loss";
        }

        window.GameApp.History.save({
          opponent: opponent,
          playerSymbol: mode === "ai" ? window.GameApp.state.playerSymbol : "X",
          result: resultString
        });

        // Trigger Popup Modal with delay
        setTimeout(() => {
          this.showResultModal(moveResult.status, moveResult.winner);
        }, 900);

      } else if (moveResult.status === "draw") {
        let opponent = "Player 2";
        if (mode === "ai") {
          opponent = `AI (${window.GameApp.state.settings.difficulty.toUpperCase()})`;
        }

        window.GameApp.History.save({
          opponent: opponent,
          playerSymbol: mode === "ai" ? window.GameApp.state.playerSymbol : "X",
          result: "Draw"
        });

        setTimeout(() => {
          this.showResultModal(moveResult.status);
        }, 900);
      }
    },

    disableBoardInteraction(disable) {
      const mode = window.GameApp.state.gameMode;
      const boardContainerId = mode === "ai" ? "ai-board" : "pvp-board";
      const boardContainer = document.getElementById(boardContainerId);
      if (boardContainer) {
        if (disable) {
          boardContainer.classList.add("disabled");
        } else {
          boardContainer.classList.remove("disabled");
        }
      }
    },

    highlightWinningCells(containerId, indices) {
      indices.forEach(index => {
        const cell = document.querySelector(`#${containerId} .game-cell[data-index="${index}"]`);
        if (cell) {
          cell.classList.add("winning-cell");
        }
      });
    },

    showResultModal(status, winner) {
      const modal = document.getElementById("result-modal");
      const title = document.getElementById("result-title");
      const sub = document.getElementById("result-sub");
      const animationWrapper = document.getElementById("result-animation");
      const mode = window.GameApp.state.gameMode;
      const playerSym = window.GameApp.state.playerSymbol;

      if (!modal) return;

      animationWrapper.innerHTML = "";
      modal.className = "modal-overlay"; // clear dynamic themes

      if (status === "win") {
        if (mode === "ai") {
          if (winner === playerSym) {
            modal.classList.add("win-theme");
            title.textContent = "Congratulations!";
            sub.textContent = "You defeated the AI!";
            animationWrapper.innerHTML = `
              <i class="fa-solid fa-trophy modal-icon-vibe success" aria-hidden="true"></i>
              <div class="confetti-effect"></div>
            `;
          } else {
            modal.classList.add("loss-theme");
            title.textContent = "Better Luck Next Time";
            sub.textContent = "The AI won the game!";
            animationWrapper.innerHTML = `
              <i class="fa-solid fa-heart-crack modal-icon-vibe danger" aria-hidden="true"></i>
            `;
          }
        } else {
          // PvP Win
          modal.classList.add("win-theme");
          title.textContent = "Match Complete!";
          sub.innerHTML = `Player ${getSymbolHTML(winner)} has Won the Game!`;
          animationWrapper.innerHTML = `
            <i class="fa-solid fa-crown modal-icon-vibe success" aria-hidden="true"></i>
          `;
        }
      } else {
        // Draw
        modal.classList.add("draw-theme");
        title.textContent = "It's a Draw!";
        sub.textContent = "Both players fought well!";
        animationWrapper.innerHTML = `
          <i class="fa-solid fa-handshake modal-icon-vibe draw" aria-hidden="true"></i>
        `;
      }

      modal.classList.add("active");
    },

    closeResultModal() {
      const modal = document.getElementById("result-modal");
      if (modal) {
        modal.classList.remove("active");
      }
    },

    renderHistory() {
      const historyTableBody = document.getElementById("history-table-body");
      const noHistoryMsg = document.getElementById("no-history-msg");
      const historyStats = document.getElementById("history-stats");

      if (!historyTableBody) return;

      const history = window.GameApp.History.load();
      const stats = window.GameApp.History.getStats();

      // Render stats card
      if (historyStats) {
        historyStats.innerHTML = `
          <div class="stat-card win">
            <span class="stat-num">${stats.wins}</span>
            <span class="stat-lbl">Wins</span>
          </div>
          <div class="stat-card loss">
            <span class="stat-num">${stats.losses}</span>
            <span class="stat-lbl">Losses</span>
          </div>
          <div class="stat-card draw">
            <span class="stat-num">${stats.draws}</span>
            <span class="stat-lbl">Draws</span>
          </div>
          <div class="stat-card total">
            <span class="stat-num">${stats.total}</span>
            <span class="stat-lbl">Total Matches</span>
          </div>
        `;
      }

      if (history.length === 0) {
        historyTableBody.innerHTML = "";
        if (noHistoryMsg) noHistoryMsg.style.display = "block";
        return;
      }

      if (noHistoryMsg) noHistoryMsg.style.display = "none";

      historyTableBody.innerHTML = history.map(row => {
        let outcomeClass = "outcome-draw";
        if (row.result === "Win") outcomeClass = "outcome-win";
        else if (row.result === "Loss") outcomeClass = "outcome-loss";

        return `
          <tr>
            <td>${row.date}</td>
            <td>${row.opponent}</td>
            <td><div style="display:inline-block; vertical-align:middle; width:22px; height:22px;">${getSymbolHTML(row.playerSymbol)}</div></td>
            <td><span class="outcome-badge ${outcomeClass}">${row.result}</span></td>
          </tr>
        `;
      }).join("");
    },

    renderSettings() {
      const emailEl = document.getElementById("settings-user-email");
      const nameEl = document.getElementById("settings-user-name");
      const user = window.GameApp.state.currentUser;

      if (user) {
        if (emailEl) emailEl.textContent = user.email;
        if (nameEl) nameEl.textContent = user.name;
      }
    }
  };
})();
