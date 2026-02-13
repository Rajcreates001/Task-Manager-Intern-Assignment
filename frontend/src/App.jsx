import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_BASE = "http://localhost:5000/api/v1";

function getToken() {
  return localStorage.getItem("token");
}

function getAuthHeader() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function App() {
  const [authTab, setAuthTab] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState("");
  const [tasksSuccess, setTasksSuccess] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const isLoggedIn = Boolean(getToken());

  const clearAuthMessages = () => {
    setAuthError("");
    setAuthSuccess("");
  };

  const clearTasksMessages = () => {
    setTasksError("");
    setTasksSuccess("");
  };

  const fetchUser = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const { data } = await axios.get(`${API_BASE}/auth/me`, { headers: getAuthHeader() });
      if (data.user) setUser(data.user);
    } catch {
      setUser(null);
    }
  };

  const register = async (e) => {
    e?.preventDefault();
    clearAuthMessages();
    setAuthLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/auth/register`, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      localStorage.setItem("token", data.token);
      setUser(data.user);
      setAuthSuccess(data.message || "Registered successfully. You are now signed in.");
      setPassword("");
      setTasksError("");
      await loadTasks();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Registration failed.";
      setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const login = async (e) => {
    e?.preventDefault();
    clearAuthMessages();
    setAuthLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/auth/login`, {
        email: email.trim().toLowerCase(),
        password,
      });
      localStorage.setItem("token", data.token);
      setUser(data.user);
      setAuthSuccess(data.message || "Signed in successfully.");
      setPassword("");
      setTasksError("");
      await loadTasks();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Login failed. Check your email and password.";
      setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setTasks([]);
    setAuthSuccess("");
    setAuthError("");
    setTasksSuccess("");
    setTasksError("");
    setEditingId(null);
    setDeleteConfirmId(null);
  };

  const loadTasks = async () => {
    if (!getToken()) return;
    clearTasksMessages();
    setTasksLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE}/tasks`, { headers: getAuthHeader() });
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Could not load tasks.";
      setTasksError(message);
      if (err.response?.status === 401) logout();
    } finally {
      setTasksLoading(false);
    }
  };

  const createTask = async (e) => {
    e?.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    clearTasksMessages();
    setCreateLoading(true);
    try {
      const { data } = await axios.post(
        `${API_BASE}/tasks`,
        { title: trimmed },
        { headers: getAuthHeader() }
      );
      setTitle("");
      setTasksSuccess("Task created.");
      await loadTasks();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Could not add task.";
      setTasksError(message);
      if (err.response?.status === 401) logout();
    } finally {
      setCreateLoading(false);
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  const saveEdit = async (taskId) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return cancelEdit();
    clearTasksMessages();
    try {
      await axios.put(
        `${API_BASE}/tasks/${taskId}`,
        { title: trimmed },
        { headers: getAuthHeader() }
      );
      setTasksSuccess("Task updated.");
      setEditingId(null);
      setEditTitle("");
      await loadTasks();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Could not update task.";
      setTasksError(message);
      if (err.response?.status === 401) logout();
    }
  };

  const toggleComplete = async (task) => {
    clearTasksMessages();
    try {
      await axios.put(
        `${API_BASE}/tasks/${task._id}`,
        { completed: !task.completed },
        { headers: getAuthHeader() }
      );
      setTasksSuccess("Task updated.");
      await loadTasks();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Could not update task.";
      setTasksError(message);
      if (err.response?.status === 401) logout();
    }
  };

  const deleteTask = async (taskId) => {
    clearTasksMessages();
    try {
      const { data } = await axios.delete(`${API_BASE}/tasks/${taskId}`, {
        headers: getAuthHeader(),
      });
      setTasksSuccess(data?.message || "Task deleted.");
      setDeleteConfirmId(null);
      await loadTasks();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Could not delete task.";
      setTasksError(message);
      if (err.response?.status === 401) logout();
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchUser();
    else setUser(null);
  }, [isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn && tasks.length === 0 && !tasksLoading) loadTasks();
  }, [isLoggedIn]);

  return (
    <main className="app" role="main">
      <header className="app-header">
        <h1 className="app-title">Task Manager</h1>
        <p className="app-subtitle">
          Register or sign in, then manage your tasks (JWT-protected dashboard)
        </p>
      </header>

      <section className="section" aria-labelledby="auth-heading">
        <h2 id="auth-heading" className="section-title">
          Account
        </h2>
        {authError && (
          <div className="message message-error" role="alert">
            {authError}
          </div>
        )}
        {authSuccess && (
          <div className="message message-success" role="status">
            {authSuccess}
          </div>
        )}

        {!isLoggedIn ? (
          <>
            <div className="tabs">
              <button
                type="button"
                className={`tab ${authTab === "login" ? "active" : ""}`}
                onClick={() => { setAuthTab("login"); clearAuthMessages(); }}
              >
                Sign in
              </button>
              <button
                type="button"
                className={`tab ${authTab === "register" ? "active" : ""}`}
                onClick={() => { setAuthTab("register"); clearAuthMessages(); }}
              >
                Register
              </button>
            </div>

            {authTab === "login" && (
              <form onSubmit={login}>
                <div className="form-group">
                  <label htmlFor="email" className="label">Email</label>
                  <input
                    id="email"
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    disabled={authLoading}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password" className="label">Password</label>
                  <input
                    id="password"
                    type="password"
                    className="input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    disabled={authLoading}
                    required
                  />
                </div>
                <div className="actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={authLoading}
                    aria-busy={authLoading}
                  >
                    {authLoading ? <span className="spinner" aria-hidden="true" /> : "Sign in"}
                  </button>
                </div>
              </form>
            )}

            {authTab === "register" && (
              <form onSubmit={register}>
                <div className="form-group">
                  <label htmlFor="name" className="label">Name</label>
                  <input
                    id="name"
                    type="text"
                    className="input"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    disabled={authLoading}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reg-email" className="label">Email</label>
                  <input
                    id="reg-email"
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    disabled={authLoading}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reg-password" className="label">Password (min 6)</label>
                  <input
                    id="reg-password"
                    type="password"
                    className="input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    disabled={authLoading}
                    minLength={6}
                    required
                  />
                </div>
                <div className="actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={authLoading}
                    aria-busy={authLoading}
                  >
                    {authLoading ? <span className="spinner" aria-hidden="true" /> : "Register"}
                  </button>
                </div>
              </form>
            )}
          </>
        ) : (
          <div className="dashboard">
            <div className="dashboard-info">
              <strong>{user?.name || "User"}</strong>
              <span>{user?.email} · {user?.role || "user"}</span>
            </div>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </div>
        )}
      </section>

      <hr className="divider" aria-hidden="true" />

      <section className="section" aria-labelledby="tasks-heading">
        <h2 id="tasks-heading" className="section-title">
          Tasks
        </h2>
        {tasksError && (
          <div className="message message-error" role="alert">
            {tasksError}
          </div>
        )}
        {tasksSuccess && (
          <div className="message message-success" role="status">
            {tasksSuccess}
          </div>
        )}

        {isLoggedIn && (
          <>
            <form onSubmit={createTask}>
              <div className="form-group">
                <label htmlFor="task-title" className="label">New task</label>
                <input
                  id="task-title"
                  type="text"
                  className="input"
                  placeholder="What needs to be done?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={createLoading}
                />
              </div>
              <div className="actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={createLoading || !title.trim()}
                  aria-busy={createLoading}
                >
                  {createLoading ? <span className="spinner" aria-hidden="true" /> : "Add task"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={loadTasks}
                  disabled={tasksLoading}
                  aria-busy={tasksLoading}
                >
                  {tasksLoading ? <span className="spinner" aria-hidden="true" /> : "Refresh"}
                </button>
              </div>
            </form>

            <div className="form-group" style={{ marginTop: "1.25rem" }}>
              {tasksLoading && tasks.length === 0 ? (
                <div className="task-list-empty">
                  <span className="spinner" aria-hidden="true" /> Loading tasks…
                </div>
              ) : tasks.length === 0 ? (
                <p className="task-list-empty">No tasks yet. Add one above.</p>
              ) : (
                <ul className="task-list">
                  {tasks.map((t) => (
                    <li
                      key={t._id}
                      className={`task-item ${editingId === t._id ? "editing" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={!!t.completed}
                        onChange={() => toggleComplete(t)}
                        disabled={editingId === t._id}
                        aria-label={`Mark "${t.title}" as ${t.completed ? "incomplete" : "complete"}`}
                      />
                      {editingId === t._id ? (
                        <>
                          <input
                            type="text"
                            className="input edit-input"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit(t._id);
                              if (e.key === "Escape") cancelEdit();
                            }}
                            autoFocus
                          />
                          <div className="task-actions">
                            <button
                              type="button"
                              className="btn btn-primary btn-small"
                              onClick={() => saveEdit(t._id)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-small"
                              onClick={cancelEdit}
                            >
                              Cancel
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="task-text" style={{ textDecoration: t.completed ? "line-through" : "none", opacity: t.completed ? 0.8 : 1 }}>
                            {t.title}
                          </span>
                          <div className="task-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-small"
                              onClick={() => startEdit(t)}
                            >
                              Edit
                            </button>
                            {deleteConfirmId === t._id ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-small"
                                  onClick={() => deleteTask(t._id)}
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-small"
                                  onClick={() => setDeleteConfirmId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-danger btn-small"
                                onClick={() => setDeleteConfirmId(t._id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {!isLoggedIn && (
          <p className="task-list-empty">Sign in or register above to view and manage tasks.</p>
        )}
      </section>
    </main>
  );
}
