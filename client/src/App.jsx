import { useEffect, useState } from "react";

const SERVER = "http://localhost:5000";
const API = `${SERVER}/api/notes`;

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [error, setError] = useState("");

  async function loadNotes() {
    const res = await fetch(API);
    setNotes(await res.json());
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function addNote(e) {
  e.preventDefault();
  const formData = new FormData();
  formData.append("text", text);
  if (file) formData.append("file", file);

  try {
    const res = await fetch(API, { method: "POST", body: formData });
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
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadNotes();
  }

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>AI Notes</h1>
      <form onSubmit={addNote}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a note"
        />
        <input
          key={fileInputKey}
          type="file"
          accept=".pdf,.txt,.png,.jpg,.jpeg"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button type="submit">Add</button>
      </form>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <ul>
        {notes.map((n) => (
          <li key={n._id}>
            {n.text}{" "}
            {n.fileUrl && (
              <a href={`${SERVER}${n.fileUrl}`} target="_blank" rel="noreferrer">
                {n.fileName}
              </a>
            )}{" "}
            <button onClick={() => deleteNote(n._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}