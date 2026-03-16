import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getToken, removeToken, setToken } from "../../utils/authStorage";
import { decodeJwt, isTokenExpired } from "../../utils/jwt";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => {
    const saved = getToken();
    if (!saved) return null;
    const decoded = decodeJwt(saved);
    if (!decoded) return null;
    return { sub: decoded.sub, role: decoded.role };
  });

  useEffect(() => {
    if (!token) return;
    if (isTokenExpired(token)) {
      handleLogout();
    }
  }, [token]);

  const handleLogin = (jwt) => {
    setToken(jwt);
    setTokenState(jwt);
    const decoded = decodeJwt(jwt);
    if (decoded) {
      setUser({ sub: decoded.sub, role: decoded.role });
    } else {
      setUser(null);
    }
  };

  const handleLogout = () => {
    removeToken();
    setTokenState(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user && !isTokenExpired(token)),
      login: handleLogin,
      logout: handleLogout,
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

