import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  apiRequest,
  restoreAuthSession,
  setAuthTokens,
  setTokenPersistenceHandler,
  type AuthUser,
  type AuthTokens,
} from "../services/api";

const AUTH_STORAGE_KEY = "inventorypro.auth";

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (
    name: string,
    username: string,
    password: string,
    requestedRole: "manager" | "salesman",
  ) => Promise<string>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

type LoginResponse = {
  success: boolean;
  data: {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
  };
};

type RegisterResponse = {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
};

type CurrentUserResponse = {
  success: boolean;
  data: {
    user: AuthUser;
  };
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setTokenPersistenceHandler(async (tokens: AuthTokens | null) => {
      if (tokens) {
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(tokens));
      } else {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      }
    });

    async function restoreSession() {
      try {
        const saved = await AsyncStorage.getItem(AUTH_STORAGE_KEY);

        if (!saved) return;

        const tokens = JSON.parse(saved) as AuthTokens;

        if (!tokens.refreshToken) return;

        const restored = await restoreAuthSession(tokens.refreshToken);

        if (!restored) return;

        const response = await apiRequest<CurrentUserResponse>("/auth/me");

        if (active) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
        await setAuthTokens(null);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  async function login(username: string, password: string) {
    const response = await apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    await setAuthTokens({
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
    });

    setUser(response.data.user);
  }

  async function register(
    name: string,
    username: string,
    password: string,
    requestedRole: "manager" | "salesman",
  ): Promise<string> {
    const response = await apiRequest<RegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        username,
        password,
        requestedRole,
      }),
    });

    return response.message;
  }

  async function logout() {
    try {
      const saved = await AsyncStorage.getItem(AUTH_STORAGE_KEY);

      if (saved) {
        const tokens = JSON.parse(saved) as AuthTokens;

        await apiRequest("/auth/logout", {
          method: "POST",
          body: JSON.stringify({
            refreshToken: tokens.refreshToken,
          }),
        });
      }
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      await setAuthTokens(null);
      setUser(null);
    }
  }

  async function refreshUser() {
    const response = await apiRequest<CurrentUserResponse>("/auth/me");
    setUser(response.data.user);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
