"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Todo = { id: string; text: string; createdAt: string; deletedAt: string | null };
type View = "active" | "trash";

const TRASH_HOURS = 48; // keep in sync with lib/todos.ts

function hoursLeft(deletedAt: string) {
  const ms = new Date(deletedAt).getTime() + TRASH_HOURS * 3600_000 - Date.now();
  return Math.max(0, Math.ceil(ms / 3600_000));
}

export default function TodoApp({ email }: { email: string }) {
  const [view, setView] = useState<View>("active");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  /** fetch() wrapper: sends to /login if the session expired, throws on other errors. */
  const api = useCallback(async (url: string, init?: RequestInit) => {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    if (res.status === 401) {
      window.location.href = "/login";
      throw new Error("unauthorized");
    }
    if (!res.ok) throw new Error();
    return res.status === 204 ? null : res.json();
  }, []);

  // Load the list whenever the tab changes
  useEffect(() => {
    setLoading(true);
    setError(null);
    setAdding(false);
    setEditingId(null);
    api(view === "trash" ? "/api/todos?view=trash" : "/api/todos")
      .then(setTodos)
      .catch(() => setError("לא הצלחנו לטעון את המשימות"))
      .finally(() => setLoading(false));
  }, [view, api]);

  async function run(action: () => Promise<void>, failMessage: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch {
      setError(failMessage);
    } finally {
      setBusy(false);
    }
  }

  function addTodo(e: FormEvent) {
    e.preventDefault();
    if (!newText.trim()) return;
    run(async () => {
      const created: Todo = await api("/api/todos", {
        method: "POST",
        body: JSON.stringify({ text: newText }),
      });
      setTodos((prev) => [...prev, created]);
      setNewText("");
      setAdding(false);
    }, "לא הצלחנו להוסיף את המשימה");
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingId || !editText.trim()) return;
    run(async () => {
      const updated: Todo = await api(`/api/todos/${editingId}`, {
        method: "PUT",
        body: JSON.stringify({ text: editText }),
      });
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditingId(null);
    }, "לא הצלחנו לשמור את השינוי");
  }

  function moveToTrash(id: string) {
    run(async () => {
      await api(`/api/todos/${id}`, { method: "DELETE" });
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }, "לא הצלחנו למחוק את המשימה");
  }

  function restore(id: string) {
    run(async () => {
      await api(`/api/todos/${id}/restore`, { method: "POST" });
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }, "לא הצלחנו לשחזר את המשימה");
  }

  function deleteForever(id: string) {
    if (!confirm("למחוק את המשימה לצמיתות? אי אפשר לבטל את זה.")) return;
    run(async () => {
      await api(`/api/todos/${id}?permanent=1`, { method: "DELETE" });
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }, "לא הצלחנו למחוק את המשימה");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <main className="container">
      <header className="topbar">
        <h1>רשימת משימות</h1>
        <div className="user">
          <span className="muted small" dir="ltr">{email}</span>
          <button onClick={logout}>התנתק</button>
        </div>
      </header>

      <nav className="tabs">
        <button className={view === "active" ? "tab active" : "tab"} onClick={() => setView("active")}>
          משימות
        </button>
        <button className={view === "trash" ? "tab active" : "tab"} onClick={() => setView("trash")}>
          נמחקו
        </button>
      </nav>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">טוען…</p>}

      {view === "trash" && !loading && (
        <p className="muted small hint">
          משימות שנמחקו נשמרות כאן {TRASH_HOURS} שעות ואז נמחקות לצמיתות.
        </p>
      )}

      {!loading && view === "trash" && todos.length === 0 && (
        <p className="muted">הסל ריק.</p>
      )}

      {todos.length > 0 && (
        <ul className="list">
          {todos.map((todo) => (
            <li key={todo.id} className="item">
              {view === "trash" ? (
                <>
                  <span className="item-text">
                    {todo.text}
                    <span className="muted small block">
                      יימחק לצמיתות בעוד {hoursLeft(todo.deletedAt!)} שעות
                    </span>
                  </span>
                  <button onClick={() => restore(todo.id)} disabled={busy}>
                    שחזר
                  </button>
                  <button className="danger" onClick={() => deleteForever(todo.id)} disabled={busy}>
                    מחק לצמיתות
                  </button>
                </>
              ) : editingId === todo.id ? (
                <form onSubmit={saveEdit} className="row">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    autoFocus
                    aria-label="עריכת משימה"
                  />
                  <button type="submit" className="primary" disabled={busy || !editText.trim()}>
                    שמור
                  </button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    ביטול
                  </button>
                </form>
              ) : (
                <>
                  <span className="item-text">{todo.text}</span>
                  <button
                    onClick={() => {
                      setEditingId(todo.id);
                      setEditText(todo.text);
                    }}
                    disabled={busy}
                  >
                    ערוך
                  </button>
                  <button className="danger" onClick={() => moveToTrash(todo.id)} disabled={busy}>
                    מחק
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {!loading && view === "active" &&
        (adding ? (
          <form onSubmit={addTodo} className="item">
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="מה צריך לעשות?"
              autoFocus
              aria-label="טקסט המשימה"
            />
            <button type="submit" className="primary" disabled={busy || !newText.trim()}>
              הוסף
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setNewText("");
              }}
            >
              ביטול
            </button>
          </form>
        ) : (
          <button className="primary add-btn" onClick={() => setAdding(true)}>
            + הוסף משימה חדשה
          </button>
        ))}
    </main>
  );
}