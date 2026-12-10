"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type Mode = "login" | "signup";

export default function AuthForm({ mode }: { mode: Mode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isLogin = mode === "login";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "משהו השתבש, נסה שוב");
        return;
      }
      // Full reload so the server sees the new session cookie
      window.location.href = "/";
    } catch {
      setError("אין חיבור לשרת, נסה שוב");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container narrow">
      <h1>{isLogin ? "התחברות" : "הרשמה"}</h1>

      <form onSubmit={submit} className="card form">
        {error && <p className="error">{error}</p>}

        <label>
          מייל
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            dir="ltr"
            required
          />
        </label>

        <label>
          סיסמה
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? "current-password" : "new-password"}
            minLength={isLogin ? undefined : 8}
            dir="ltr"
            required
          />
          {!isLogin && <span className="muted small">לפחות 8 תווים</span>}
        </label>

        <button type="submit" className="primary" disabled={busy}>
          {busy ? "רגע…" : isLogin ? "התחבר" : "הירשם"}
        </button>

        {isLogin && (
          <Link href="/forgot-password" className="link">
            שכחתי סיסמה
          </Link>
        )}
      </form>

      <p className="muted center">
        {isLogin ? (
          <>
            אין לך משתמש? <Link href="/signup" className="link">להרשמה</Link>
          </>
        ) : (
          <>
            כבר רשום? <Link href="/login" className="link">להתחברות</Link>
          </>
        )}
      </p>
    </main>
  );
}