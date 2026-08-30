// Authentication and User State Management
window.GameApp = window.GameApp || {};

window.GameApp.Auth = (function () {
  const USERS_KEY = "ttt_users";
  const SESSION_KEY = "ttt_session";

  // Simple async SHA-256 hash helper for secure storage simulation
  async function hashPassword(password) {
    const msgBuffer = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  function getUsers() {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : {};
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  return {
    async register(name, email, password, confirmPassword) {
      // Validations
      if (!name || name.trim() === "") {
        throw new Error("Full name is required.");
      }
      if (!email || email.trim() === "") {
        throw new Error("Email or username is required.");
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isEmail = email.includes("@");
      if (isEmail && !emailRegex.test(email.trim().toLowerCase())) {
        throw new Error("Please enter a valid email address.");
      }

      if (!password || password.length < 6) {
        throw new Error("Password must be at least 6 characters long.");
      }
      if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
      }

      const users = getUsers();
      const normalizedEmail = email.trim().toLowerCase();

      if (users[normalizedEmail]) {
        throw new Error("An account with this email/username already exists.");
      }

      const hashedPassword = await hashPassword(password);
      users[normalizedEmail] = {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        createdAt: new Date().toISOString()
      };

      saveUsers(users);
      return { success: true, message: "Registration successful! You can now log in." };
    },

    async login(email, password) {
      if (!email || email.trim() === "") {
        throw new Error("Email or username is required.");
      }
      if (!password) {
        throw new Error("Password is required.");
      }

      const users = getUsers();
      const normalizedEmail = email.trim().toLowerCase();
      const user = users[normalizedEmail];

      if (!user) {
        throw new Error("Invalid email/username or password.");
      }

      const hashedPassword = await hashPassword(password);
      if (user.password !== hashedPassword) {
        throw new Error("Invalid email/username or password.");
      }

      // Store session
      localStorage.setItem(SESSION_KEY, JSON.stringify({ email: normalizedEmail, name: user.name }));
      window.GameApp.state.currentUser = { email: normalizedEmail, name: user.name };
      
      return { success: true, name: user.name };
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
      window.GameApp.state.currentUser = null;
      window.GameApp.state.board = Array(9).fill("");
      window.GameApp.state.gameActive = false;
      return true;
    },

    checkSession() {
      const session = localStorage.getItem(SESSION_KEY);
      if (session) {
        try {
          const userData = JSON.parse(session);
          window.GameApp.state.currentUser = userData;
          return userData;
        } catch (e) {
          localStorage.removeItem(SESSION_KEY);
        }
      }
      return null;
    }
  };
})();
