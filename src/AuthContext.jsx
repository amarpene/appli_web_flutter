import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const SESSION_KEY = "sessionUser";
const ACCOUNTS_KEY = "eshopAccounts";

function getStoredAccounts() {
  const raw = window.localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts) {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = window.localStorage.getItem(SESSION_KEY);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        window.localStorage.removeItem(SESSION_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  }, [user]);

  async function loginWithCredentials({ username, password }) {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      throw new Error("Nom d'utilisateur et mot de passe requis.");
    }

    const accounts = getStoredAccounts();
    const localAccount = accounts.find(
      (account) =>
        account.username === trimmedUsername &&
        account.password === trimmedPassword
    );

    try {
      await fetch("https://fakestoreapi.com/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: trimmedUsername,
          password: trimmedPassword,
        }),
      });
    } catch {
      // Le login local permet de rester opérationnel même si l'API est indisponible.
    }

    if (!localAccount) {
      throw new Error("Compte introuvable. Créez un compte avant de vous connecter.");
    }

    setUser({
      username: localAccount.username,
      email: localAccount.email,
    });
  }

  async function register({ username, password, email }) {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername || !trimmedPassword || !trimmedEmail) {
      throw new Error("Tous les champs sont obligatoires.");
    }

    const accounts = getStoredAccounts();
    const alreadyExists = accounts.some(
      (account) => account.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (alreadyExists) {
      throw new Error("Ce nom d'utilisateur existe déjà.");
    }

    try {
      await fetch("https://fakestoreapi.com/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          username: trimmedUsername,
          password: trimmedPassword,
          name: {
            firstname: trimmedUsername,
            lastname: "User",
          },
        }),
      });
    } catch {
      // Le compte local est conservé même en cas d'échec de création distant.
    }

    const newAccount = {
      username: trimmedUsername,
      password: trimmedPassword,
      email: trimmedEmail,
    };

    const updatedAccounts = [...accounts, newAccount];
    saveStoredAccounts(updatedAccounts);

    setUser({
      username: newAccount.username,
      email: newAccount.email,
    });
  }

  function login(userInfo) {
    setUser(userInfo);
  }

  function logout() {
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    loginWithCredentials,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

