import { useEffect, useState, useCallback } from "react";
import "../app.css";

export default function Todos() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editCompleted, setEditCompleted] = useState(false);
  const [editFile, setEditFile] = useState(null);
  const [editPreview, setEditPreview] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [category, setCategory] = useState("");

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const token = localStorage.getItem("token");
  if (!token) window.location.href = "/login";

  const loadTodos = useCallback(async () => {
  setLoading(true);
  setErr("");

  try {
    const params = new URLSearchParams({
      page,
      limit: 10,
      status: statusFilter !== "all" ? statusFilter : "",
      start_date: startDate,
      end_date: endDate,
      category: category
    });

    const r = await fetch(`/api/todos?` + params.toString(), {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!r.ok) throw new Error("Gagal memuat data");

    const data = await r.json();

    // bentuk respons aman untuk dua tipe data:
    const items =
      Array.isArray(data) ? data :
      Array.isArray(data.data) ? data.data :
      [];

    const last =
      data.last_page ||
      data.pagination?.last_page ||
      1;

    setTodos(items);
    setLastPage(last);

  } catch (e) {
    setErr(e.message);
  } finally {
    setLoading(false);
  }
}, [token, page, statusFilter, startDate, endDate, category]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  async function uploadEditFile() {
    if (!editFile) return null;

    const form = new FormData();
    form.append("file", editFile);

    const r = await fetch(`/api/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form
    });

    if (!r.ok) {
      alert("Upload gagal");
      return null;
    }

    const data = await r.json();
    return data.url;
  }

  async function createTodo(e) {
    e.preventDefault();
    if (!title.trim()) return;

    try {

      const form = new FormData();
      form.append("title", title);
      form.append("category", category);
      if (file) form.append("file", file);

      const r = await fetch(`/api/todos`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form
      });

      if (!r.ok) throw new Error("Gagal membuat todo");

      setTitle("");
      setFile(null);
      setPreview(null);
      setCategory("");
      setPage(1);
      loadTodos();
    } catch (error) {
      console.error(error);
      setErr(error.message);
    }
  }

  async function deleteTodo(id) {
    if (!confirm("Yakin ingin menghapus?")) return;

    try {
      const r = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!r.ok) throw new Error("Gagal menghapus todo");

      if (todos.length === 1 && page > 1) setPage(page - 1);
      loadTodos();
    } catch (error) {
      console.error(error);
      setErr(error.message);
    }
  }

  function startEdit(todo) {
    setEditId(todo.id);
    setEditTitle(todo.title || "");
    setEditCategory(todo.category || "");
    setEditCompleted(Boolean(todo.completed));
    setEditFile(null);
    setEditPreview(todo.file && todo.file.match(/https?:/) ? todo.file : null);
  }

  async function saveEdit(id, e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!editTitle.trim()) return;

    try {
      let fileUrl = editFile ? await uploadEditFile() : undefined;

      const payload = {
        title: editTitle,
        category: editCategory,
        completed: editCompleted
      };

      if (fileUrl !== undefined) payload.file = fileUrl;

      const r = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!r.ok) throw new Error("Gagal memperbarui todo");

      setEditId(null);
      setEditTitle("");
      setEditCategory("");
      setEditCompleted(false);
      setEditFile(null);
      setEditPreview(null);

      loadTodos();
    } catch (error) {
      console.error(error);
      setErr(error.message);
    }
  }

  async function toggleCompleted(id, current) {
    try {
      const r = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !current })
      });

      if (!r.ok) throw new Error("Gagal update status");
      loadTodos();
    } catch (error) {
      console.error(error);
      setErr(error.message);
    }
  }

  return (
    <main className="todo-container">
      <h1>Todos</h1>

      <div className="filter-bar">
        <select
          className="form-input"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">Semua</option>
          <option value="pending">Belum selesai</option>
          <option value="completed">Selesai</option>
        </select>

        <input
          className="form-input"
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(1);
          }}
        />

        <input
          className="form-input"
          type="date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="form-input"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Kategori (semua)</option>
          <option value="work">Pekerjaan</option>
          <option value="school">Sekolah</option>
          <option value="family">Keluarga</option>
          <option value="other">Lainnya</option>
        </select>
      </div>

      <form onSubmit={createTodo} className="todo-form">
        <input
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add todo..."
        />

        <select
          className="form-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Pilih kategori</option>
          <option value="work">Pekerjaan</option>
          <option value="school">Sekolah</option>
          <option value="family">Keluarga</option>
          <option value="other">Lainnya</option>
        </select>

        <input
          className="form-input"
          type="file"
          onChange={(e) => {
            const f = e.target.files[0];
            setFile(f);
            setPreview(
              f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null
            );
          }}
        />

        {preview && (
          <div className="preview-box">
            <img src={preview} alt="preview" />
          </div>
        )}

        {!preview && file && (
          <p style={{ fontSize: "14px", opacity: 0.7 }}>File: {file.name}</p>
        )}

        <button className="btn btn-primary">Add</button>
      </form>

      {loading && <p>Loading...</p>}
      {err && <p style={{ color: "crimson" }}>{err}</p>}

      <ul className="todo-list">
        {todos.map((t) => (
          <li key={t.id} className="todo-item">
            {editId === t.id ? (
              <form onSubmit={(e) => saveEdit(t.id, e)} className="edit-form">
                <input
                  className="form-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />

                <select
                  className="form-input"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                >
                  <option value="">Pilih kategori</option>
                  <option value="work">Pekerjaan</option>
                  <option value="school">Sekolah</option>
                  <option value="family">Keluarga</option>
                  <option value="other">Lainnya</option>
                </select>

                <label style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <input
                    type="checkbox"
                    checked={editCompleted}
                    onChange={(e) => setEditCompleted(e.target.checked)}
                  />
                  Selesai
                </label>

                <input
                  className="form-input"
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    setEditFile(f);
                    setEditPreview(
                      f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null
                    );
                  }}
                />

                {editPreview && (
                  <div className="preview-box">
                    <img src={editPreview} alt="edit preview" />
                  </div>
                )}

                <div className="action-row">
                  <button className="btn btn-primary" type="submit">Save</button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => {
                      setEditId(null);
                      setEditTitle("");
                      setEditCategory("");
                      setEditCompleted(false);
                      setEditFile(null);
                      setEditPreview(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div style={{ fontSize: "16px", fontWeight: "500" }}>
                  {t.title} {t.completed ? "✅" : "🕘"}
                </div>

                {t.category && (
                  <p style={{ opacity: 0.6, margin: 0 }}>
                    Kategori: <b>{t.category}</b>
                  </p>
                )}

                {t.file && (
                  <div className="todo-file">
                    <a href={t.file} target="_blank" rel="noreferrer">📎 File</a>
                  </div>
                )}

                <div className="action-row">
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => startEdit(t)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => toggleCompleted(t.id, t.completed)}
                  >
                    {t.completed ? "Uncheck" : "Check"}
                  </button>

                  <button
                    className="btn btn-danger"
                    type="button"
                    onClick={() => deleteTodo(t.id)}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      <div className="pagination">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="btn btn-secondary"
        >
          Prev
        </button>

        <span style={{ padding: "10px 20px" }}>
          Page {page} / {lastPage}
        </span>

        <button
          disabled={page >= lastPage}
          onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
          className="btn btn-secondary"
        >
          Next
        </button>
      </div>
    </main>
  );
}
