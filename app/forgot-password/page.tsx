"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setSent(true);
    } catch {
      setError("לא הצלחנו לשלוח, נסה שוב");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container narrow">
      <h1>איפוס סיסמה</h1>

      {sent ? (
        <div className="card form">
          <p>אם המייל רשום אצלנו, שלחנו אליו קישור לאיפוס הסיסמה. הקישור תקף לשעה.</p>
          <p className="muted small">לא רואה את המייל? כדאי לבדוק גם בתיקיית הספאם.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="card form">
          {error && <p className="error">{error}</p>}
          <label>
            המייל שאיתו נרשמת
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              dir="ltr"
              required
            />
          </label>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? "שולח…" : "שלח לי קישור לאיפוס"}
          </button>
        </form>
      )}

      <p className="muted center">
        <Link href="/login" className="link">חזרה להתחברות</Link>
      </p>
    </main>
  );
}