"use client";
import { createContext, useCallback, useContext, useMemo } from "react";
import { usePersisted } from "./persist";
import type { Address, Role, User } from "./types";

// Browser-local accounts (no database yet). Passwords are salted and hashed
// with SHA-256 before they are stored, but everything stays on this device:
// this is a working demo of sign-in and roles, not server-side security.
// The first account created in a browser becomes its super admin.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hash(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const randomId = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n))).map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, n);

export type PublicUser = Omit<User, "salt" | "passHash">;
const strip = ({ salt: _s, passHash: _p, ...u }: User): PublicUser => u;

interface AuthState {
  ready: boolean;
  user: PublicUser | null;
  users: PublicUser[];
  isAdmin: boolean;
  isSuper: boolean;
  signUp: (d: { name: string; email: string; password: string; phone?: string }) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => void;
  updateProfile: (d: { name?: string; phone?: string; address?: Address }) => void;
  changePassword: (current: string, next: string) => Promise<string | null>;
  createUser: (d: { name: string; email: string; password: string; role: Role }) => Promise<string | null>;
  setRole: (id: string, role: Role) => string | null;
  setDisabled: (id: string, disabled: boolean) => string | null;
  removeUser: (id: string) => string | null;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers, usersReady] = usePersisted<User[]>("sw-users", []);
  const [session, setSession, sessionReady] = usePersisted<string | null>("sw-session", null);
  const ready = usersReady && sessionReady;

  const current = users.find((u) => u.id === session && !u.disabled) ?? null;
  const isSuper = current?.role === "superadmin";
  const isAdmin = isSuper || current?.role === "admin";
  const supers = users.filter((u) => u.role === "superadmin" && !u.disabled);

  const findByEmail = useCallback((email: string) => users.find((u) => u.email === email.trim().toLowerCase()), [users]);

  const validate = (name: string, email: string, password: string) => {
    if (name.trim().length < 2) return "Please enter your name.";
    if (!EMAIL_RE.test(email.trim())) return "Please enter a valid email address.";
    if (password.length < 8) return "Use at least 8 characters for your password.";
    if (findByEmail(email)) return "An account with this email already exists. Try signing in.";
    return null;
  };

  const make = async (d: { name: string; email: string; password: string; phone?: string }, role: Role): Promise<User> => {
    const salt = randomId(16);
    return {
      id: `u_${randomId(10)}`,
      name: d.name.trim().slice(0, 80),
      email: d.email.trim().toLowerCase().slice(0, 120),
      phone: (d.phone ?? "").trim().slice(0, 30),
      role,
      salt,
      passHash: await hash(d.password, salt),
      createdAt: new Date().toISOString(),
    };
  };

  const guardOthers = (id: string): string | null => {
    if (!isSuper) return "Only a super admin can manage accounts.";
    if (!users.some((u) => u.id === id)) return "Account not found.";
    return null;
  };
  const lastSuper = (id: string) => supers.length === 1 && supers[0].id === id;

  const value = useMemo<AuthState>(
    () => ({
      ready,
      user: current ? strip(current) : null,
      users: users.map(strip),
      isAdmin,
      isSuper,
      async signUp(d) {
        const err = validate(d.name, d.email, d.password);
        if (err) return err;
        const u = await make(d, users.length === 0 ? "superadmin" : "customer");
        setUsers((us) => [...us, u]);
        setSession(u.id);
        return null;
      },
      async signIn(email, password) {
        const u = findByEmail(email);
        if (!u || (await hash(password, u.salt)) !== u.passHash) return "Email or password is not correct.";
        if (u.disabled) return "This account has been disabled. Please contact Sewasew.";
        setSession(u.id);
        return null;
      },
      signOut() {
        setSession(null);
      },
      updateProfile(d) {
        if (!current) return;
        setUsers((us) => us.map((u) => (u.id === current.id ? {
          ...u,
          name: d.name !== undefined ? d.name.trim().slice(0, 80) || u.name : u.name,
          phone: d.phone !== undefined ? d.phone.trim().slice(0, 30) : u.phone,
          address: d.address ?? u.address,
        } : u)));
      },
      async changePassword(cur, next) {
        if (!current) return "Please sign in again.";
        if ((await hash(cur, current.salt)) !== current.passHash) return "Your current password is not correct.";
        if (next.length < 8) return "Use at least 8 characters for your new password.";
        const salt = randomId(16);
        const passHash = await hash(next, salt);
        setUsers((us) => us.map((u) => (u.id === current.id ? { ...u, salt, passHash } : u)));
        return null;
      },
      async createUser(d) {
        if (!isSuper) return "Only a super admin can create staff accounts.";
        const err = validate(d.name, d.email, d.password);
        if (err) return err;
        const u = await make(d, d.role);
        setUsers((us) => [...us, u]);
        return null;
      },
      setRole(id, role) {
        const e = guardOthers(id);
        if (e) return e;
        if (role !== "superadmin" && lastSuper(id)) return "There must be at least one super admin. Promote someone else first.";
        setUsers((us) => us.map((u) => (u.id === id ? { ...u, role } : u)));
        return null;
      },
      setDisabled(id, disabled) {
        const e = guardOthers(id);
        if (e) return e;
        if (id === current?.id) return "You cannot disable your own account.";
        if (disabled && lastSuper(id)) return "You cannot disable the last super admin.";
        setUsers((us) => us.map((u) => (u.id === id ? { ...u, disabled } : u)));
        return null;
      },
      removeUser(id) {
        const e = guardOthers(id);
        if (e) return e;
        if (id === current?.id) return "You cannot delete your own account here.";
        if (lastSuper(id)) return "You cannot delete the last super admin.";
        setUsers((us) => us.filter((u) => u.id !== id));
        return null;
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, users, current, isAdmin, isSuper, setUsers, setSession]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const a = useContext(Ctx);
  if (!a) throw new Error("useAuth outside AuthProvider");
  return a;
}
