//You can modify this component.

import { useRef, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { Navigate } from "react-router-dom";

export default function Login() {
  const [state, setState] = useState({ isLoggingIn: false, isLoginError: false });
  const emailRef = useRef();
  const passRef = useRef();
  const { user, login } = useUser();

  async function onLogin() {
    setState({ isLoggingIn: true, isLoginError: false });
    const result = await login(emailRef.current.value, passRef.current.value);
    setState({ isLoggingIn: false, isLoginError: !result });
  }

  if (user.isLoggedIn) return <Navigate to="/books" replace />;

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc" }}>
      <div style={{ width: "100%", maxWidth: "380px", padding: "0 16px" }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "36px", marginBottom: "8px" }}>📚</div>
          <h1 style={{ fontSize: "1.4rem", color: "#0f172a", margin: "0 0 4px" }}>Library System</h1>
          <p style={{ color: "#64748b", margin: 0, fontSize: "0.875rem" }}>Sign in to your account</p>
        </div>

        {/* Card */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "28px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ marginBottom: "16px" }}>
            <label style={lbl}>Email</label>
            <input
              type="text" ref={emailRef} id="email" name="email"
              placeholder="admin@test.com"
              style={{ width: "100%", marginTop: "4px" }}
              onKeyDown={e => e.key === "Enter" && passRef.current.focus()}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={lbl}>Password</label>
            <input
              type="password" ref={passRef} id="password" name="password"
              placeholder="••••••••"
              style={{ width: "100%", marginTop: "4px" }}
              onKeyDown={e => e.key === "Enter" && onLogin()}
            />
          </div>

          {state.isLoginError && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "9px 12px", borderRadius: "6px", fontSize: "0.8125rem", marginBottom: "16px" }}>
              Incorrect email or password.
            </div>
          )}

          <button
            onClick={onLogin}
            disabled={state.isLoggingIn}
            style={{ width: "100%", padding: "10px", fontSize: "0.9rem", fontWeight: "600", borderRadius: "6px" }}
          >
            {state.isLoggingIn ? "Signing in…" : "Sign In"}
          </button>
        </div>

        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "0.75rem", marginTop: "20px" }}>
          Library Management System
        </p>
      </div>
    </div>
  );
}

const lbl = { display: "block", fontSize: "0.8rem", fontWeight: "600", color: "#374151" };