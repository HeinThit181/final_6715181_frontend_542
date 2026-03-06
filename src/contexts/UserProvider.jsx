//UserProvider.jsx

import { useContext, useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider({ children }) {

  const initialUser = {
    isLoggedIn: false,
    name: '',
    email: '',
    role: '',
    token: ''
  };

  const API_URL = import.meta.env.VITE_API_URL;

  const storedSession = localStorage.getItem("session");
  const parsedSession = storedSession ? JSON.parse(storedSession) : null;
  const [user, setUser] = useState(parsedSession && parsedSession.isLoggedIn ? parsedSession : initialUser);

  const login = async (email, password) => {
    //TODO: Implement your login mechanism here.
    try {
      const res = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) return false;

      const data = await res.json();
      const newUser = {
        isLoggedIn: true,
        email: data.email,
        role: data.role,
        token: data.token,
        name: data.email
      };
      setUser(newUser);
      localStorage.setItem("session", JSON.stringify(newUser));
      return true;
    } catch {
      return false;
    }
  }

  const logout = async () => {
    await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include"
    });
    const newUser = { isLoggedIn: false, name: '', email: '', role: '', token: '' };
    setUser(newUser);
    localStorage.setItem("session", JSON.stringify(newUser));
  }

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
