import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { login as apiLogin, exitImpersonation as apiExitImpersonation, getApiError } from "../api";

export interface AuthUser {
  email: string;
  role: string;
  permissions: string[];
  impersonated_by?: string;
  isImpersonated?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  startImpersonation: (token: string) => void;
  stopImpersonation: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>(null!);

export function decodeToken(token: string): AuthUser | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (Date.now() / 1000 > payload.exp) return null;
    return {
      email: payload.sub,
      role: payload.role,
      permissions: payload.permissions ?? [],
      impersonated_by: payload.impersonated_by,
      isImpersonated: !!payload.impersonated_by,
    };
  } catch {
    return null;
  }
}

/** Legge il token da localStorage e verifica che non sia scaduto. */
export function isTokenValid(): boolean {
  const token = localStorage.getItem("token");
  return !!token && decodeToken(token) !== null;
}

export function hasPermission(user: AuthUser | null, resource: string, action: string): boolean {
  if (!user) return false;
  if (user.role === "superadmin") return true;
  return user.permissions.includes(`${resource}:${action}`);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = localStorage.getItem("token");
    return token ? decodeToken(token) : null;
  });

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("original_token");
    setUser(null);
    window.location.assign("/login");
  }, []);

  // Intercetta 401 dall'interceptor axios
  useEffect(() => {
    window.addEventListener("auth:logout", logout);
    return () => window.removeEventListener("auth:logout", logout);
  }, [logout]);

  // Controlli proattivi di scadenza:
  useEffect(() => {
    if (!user) return;

    const check = () => {
      if (!isTokenValid()) logout();
    };

    const id = setInterval(check, 30_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("storage", check);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("storage", check);
    };
  }, [user, logout]);

  const login = async (email: string, password: string) => {
    const { access_token } = await apiLogin(email, password);
    const decoded = decodeToken(access_token);
    if (!decoded) throw new Error("Invalid token received");
    localStorage.setItem("token", access_token);
    localStorage.removeItem("original_token");
    setUser(decoded);
  };

  const startImpersonation = (impersonationToken: string) => {
    const currentToken = localStorage.getItem("token");
    if (currentToken && !localStorage.getItem("original_token")) {
      localStorage.setItem("original_token", currentToken);
    }
    const decoded = decodeToken(impersonationToken);
    if (!decoded) throw new Error("Invalid impersonation token");
    localStorage.setItem("token", impersonationToken);
    setUser(decoded);
  };

  const stopImpersonation = async () => {
    try {
      await apiExitImpersonation();
    } catch {
      // best effort
    }
    const originalToken = localStorage.getItem("original_token");
    if (originalToken && decodeToken(originalToken)) {
      localStorage.setItem("token", originalToken);
      localStorage.removeItem("original_token");
      setUser(decodeToken(originalToken));
    } else {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, startImpersonation, stopImpersonation }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export { getApiError };
