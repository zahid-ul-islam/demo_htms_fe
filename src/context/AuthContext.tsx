// src/context/AuthContext.tsx

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import api, { BASE_URL } from "../config/api";
import authStorage, {
  AuthUser,
  ImpersonationData,
} from "../config/authStorage";
import { UserType } from "../types/UserType";

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  email: string;
  password: string;
  name: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  // Impersonation
  impersonateHotelAdmin: (hotelId: string, hotelName: string) => void;
  exitImpersonation: () => void;
  isImpersonating: boolean;
  impersonationData: ImpersonationData | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Normalize backend role strings to our UserType enum values
const normalizeUserType = (t?: string): string => {
  switch (t) {
    case "hotel-admin":
      return UserType.ADMIN;
    case "staff":
      return UserType.HOTEL_STAFF;
    case "management":
      return UserType.HOTEL_MANAGEMENT;
    case "super-admin":
      return UserType.SUPER_ADMIN;
    case "customer":
      return UserType.CUSTOMER;
    case "user":
      return UserType.USER;
    default:
      return t || UserType.USER;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(authStorage.getUser());
  const [loading, setLoading] = useState<boolean>(false);
  const [impersonationData, setImpersonationData] =
    useState<ImpersonationData | null>(authStorage.getImpersonation());

  useEffect(() => {
    // Wipe any legacy localStorage tokens from before the migration
    authStorage.migrateLegacyStorage();

    // On mount, if no access token exists, clear user state
    const existing = authStorage.getAccessToken();
    if (!existing) {
      setUser(null);
    }
  }, []);

  const login = useCallback(async ({ email, password }: LoginPayload) => {
    setLoading(true);
    try {
      const { data } = await api.post(`${BASE_URL}/auth/login`, {
        email,
        password,
      });
      const payload = data?.data || data;
      const access = payload?.access_token;
      const userObj = payload?.user as AuthUser;
      if (!access || !userObj) {
        throw new Error("Invalid login response");
      }

      const normalizedUser: AuthUser = {
        ...userObj,
        type: normalizeUserType(userObj.type),
      };
      authStorage.saveAccessToken(access);
      authStorage.saveUser(normalizedUser);
      // Clear any existing impersonation on new login
      authStorage.clearImpersonation();
      setImpersonationData(null);
      setUser(normalizedUser);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async ({ email, password, name }: RegisterPayload) => {
    setLoading(true);
    try {
      await api.post(`${BASE_URL}/users/super-admin`, {
        email,
        password,
        name,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authStorage.clear();
    setUser(null);
    setImpersonationData(null);
  }, []);

  const impersonateHotelAdmin = useCallback((hotelId: string, hotelName: string) => {
    setUser((currentUser) => {
      if (!currentUser) return null;
      // Save original user
      const data: ImpersonationData = {
        originalUser: { ...currentUser },
        hotelId,
        hotelName,
      };
      authStorage.saveImpersonation(data);
      setImpersonationData(data);

      // Switch user to hotel-management type with this hotel's ID
      const impersonatedUser: AuthUser = {
        ...currentUser,
        type: UserType.HOTEL_MANAGEMENT,
        hotelId,
      };
      authStorage.saveUser(impersonatedUser);
      return impersonatedUser;
    });
  }, []);

  const exitImpersonation = useCallback(() => {
    const impData = authStorage.getImpersonation();
    if (impData) {
      // Restore original user
      authStorage.saveUser(impData.originalUser);
      setUser(impData.originalUser);
    }
    authStorage.clearImpersonation();
    setImpersonationData(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!authStorage.getAccessToken(),
      loading,
      login,
      register,
      logout,
      impersonateHotelAdmin,
      exitImpersonation,
      isImpersonating: !!impersonationData,
      impersonationData,
    }),
    [user, loading, impersonationData, login, register, logout, impersonateHotelAdmin, exitImpersonation],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
