import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_OPTIONS = ["INIT", "ACCEPTED", "CLOSE-NO-AVAILABLE-BOOK", "CANCEL-ADMIN", "CANCEL-USER"];
const STATUS_STYLE = {
    "INIT": { background: "#dbeafe", color: "#1e40af" },
    "ACCEPTED": { background: "#dcfce7", color: "#15803d" },
    "CLOSE-NO-AVAILABLE-BOOK": { background: "#fee2e2", color: "#dc2626" },
    "CANCEL-ADMIN": { background: "#f3e8ff", color: "#7e22ce" },
    "CANCEL-USER": { background: "#ffedd5", color: "#c2410c" },
};

export default function BorrowManage() {
    const { user } = useUser();
    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(null);

    async function fetchRequests() {
        setLoading(true); setError("");
        try {
            const res = await fetch(`${API_URL}/api/borrow`, { headers: { Authorization: `Bearer ${user.token}` } });
            if (!res.ok) throw new Error("Failed to load requests");
            setRequests(await res.json());
        } catch (e) { setError(e.message); }
        finally { setLoading(false); }
    }

    useEffect(() => { fetchRequests(); }, []);

    async function handleStatusChange(id, newStatus) {
        setUpdating(id);
        try {
            const res = await fetch(`${API_URL}/api/borrow?id=${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
                body: JSON.stringify({ status: newStatus })
            });
            if (!res.ok) throw new Error("Update failed");
            setRequests(prev => prev.map(r => String(r._id) === String(id) ? { ...r, status: newStatus } : r));
        } catch (e) { setError(e.message); }
        finally { setUpdating(null); }
    }

    return (
        <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
            {/* Top bar */}
            <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <button onClick={() => navigate("/books")} style={{ background: "transparent", border: "1px solid #e2e8f0", color: "#374151", borderRadius: "6px", padding: "6px 12px", fontSize: "0.8rem", cursor: "pointer" }}>← Books</button>
                    <h2 style={{ color: "#0f172a", fontSize: "1.1rem" }}>Borrow Requests</h2>
                </div>
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>{requests.length} request{requests.length !== 1 ? "s" : ""}</span>
            </div>

            <div style={{ maxWidth: "1100px", margin: "24px auto", padding: "0 24px" }}>
                {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "0.875rem" }}>⚠️ {error}</div>}
                {loading && <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "40px", textAlign: "center", color: "#64748b" }}>Loading…</div>}
                {!loading && requests.length === 0 && (
                    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "48px", textAlign: "center", color: "#64748b" }}>No borrow requests found.</div>
                )}

                {!loading && requests.length > 0 && (
                    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
                            <thead>
                                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                                    {["User ID", "Book ID", "Created At", "Target Date", "Status", "Update Status"].map(h => (
                                        <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((req, i) => {
                                    const sc = STATUS_STYLE[req.status] || { background: "#f1f5f9", color: "#374151" };
                                    return (
                                        <tr key={req._id} style={{ borderBottom: i < requests.length - 1 ? "1px solid #f1f5f9" : undefined }}>
                                            <td style={td}><code style={{ fontSize: "11px", color: "#6b7280" }}>{String(req.userId).slice(-8)}…</code></td>
                                            <td style={td}><code style={{ fontSize: "11px", color: "#6b7280" }}>{String(req.bookId).slice(-8)}…</code></td>
                                            <td style={td}>{req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "—"}</td>
                                            <td style={td}>{req.targetDate || "—"}</td>
                                            <td style={td}>
                                                <span style={{ ...sc, padding: "2px 8px", borderRadius: "4px", fontSize: "0.75rem", fontWeight: "600" }}>
                                                    {req.status}
                                                </span>
                                            </td>
                                            <td style={td}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <select
                                                        value={req.status}
                                                        disabled={updating === req._id}
                                                        onChange={e => handleStatusChange(req._id, e.target.value)}
                                                        style={{ padding: "5px 8px", borderRadius: "5px", border: "1px solid #cbd5e1", fontSize: "0.8rem", cursor: "pointer" }}
                                                    >
                                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                    {updating === req._id && <span style={{ fontSize: "0.75rem", color: "#2563eb" }}>Saving…</span>}
                                                </div>
                                            </td>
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

const td = { padding: "11px 14px", color: "#374151", verticalAlign: "middle" };
