"use client";

import { FormEvent, useEffect, useState } from "react";

type Todo = { id: string; text: string; createdAt: string };

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // "add" form
  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState("");

  // "edit" form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  // Load todos from the server on first visit / refresh
  useEffect(() => {
    fetch("/api/todos")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setTodos)
      .catch(() => setError("לא הצלחנו לטעון את המשימות"))
      .finally(() => setLoading(false));
  }, []);

  async function addTodo(e: FormEvent) {
    e.preventDefault();
    if (!newText.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newText }),
      });
      if (!res.ok) throw new Error();
      const created: Todo = await res.json();
      setTodos((prev) => [...prev, created]);
      setNewText("");
      setAdding(false);
    } catch {
      setError("לא הצלחנו להוסיף את המשימה");
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingId || !editText.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/todos/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: editText }),
      });
      if (!res.ok) throw new Error();
      const updated: Todo = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditingId(null);
    } catch {
      setError("לא הצלחנו לשמור את השינוי");
    } finally {
      setBusy(false);
    }
  }

  async function deleteTodo(id: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError("לא הצלחנו למחוק את המשימה");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container">
      <h1>רשימת משימות</h1>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">טוען…</p>}

      {todos.length > 0 && (
        <ul className="list">
          {todos.map((todo) => (
            <li key={todo.id} className="item">
              {editingId === todo.id ? (
                <form onSubmit={saveEdit} style={{ display: "flex", gap: 8, flex: 1 }}>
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
                  <button className="danger" onClick={() => deleteTodo(todo.id)} disabled={busy}>
                    מחק
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {!loading &&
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