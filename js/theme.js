// Theme Management (Light and Dark Themes)
window.GameApp = window.GameApp || {};

window.GameApp.Theme = (function () {
  const THEME_KEY = "ttt_theme";

  return {
    init() {
      // Default to dark mode for gaming feel, or check local storage
      const savedTheme = localStorage.getItem(THEME_KEY);
      const theme = savedTheme || "dark";
      this.apply(theme);
    },

    toggle() {
      const current = window.GameApp.state.theme;
      const next = current === "dark" ? "light" : "dark";
      this.apply(next);
      return next;
    },

    apply(theme) {
      window.GameApp.state.theme = theme;
      localStorage.setItem(THEME_KEY, theme);
      
      // Update HTML attribute
      document.documentElement.setAttribute("data-theme", theme);
      
      // Update theme toggle icons if they exist in UI
      const body = document.body;
      if (theme === "dark") {
        body.classList.remove("light-mode");
        body.classList.add("dark-mode");
      } else {
        body.classList.remove("dark-mode");
        body.classList.add("light-mode");
      }
    }
  };
})();
