import { useEffect, useState } from "react";
import "./App.css";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API = `${SERVER}/api/notes`;
const AUTH_API = `${SERVER}/api/auth`;

export default function App() {
  // ----- login state (token is kept in the browser so refresh keeps you logged in) -----
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [userEmail, setUserEmail] = useState(localStorage.getItem("email") || "");
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // ----- notes state -----
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [error, setError] = useState("");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    setToken("");
    setUserEmail("");
    setNotes([]);
  }

  // fetch that automatically sends the login token
  async function authFetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) logout(); // token expired or invalid
    return res;
  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch(`${AUTH_API}/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Something went wrong");
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      setToken(data.token);
      setUserEmail(data.email);
      setAuthEmail("");
      setAuthPassword("");
    } catch {
      setAuthError("Could not reach the server. Is it running?");
    }
  }

  async function loadNotes() {
    try {
      const res = await authFetch(API);
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []); // never crash if the server sends an error object
    } catch {
      setError("Could not reach the server. Is it running?");
    }
  }

  useEffect(() => {
    if (token) loadNotes();
  }, [token]);

  async function addNote(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append("text", text);
    if (file) formData.append("file", file);

    try {
      const res = await authFetch(API, { method: "POST", body: formData });
      if (!res.ok) {
        let data = {};
        try {
          data = await res.json();
        } catch {}
        setError(data.error || `Upload failed (status ${res.status})`);
        return;
      }
      setText("");
      setFile(null);
      setFileInputKey((k) => k + 1);
      setError("");
      loadNotes();
    } catch {
      setError("Could not reach the server. Is it running?");
    }
  }

  async function deleteNote(id) {
    await authFetch(`${API}/${id}`, { method: "DELETE" });
    loadNotes();
  }

  // ----- not logged in: show login / signup form -----
  if (!token) {
    return (
      <div className="page">
        <h1 className="app-title">AI Notes</h1>
        <div className="card">
          <h2>{mode === "login" ? "Log in" : "Create account"}</h2>
          <form onSubmit={handleAuth} className="form-stack">
            <input
              className="input"
              type="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              className="input"
              type="password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              required
            />
            <button className="btn" type="submit">
              {mode === "login" ? "Log in" : "Sign up"}
            </button>
          </form>
          {authError && <p className="error">{authError}</p>}
          <p className="switch-mode">
            {mode === "login" ? "No account yet? " : "Already have an account? "}
            <button
              type="button"
              className="btn-link"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setAuthError("");
              }}
            >
              {mode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ----- logged in: show the notes app -----
  return (
    <div className="page">
      <div className="app-header">
        <h1 className="app-title">AI Notes</h1>
        <div className="user-box">
          <span className="user-email">{userEmail}</span>
          <button className="btn btn-small btn-outline" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="card">
        <form onSubmit={addNote} className="form-stack">
          <input
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a note"
          />
          <div className="note-form-row">
            <input
              className="file-input"
              key={fileInputKey}
              type="file"
              accept=".pdf,.txt,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <button className="btn" type="submit">
              Add
            </button>
          </div>
        </form>
        {error && <p className="error">{error}</p>}
      </div>

      {notes.length === 0 ? (
        <p className="empty">No notes yet. Add your first one above.</p>
      ) : (
        <ul className="notes">
          {notes.map((n) => (
            <li key={n._id} className="note">
              <div className="note-body">
                <p className="note-text">{n.text}</p>
                {n.fileUrl && (
                  <a
                    className="file-link"
                    href={`${SERVER}${n.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📎 {n.fileName}
                  </a>
                )}
              </div>
              <button className="btn btn-small btn-danger" onClick={() => deleteNote(n._id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}