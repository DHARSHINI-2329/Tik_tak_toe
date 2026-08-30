// Main Application Bootstrapper
document.addEventListener("DOMContentLoaded", () => {
  if (window.GameApp && window.GameApp.UI) {
    window.GameApp.UI.init();
  } else {
    console.error("GameApp UI module is missing or not loaded correctly.");
  }
});
