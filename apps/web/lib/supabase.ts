const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const TOKEN_KEY = "phuhai_oil_access_token";
const USER_KEY = "phuhai_oil_user";

export interface LocalAuthUser {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: string;
  organizationId: string;
}

export interface LocalSession {
  access_token: string;
  user: LocalAuthUser;
}

type AuthChangeCallback = (event: string, session: LocalSession | null) => void;
const listeners = new Set<AuthChangeCallback>();

function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(window.atob(padded));
    if (typeof payload.exp === "number" && payload.exp <= Math.floor(Date.now() / 1000) + 15) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function readStoredSession(): LocalSession | null {
  if (typeof window === "undefined") return null;
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    const rawUser = window.localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return null;
    if (isJwtExpired(token)) {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
      return null;
    }
    const user = JSON.parse(rawUser) as LocalAuthUser;
    return { access_token: token, user };
  } catch {
    return null;
  }
}

function writeStoredSession(session: LocalSession | null) {
  if (typeof window === "undefined") return;
  if (!session) {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } else {
    window.localStorage.setItem(TOKEN_KEY, session.access_token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  }
  listeners.forEach((cb) => cb(session ? "SIGNED_IN" : "SIGNED_OUT", session));
}

export const supabase = {
  auth: {
    async signInWithPassword(params: { email: string; password: string; options?: unknown }) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: params.email, password: params.password })
        });
        const body = await res.json().catch(() => null);
        if (!res.ok || !body?.accessToken) {
          return {
            data: { session: null, user: null },
            error: { status: res.status, message: body?.message || "Invalid credentials" }
          };
        }
        const session: LocalSession = {
          access_token: body.accessToken,
          user: body.user
        };
        writeStoredSession(session);
        return { data: { session, user: body.user }, error: null };
      } catch (err: any) {
        return {
          data: { session: null, user: null },
          error: { status: 500, message: err?.message || "Network error" }
        };
      }
    },

    async getSession() {
      return { data: { session: readStoredSession() }, error: null };
    },

    async getUser() {
      const session = readStoredSession();
      return { data: { user: session?.user ?? null }, error: null };
    },

    async signOut() {
      writeStoredSession(null);
      return { error: null };
    },

    async updateUser(params: { password?: string }) {
      const session = readStoredSession();
      if (!session) {
        return { data: { user: null }, error: { message: "Chưa đăng nhập." } };
      }
      const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ newPassword: params.password })
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { data: { user: null }, error: { message: body?.message || "Không thể đổi mật khẩu." } };
      }
      return { data: { user: session.user }, error: null };
    },

    onAuthStateChange(callback: AuthChangeCallback) {
      listeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              listeners.delete(callback);
            }
          }
        }
      };
    },

    mfa: {
      async getAuthenticatorAssuranceLevel() {
        return { data: { currentLevel: "aal1", nextLevel: "aal1" }, error: null };
      },
      async listFactors() {
        return { data: { totp: [] as any[], all: [] as any[] }, error: null };
      },
      async enroll(_opts: any) {
        return { data: null as any, error: { message: "Chế độ Local SQLite dùng đăng nhập JWT nội bộ." } };
      },
      async challengeAndVerify(_opts: any) {
        return { data: null as any, error: null as { message: string } | null };
      },
      async unenroll(_opts: any) {
        return { data: null as any, error: null as { message: string } | null };
      }
    }
  }
};

export async function getAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  return readStoredSession()?.access_token ?? null;
}
