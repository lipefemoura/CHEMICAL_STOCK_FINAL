import React, { createContext, useContext, useCallback, useState } from "react";

const AuthContext = createContext(null);

function readAuthFromStorage() {
  return {
    token: localStorage.getItem("token"),
    tokenExp: localStorage.getItem("tokenExp"),
    nome: localStorage.getItem("nome"),
    role: localStorage.getItem("role"),
  };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuthFromStorage);

  const login = useCallback((data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("nome", data.nome);
    if (data.exp) localStorage.setItem("tokenExp", data.exp);
    if (data.role) localStorage.setItem("role", data.role);

    setAuth({
      token: data.token,
      nome: data.nome,
      tokenExp: data.exp ?? null,
      role: data.role ?? null,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExp");
    localStorage.removeItem("nome");
    localStorage.removeItem("role");
    setAuth({ token: null, tokenExp: null, nome: null, role: null });
  }, []);

  const isAuthenticated =
    !!auth.token && !!auth.tokenExp && Date.now() <= Number(auth.tokenExp);

  const value = { ...auth, isAuthenticated, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth precisa ser usado dentro de um AuthProvider");
  }
  return ctx;
}
