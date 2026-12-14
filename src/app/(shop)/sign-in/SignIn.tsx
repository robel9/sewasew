"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/types";
import ProductArt from "@/components/ProductArt";

// Only same-site paths are accepted as a return address.
const safeNext = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "");

export default function SignIn() {
  const { ready, user, users, signIn, signUp, signOut } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<"in" | "up">(params.get("mode") === "up" ? "up" : "in");
  const [f, setF] = useState({ name: "", email: "", password: "", phone: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const error = mode === "in" ? await signIn(f.email, f.password) : await signUp(f);
    setBusy(false);
    if (error) return setErr(error);
    router.push(next || "/account");
  }

  const art = (
    <div className="art">
      <ProductArt garment="kemis" fabric="#F4ECDD" band="#B8862E" backdrop="#B9B0A3" scale={0.66} label="Sewasew kemis" />
    </div>
  );

  if (!ready) return <div className="auth">{art}<div className="form-side"><div>Loading…</div></div></div>;

  if (user) {
    return (
      <div className="auth">
        {art}
        <div className="form-side">
          <div>
            <span className="eyebrow">Signed in</span>
            <h1 style={{ fontSize: 40 }}>Hello, {user.name.split(" ")[0]}</h1>
            <p className="muted">You are signed in as {user.email} ({ROLE_LABEL[user.role]}).</p>
            <div style={{ display: "grid", gap: 10, marginTop: 24 }}>
              <Link href={next || "/account"} className="btn">Continue</Link>
              <button className="btn btn-outline" onClick={() => signOut()}>Sign out</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const first = users.length === 0;

  return (
    <div className="auth">
      {art}
      <div className="form-side">
        <div>
          <div className="tabs-line" role="tablist">
            <button role="tab" aria-selected={mode === "in"} className={mode === "in" ? "on" : ""} onClick={() => { setMode("in"); setErr(""); }}>Sign in</button>
            <button role="tab" aria-selected={mode === "up"} className={mode === "up" ? "on" : ""} onClick={() => { setMode("up"); setErr(""); }}>Create account</button>
          </div>
          <h1 style={{ fontSize: 40 }}>{mode === "in" ? "Welcome back" : "Create your account"}</h1>
          <p className="muted small" style={{ marginBottom: 28 }}>
            {mode === "in" ? "Sign in to see your orders, designs and wishlist." : "Keep your orders, designs, delivery tracking and wishlist in one place."}
          </p>
          <form onSubmit={submit} noValidate>
            {mode === "up" && (
              <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" required autoComplete="name" value={f.name} onChange={set("name")} /></div>
            )}
            <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></div>
            {mode === "up" && (
              <div className="field"><label htmlFor="phone">Phone or WhatsApp (optional)</label><input id="phone" className="input" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
            )}
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" className="input" type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} value={f.password} onChange={set("password")} />
              {mode === "up" && <span className="hint">At least 8 characters.</span>}
            </div>
            {err && <p className="notice red" role="alert">{err}</p>}
            <button className="btn btn-block" disabled={busy}>{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
          </form>
          <p className="demo-note" style={{ marginTop: 28 }}>
            Accounts are saved in this browser for now (no database yet), so sign in on the same device you signed up on.
            {first && mode === "up" && <> The first account created on this device becomes its <b>super admin</b>.</>}
          </p>
        </div>
      </div>
    </div>
  );
}
