import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

export function BookDetail() {
  //TODO: Implement your Book management in detail here, i.e. Update or Delete

  const { user } = useUser();
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [form, setForm] = useState({ title: "", author: "", quantity: 1, location: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function fetchBook() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/api/books/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (res.status === 403) { setError("Access denied (book deleted)"); return; }
        if (res.status === 404) { setError("Book not found"); return; }
        if (!res.ok) throw new Error("Failed to load book");
        const data = await res.json();
        setBook(data);
        setForm({ title: data.title, author: data.author, quantity: data.quantity, location: data.location });
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchBook();
  }, [id]);

  async function handleUpdate(e) {
    e.preventDefault();
    setError(""); setSuccess("");
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify(form)
    });
    if (!res.ok) { setError("Update failed"); return; }
    setSuccess("Book updated successfully!");
    setBook(b => ({ ...b, ...form }));
  }

  async function handleDelete() {
    if (!window.confirm("Soft-delete this book?")) return;
    setError(""); setSuccess("");
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${user.token}` }
    });
    if (!res.ok) { setError("Delete failed"); return; }
    setSuccess("Book deleted (soft delete).");
    setBook(b => ({ ...b, status: "DELETED" }));
  }

  if (loading) return <div style={{ padding: "24px" }}>Loading...</div>;
  if (error) return <div style={{ padding: "24px", color: "red" }}>{error} <button onClick={() => navigate("/books")}>← Back</button></div>;

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <button onClick={() => navigate("/books")} style={{ marginBottom: "16px", cursor: "pointer" }}>← Back to Books</button>
      <h2>📖 Book Details</h2>

      {success && <div style={{ color: "green", marginBottom: "12px" }}>{success}</div>}
      {book.status === "DELETED" && <div style={{ color: "red", marginBottom: "8px" }}>⚠️ This book is deleted</div>}

      {user.role === "ADMIN" ? (
        <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label>Title
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required style={{ display: "block", width: "100%", padding: "6px", marginTop: "4px" }} />
          </label>
          <label>Author
            <input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} required style={{ display: "block", width: "100%", padding: "6px", marginTop: "4px" }} />
          </label>
          <label>Quantity
            <input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} required style={{ display: "block", width: "100%", padding: "6px", marginTop: "4px" }} />
          </label>
          <label>Location
            <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} required style={{ display: "block", width: "100%", padding: "6px", marginTop: "4px" }} />
          </label>
          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <button type="submit" style={{ padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>Update</button>
            {book.status !== "DELETED" && (
              <button type="button" onClick={handleDelete} style={{ padding: "8px 16px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>Delete</button>
            )}
          </div>
        </form>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <p><strong>Title:</strong> {book.title}</p>
          <p><strong>Author:</strong> {book.author}</p>
          <p><strong>Quantity:</strong> {book.quantity}</p>
          <p><strong>Location:</strong> {book.location}</p>
          <button onClick={() => navigate(`/borrow?bookId=${book._id}`)} style={{ marginTop: "12px", padding: "10px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            📋 Submit Borrow Request
          </button>
        </div>
      )}
    </div>
  );
}
