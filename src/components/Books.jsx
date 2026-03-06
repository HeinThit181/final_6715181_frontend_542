import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

export default function Books() {
  //TODO: Implement your Book list and create here, be careful about user's role.

  const { user } = useUser();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [titleFilter, setTitle] = useState("");
  const [authorFilter, setAuthor] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add Book form state (ADMIN only)
  const [showForm, setShowForm] = useState(false);
  const [newBook, setNewBook] = useState({ title: "", author: "", quantity: 1, location: "" });
  const [formError, setFormError] = useState("");

  // Inline editing state (ADMIN only)
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editError, setEditError] = useState("");
  const [savingId, setSavingId] = useState(null);

  // ── FETCH ──────────────────────────────────────────────────────────
  async function fetchBooks(title = titleFilter, author = authorFilter) {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (title) params.set("title", title);
    if (author) params.set("author", author);
    try {
      const res = await fetch(`${API_URL}/api/books?${params}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (!res.ok) throw new Error("Failed to load books");
      setBooks(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchBooks(); }, []);

  // ── ADD ────────────────────────────────────────────────────────────
  async function handleAddBook(e) {
    e.preventDefault();
    setFormError("");
    try {
      const res = await fetch(`${API_URL}/api/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(newBook)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setFormError(errData.message || "Failed to create book");
        return;
      }
      setNewBook({ title: "", author: "", quantity: 1, location: "" });
      setShowForm(false);
      await fetchBooks(); // re-fetch to confirm what's actually in the DB
    } catch {
      setFormError("Network error — could not create book");
    }
  }

  // ── INLINE EDIT ────────────────────────────────────────────────────
  function startEdit(book) {
    setEditingId(book._id);
    setEditForm({ title: book.title, author: book.author, quantity: book.quantity, location: book.location });
    setEditError("");
  }
  function cancelEdit() { setEditingId(null); setEditForm({}); setEditError(""); }

  async function handleSaveEdit(id) {
    setSavingId(id);
    setEditError("");
    try {
      const res = await fetch(`${API_URL}/api/books/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(editForm)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setEditError(errData.message || "Failed to save changes");
        return;
      }
      // Re-fetch from server to confirm actual DB state
      await fetchBooks();
      setEditingId(null);
    } catch {
      setEditError("Network error — could not save");
    } finally {
      setSavingId(null);
    }
  }

  // ── SOFT DELETE → INACTIVE ─────────────────────────────────────────
  async function handleDelete(id) {
    if (!window.confirm("Mark this book as inactive? Users will no longer see it.")) return;
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${user.token}` }
    });
    if (!res.ok) return;
    setBooks(prev => prev.map(b => b._id === id ? { ...b, status: "DELETED" } : b));
  }

  // ── RESTORE → ACTIVE ───────────────────────────────────────────────
  async function handleRestore(id) {
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ status: "ACTIVE" })
    });
    if (!res.ok) return;
    setBooks(prev => prev.map(b => b._id === id ? { ...b, status: "ACTIVE" } : b));
  }

  // ── FILTER SEARCH ──────────────────────────────────────────────────
  function handleSearch() {
    fetchBooks(titleFilter, authorFilter);
  }

  function handleClearFilter() {
    setTitle("");
    setAuthor("");
    fetchBooks("", "");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>

      {/* ── Top Nav Bar ── */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "22px" }}>📚</span>
          <div>
            <span style={{ fontWeight: "700", fontSize: "1rem", color: "#0f172a" }}>Library System</span>
            <span style={{ marginLeft: "8px", background: "#dbeafe", color: "#1d4ed8", fontSize: "11px", fontWeight: "600", padding: "1px 7px", borderRadius: "4px" }}>{user.role}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {user.role === "ADMIN" && (
            <>
              <button onClick={() => { setShowForm(s => !s); cancelEdit(); }} style={showForm ? outlineBtn("#dc2626") : solidBtn}>
                {showForm ? "✕ Cancel" : "+ Add Book"}
              </button>
              <button onClick={() => navigate("/borrow-manage")} style={outlineBtn("#2563eb")}>
                Manage Requests
              </button>
            </>
          )}
          <button onClick={() => navigate("/logout")} style={{ background: "transparent", border: "1px solid #e2e8f0", color: "#64748b", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "500" }}>
            Sign Out
          </button>
        </div>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "24px" }}>

        {/* ── Add Book Form (Admin only) ── */}
        {user.role === "ADMIN" && showForm && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "20px", marginBottom: "16px", maxWidth: "440px" }}>
            <h3 style={{ margin: "0 0 14px", color: "#0f172a", fontSize: "0.95rem" }}>Add New Book</h3>
            <form onSubmit={handleAddBook} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {formError && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "8px 10px", borderRadius: "5px", fontSize: "0.8rem" }}>{formError}</div>}
              <input required placeholder="Title" value={newBook.title} onChange={e => setNewBook(b => ({ ...b, title: e.target.value }))} style={inp} />
              <input required placeholder="Author" value={newBook.author} onChange={e => setNewBook(b => ({ ...b, author: e.target.value }))} style={inp} />
              <input required type="number" min="1" placeholder="Quantity" value={newBook.quantity} onChange={e => setNewBook(b => ({ ...b, quantity: Number(e.target.value) }))} style={inp} />
              <input required placeholder="Location" value={newBook.location} onChange={e => setNewBook(b => ({ ...b, location: e.target.value }))} style={inp} />
              <button type="submit" style={solidBtn}>💾 Save Book</button>
            </form>
          </div>
        )}

        {/* ── Search / Filter Bar ── */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
          <input
            placeholder="🔍 Filter by title..."
            value={titleFilter}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            style={{ ...inp, flex: 1, minWidth: "160px" }}
          />
          <input
            placeholder="Author..."
            value={authorFilter}
            onChange={e => setAuthor(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            style={{ ...inp, flex: 1, minWidth: "160px" }}
          />
          <button onClick={handleSearch} style={solidBtn}>Filter</button>
          {(titleFilter || authorFilter) && (
            <button onClick={handleClearFilter} style={{ background: "transparent", border: "1px solid #e2e8f0", color: "#374151", padding: "7px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem" }}>✕ Clear</button>
          )}
        </div>

        {loading && <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "32px", textAlign: "center", color: "#64748b" }}>Loading books…</div>}
        {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "10px 14px", borderRadius: "6px", marginBottom: "12px", fontSize: "0.875rem" }}>⚠️ {error}</div>}
        {editError && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "10px 14px", borderRadius: "6px", marginBottom: "12px", fontSize: "0.875rem" }}>⚠️ {editError}</div>}
        {!loading && books.length === 0 && <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "48px", textAlign: "center", color: "#64748b" }}>No books found.</div>}

        {/* ── Book Table ── */}
        {!loading && books.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  <th style={th}>Title</th>
                  <th style={th}>Author</th>
                  <th style={th}>Qty</th>
                  <th style={th}>Location</th>
                  {user.role === "ADMIN" && <th style={th}>Status</th>}
                  <th style={th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map(book => {
                  const isInactive = book.status === "DELETED";
                  const isEditing = editingId === book._id;

                  return (
                    <tr key={book._id} style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.1s" }}
                      onMouseEnter={e => e.currentTarget.style.background = isInactive ? "#fef2f2" : "#f8fafc"}
                      onMouseLeave={e => e.currentTarget.style.background = isInactive ? "#fef2f2" : "#fff"}
                    >
                      {isEditing ? (
                        /* ── Edit Mode ── */
                        <>
                          <td style={td}><input value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} style={{ ...inp, width: "100%" }} /></td>
                          <td style={td}><input value={editForm.author} onChange={e => setEditForm(f => ({ ...f, author: e.target.value }))} style={{ ...inp, width: "100%" }} /></td>
                          <td style={td}><input type="number" min="1" value={editForm.quantity} onChange={e => setEditForm(f => ({ ...f, quantity: Number(e.target.value) }))} style={{ ...inp, width: "64px" }} /></td>
                          <td style={td}><input value={editForm.location} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))} style={{ ...inp, width: "100%" }} /></td>
                          {user.role === "ADMIN" && <td style={td}><StatusBadge status={book.status} /></td>}
                          <td style={td}>
                            <button onClick={() => handleSaveEdit(book._id)} disabled={savingId === book._id} style={btn("#16a34a")}>
                              {savingId === book._id ? "Saving…" : "✓ Save"}
                            </button>{" "}
                            <button onClick={cancelEdit} style={btn("#6b7280")}>✕ Cancel</button>
                          </td>
                        </>
                      ) : (
                        /* ── View Mode ── */
                        <>
                          <td style={{ ...td, color: isInactive ? "#9ca3af" : undefined, textDecoration: isInactive ? "line-through" : undefined }}>{book.title}</td>
                          <td style={{ ...td, color: isInactive ? "#9ca3af" : undefined }}>{book.author}</td>
                          <td style={{ ...td, color: isInactive ? "#9ca3af" : undefined }}>{book.quantity}</td>
                          <td style={{ ...td, color: isInactive ? "#9ca3af" : undefined }}>{book.location}</td>
                          {user.role === "ADMIN" && <td style={td}><StatusBadge status={book.status} /></td>}
                          <td style={td}>
                            {user.role === "ADMIN" && (
                              isInactive ? (
                                /* Restore button for inactive books */
                                <button onClick={() => handleRestore(book._id)} style={btn("#16a34a")}>
                                  ✅ Available
                                </button>
                              ) : (
                                /* Edit + Delete for active books */
                                <>
                                  <button onClick={() => startEdit(book)} style={btn("#2563eb")}>✏️ Edit</button>{" "}
                                  <button onClick={() => handleDelete(book._id)} style={btn("#dc2626")}>🗑️ Delete</button>
                                </>
                              )
                            )}
                            {user.role === "USER" && (
                              <button
                                onClick={() => navigate(`/borrow?bookId=${book._id}`)}
                                style={btn("#2563eb")}
                              >
                                📋 Borrow
                              </button>
                            )}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const inactive = status === "DELETED";
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 10px",
      borderRadius: "999px",
      fontSize: "11px",
      fontWeight: "700",
      background: inactive ? "#fee2e2" : "#dcfce7",
      color: inactive ? "#dc2626" : "#16a34a",
      border: `1px solid ${inactive ? "#fca5a5" : "#86efac"}`
    }}>
      {inactive ? "INACTIVE" : "ACTIVE"}
    </span>
  );
}

const th = { padding: "10px 14px", textAlign: "left", fontWeight: "600", fontSize: "0.75rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em" };
const td = { padding: "11px 14px", verticalAlign: "middle", color: "#374151" };
const inp = { padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.875rem", background: "#fff" };
const solidBtn = { background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", padding: "7px 14px", fontSize: "0.8rem", fontWeight: "600", cursor: "pointer", whiteSpace: "nowrap" };
const outlineBtn = (color) => ({ background: "transparent", border: `1px solid ${color}`, color, borderRadius: "6px", padding: "6px 12px", fontSize: "0.8rem", fontWeight: "600", cursor: "pointer", whiteSpace: "nowrap" });
const btn = (bg) => ({ padding: "5px 10px", background: bg, color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "0.775rem", fontWeight: "600", whiteSpace: "nowrap" });
