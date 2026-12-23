// src/config/authStorage.ts
//
// SECURITY: All auth data uses sessionStorage instead of localStorage.
// sessionStorage is scoped to a single browser tab and automatically
// clears when the tab/browser is closed. This is significantly more
// secure than localStorage which persists indefinitely and is shared
// across all tabs.

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  type?: string;
  hotelId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ImpersonationData {
  originalUser: AuthUser;
  hotelId: string;
  hotelName: string;
}

// ─── Storage keys (sessionStorage only) ────────────────────────────────────
const ACCESS_TOKEN_KEY = "access_token";
const USER_KEY = "auth_user";
const IMPERSONATION_KEY = "impersonation_data";

export const authStorage = {
  // ── Access Token ───────────────────────────────────────────────────────
  getAccessToken(): string | null {
    return sessionStorage.getItem(ACCESS_TOKEN_KEY);
  },

  // ── User ───────────────────────────────────────────────────────────────
  getUser(): AuthUser | null {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  // ── Save ───────────────────────────────────────────────────────────────
  saveAccessToken(accessToken: string) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  },

  saveUser(user: AuthUser) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  // ── Clear (logout) ────────────────────────────────────────────────────
  clear() {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(IMPERSONATION_KEY);
  },

  // ── Impersonation methods ─────────────────────────────────────────────
  saveImpersonation(data: ImpersonationData) {
    sessionStorage.setItem(IMPERSONATION_KEY, JSON.stringify(data));
  },
  getImpersonation(): ImpersonationData | null {
    const raw = sessionStorage.getItem(IMPERSONATION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ImpersonationData;
    } catch {
      return null;
    }
  },
  clearImpersonation() {
    sessionStorage.removeItem(IMPERSONATION_KEY);
  },
  isImpersonating(): boolean {
    return !!sessionStorage.getItem(IMPERSONATION_KEY);
  },

  // ── Migration: wipe any legacy localStorage tokens on load ────────────
  migrateLegacyStorage() {
    const legacyKeys = ["access_token", "refresh_token", "auth_user", "impersonation_data"];
    legacyKeys.forEach((key) => localStorage.removeItem(key));
  },
};

export default authStorage;
