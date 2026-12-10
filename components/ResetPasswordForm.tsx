"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("הסיסמאות לא זהות");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "משהו השתבש, נסה שוב");
        return;
      }
      window.location.href = "/";
    } catch {
      setError("אין חיבור לשרת, נסה שוב");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container narrow">
      <h1>בחירת סיסמה חדשה</h1>
      <form onSubmit={submit} className="card form">
        {error && <p className="error">{error}</p>}
        <label>
          סיסמה חדשה
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            dir="ltr"
            required
          />
          <span className="muted small">לפחות 8 תווים</span>
        </label>
        <label>
          אימות סיסמה
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            dir="ltr"
            required
          />
        </label>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? "שומר…" : "שמור סיסמה והתחבר"}
        </button>
      </form>
      <p className="muted center">
        <Link href="/forgot-password" className="link">בקש קישור חדש</Link>
      </p>
    </main>
  );
}