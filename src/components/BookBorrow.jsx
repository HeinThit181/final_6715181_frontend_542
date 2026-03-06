import { useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { useNavigate, useSearchParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

export default function BookBorrow() {
  //TODO: Implement your book request service here

  const { user } = useUser();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [bookId, setBookId] = useState(params.get("bookId") || "");
  const [targetDate, setTargetDate] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("loading"); setErrorMsg("");
    try {
      const res = await fetch(`${API_URL}/api/borrow`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ bookId, targetDate })
      });
      if (res.status === 403) { setErrorMsg("Only USER accounts can submit borrow requests."); setStatus("error"); return; }
      if (!res.ok) { setErrorMsg("Failed to submit request. Please try again."); setStatus("error"); return; }
      setResult(await res.json());
      setStatus("success");
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      {/* Top bar */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "12px 24px", display: "flex", alignItems: "center", gap: "12px" }}>
        <button onClick={() => navigate("/books")} style={{ background: "transparent", border: "1px solid #e2e8f0", color: "#374151", borderRadius: "6px", padding: "6px 12px", fontSize: "0.8rem", cursor: "pointer" }}>
          ← Back
        </button>
        <h2 style={{ color: "#0f172a", fontSize: "1.1rem" }}>📋 Borrow Request</h2>
      </div>

      <div style={{ maxWidth: "480px", margin: "32px auto", padding: "0 16px" }}>
        {status === "success" ? (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "28px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div style={{ fontSize: "32px" }}>✅</div>
              <h3 style={{ color: "#15803d", margin: "8px 0 0" }}>Request Submitted</h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", borderTop: "1px solid #f1f5f9", paddingTop: "16px" }}>
              <Row label="Request ID" value={result._id} mono />
              <Row label="Book ID" value={result.bookId} mono />
              <Row label="Pick-up Date" value={result.targetDate} />
              <Row label="Status" value={result.status} badge />
            </div>
            <button onClick={() => navigate("/books")} style={{ marginTop: "20px", width: "100%" }}>← Back to Books</button>
          </div>
        ) : (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "28px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <h3 style={{ marginBottom: "20px", color: "#0f172a" }}>Submit a Borrow Request</h3>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {errorMsg && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "9px 12px", borderRadius: "6px", fontSize: "0.8125rem" }}>
                  {errorMsg}
                </div>
              )}
              <div>
                <label style={lbl}>Book ID</label>
                <input required value={bookId} onChange={e => setBookId(e.target.value)} placeholder="Enter Book ID" style={{ width: "100%", marginTop: "4px" }} />
              </div>
              <div>
                <label style={lbl}>Target Pick-up Date</label>
                <input required type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} min={new Date().toISOString().split("T")[0]} style={{ width: "100%", marginTop: "4px" }} />
              </div>
              <button type="submit" disabled={status === "loading"} style={{ padding: "10px", fontWeight: "600" }}>
                {status === "loading" ? "Submitting…" : "Submit Request"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, mono, badge }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.875rem" }}>
      <span style={{ color: "#64748b", fontWeight: "500" }}>{label}</span>
      {badge
        ? <span style={{ background: "#dbeafe", color: "#1d4ed8", padding: "2px 8px", borderRadius: "4px", fontSize: "0.75rem", fontWeight: "600" }}>{value}</span>
        : <span style={{ color: "#0f172a", fontFamily: mono ? "monospace" : undefined, fontSize: mono ? "0.8rem" : undefined }}>{value}</span>
      }
    </div>
  );
}

const lbl = { display: "block", fontSize: "0.8rem", fontWeight: "600", color: "#374151" };
