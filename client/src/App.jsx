import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:5000/api/tickets";

const emptyForm = {
  title: "",
  description: "",
  category: "hardware",
  priority: "medium",
  status: "open",
};

const labels = {
  hardware: "Hardware",
  software: "Software",
  network: "Network",
  other: "Other",
  low: "Low",
  medium: "Medium",
  high: "High",
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};

async function request(url, options = {}, accessKey = "") {
  const headers = new Headers(options.headers);

  if (accessKey) {
    headers.set("Authorization", `Bearer ${accessKey}`);
  }

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new Error("The server returned an invalid response.");
      }
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Request failed (${response.status}).`
    );
  }

  return data;
}
function normalizeSearch(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\s-]+/g, "");
}
function App() {
  const [password, setPassword] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const authenticatedRequest = useMemo(
    () => (url, options = {}) => request(url, options, accessKey),
    [accessKey]
  );

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    setLoggingIn(true);

    try {
      await request(API_URL, { cache: "no-store" }, password);
      setAccessKey(password);
      setPassword("");
    } catch (err) {
      setLoginError(err.message || "Login failed.");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setAccessKey("");
    setPassword("");
    setLoginError("");
  }

  if (accessKey) {
    return (
      <>
        <div className="logout-bar">
          <button onClick={handleLogout}>Logout</button>
        </div>
        <Dashboard request={authenticatedRequest} />
      </>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>CloudDesk</h1>
        <p>IT Support Ticket Management System</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="demo-password">Demo Access Password</label>

          <input
            id="demo-password"
            type="password"
            placeholder="Enter your access password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {loginError && (
            <p className="login-error" role="alert">{loginError}</p>
          )}

          <button type="submit" disabled={loggingIn}>
            {loggingIn ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <small>Authorized access only</small>
      </div>
    </div>
  );
}
async function fetchTicketData(
  request, signal, setTickets, setError, setLoading
) {
  try {
    const data = await request(API_URL, {
      signal,
      cache: "no-store",
    });

    const list = Array.isArray(data) ? data : data?.tickets;

    if (!Array.isArray(list)) {
      throw new Error("The server returned an unexpected ticket list.");
    }

    if (!signal?.aborted) setTickets(list);
  } catch (err) {
    if (!signal?.aborted && err.name !== "AbortError") {
      setError(err.message || "Could not load tickets.");
    }
  } finally {
    if (!signal?.aborted) setLoading(false);
  }
}
function Dashboard({ request }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function loadTickets(signal) {
  setLoading(true);
  setError("");

  return fetchTicketData(
    request, signal, setTickets, setError, setLoading
  );
}

useEffect(() => {
  const controller = new AbortController();

  fetchTicketData(
    request,
    controller.signal,
    setTickets,
    setError,
    setLoading
  );

  return () => controller.abort();
}, [request]);
  const counts = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((ticket) => ticket.status === "open").length,
      inProgress: tickets.filter((ticket) => ticket.status === "in_progress")
        .length,
      resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
    }),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
  const query = normalizeSearch(search);

  return tickets.filter((ticket) => {
    const matchesSearch =
      !query ||
      normalizeSearch(ticket.title).includes(query) ||
      normalizeSearch(ticket.description).includes(query);

    return (
      matchesSearch &&
      (priorityFilter === "all" || ticket.priority === priorityFilter) &&
      (statusFilter === "all" || ticket.status === statusFilter)
    );
  });
}, [tickets, search, priorityFilter, statusFilter]);

  function openCreateForm() {
    setForm({ ...emptyForm });
    setEditingId(null);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(ticket) {
    setForm({
      title: ticket.title || "",
      description: ticket.description || "",
      category: ticket.category || "other",
      priority: ticket.priority || "medium",
      status: ticket.status || "open",
    });
    setEditingId(ticket._id);
    setFormError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setFormError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    };

    if (!payload.title || !payload.description) {
      setFormError("Please enter a title and description.");
      return;
    }

    setSaving(true);

    try {
      await request(
        editingId ? `${API_URL}/${encodeURIComponent(editingId)}` : API_URL,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      setShowForm(false);
      setEditingId(null);
      await loadTickets();
    } catch (err) {
      setFormError(err.message || "Could not save the ticket.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ticket) {
    if (!window.confirm(`Delete "${ticket.title}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(ticket._id);
    setError("");

    try {
      await request(`${API_URL}/${encodeURIComponent(ticket._id)}`, {
        method: "DELETE",
      });
      setTickets((current) =>
        current.filter((item) => item._id !== ticket._id)
      );
      if (editingId === ticket._id) {
        setShowForm(false);
        setEditingId(null);
      }
    } catch (err) {
      setError(err.message || "Could not delete the ticket.");
    } finally {
      setDeletingId(null);
    }
  }

  const stats = [
    { label: "Total tickets", value: counts.total, tone: "blue" },
    { label: "Open", value: counts.open, tone: "amber" },
    { label: "In progress", value: counts.inProgress, tone: "purple" },
    { label: "Resolved", value: counts.resolved, tone: "green" },
  ];

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#dashboard">
            <span className="brand-mark" aria-hidden="true">C</span>
            <span>CloudDesk</span>
          </a>
          <span className="topbar-label">IT Support Management</span>
        </div>
      </header>

      <main className="container" id="dashboard">
        <section className="page-heading">
          <div>
            <p className="eyebrow">SUPPORT OVERVIEW</p>
            <h1>Ticket dashboard</h1>
            <p className="subtitle">
              Manage and track your IT support requests in one place.
            </p>
          </div>
          <button className="button button-primary" onClick={openCreateForm}>
            <span aria-hidden="true">＋</span> New ticket
          </button>
        </section>

        <section className="stats-grid" aria-label="Ticket summary">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.tone}`} aria-hidden="true">
                {stat.label.charAt(0)}
              </div>
              <div>
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">{loading ? "—" : stat.value}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="ticket-panel" aria-labelledby="tickets-heading">
          <div className="panel-heading">
            <div>
              <h2 id="tickets-heading">Tickets</h2>
              <p>Search and manage your support requests.</p>
            </div>
            {!loading && (
              <span className="result-count">
                {filteredTickets.length}{" "}
                {filteredTickets.length === 1 ? "ticket" : "tickets"}
              </span>
            )}
          </div>

          <div className="filters">
            <label className="search-field">
              <span className="sr-only">Search tickets</span>
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search title or description..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              <span className="sr-only">Filter by priority</span>
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
              >
                <option value="all">All priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
          </div>

          {error && (
            <div className="alert" role="alert">
              <span>{error}</span>
              <button className="text-button" onClick={() => loadTickets()}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="state" role="status">Loading tickets...</div>
          ) : error && tickets.length === 0 ? null : filteredTickets.length === 0 ? (
            <div className="state">
              <div className="empty-icon" aria-hidden="true">✓</div>
              <h3>{tickets.length ? "No matching tickets" : "No tickets yet"}</h3>
              <p>
                {tickets.length
                  ? "Try changing your search or filters."
                  : "Create your first ticket to get started."}
              </p>
              {!tickets.length && (
                <button className="button button-secondary" onClick={openCreateForm}>
                  Create a ticket
                </button>
              )}
            </div>
          ) : (
            <div className="ticket-list">
              {filteredTickets.map((ticket) => (
                <article className="ticket-card" key={ticket._id}>
                  <div className="ticket-main">
                    <div className="ticket-title-row">
                      <h3>{ticket.title}</h3>
                      <span className={`badge status-${ticket.status}`}>
                        {labels[ticket.status] || ticket.status}
                      </span>
                    </div>
                    <p className="ticket-description">{ticket.description}</p>
                    <div className="ticket-meta">
                      <span>{labels[ticket.category] || ticket.category}</span>
                      <span aria-hidden="true">•</span>
                      <span className={`priority priority-${ticket.priority}`}>
                        {labels[ticket.priority] || ticket.priority} priority
                      </span>
                      {ticket.createdAt && !Number.isNaN(Date.parse(ticket.createdAt)) && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span>
                            Created {new Date(ticket.createdAt).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="ticket-actions">
                    <button
                      className="button button-secondary button-small"
                      onClick={() => openEditForm(ticket)}
                      disabled={deletingId === ticket._id}
                    >
                      Edit
                    </button>
                    <button
                      className="button button-danger button-small"
                      onClick={() => handleDelete(ticket)}
                      disabled={deletingId !== null}
                    >
                      {deletingId === ticket._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="form-heading"
          >
            <div className="modal-heading">
              <div>
                <h2 id="form-heading">
                  {editingId ? "Edit ticket" : "Create ticket"}
                </h2>
                <p>Enter the details of the support request.</p>
              </div>
              <button
                className="close-button"
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && <div className="alert" role="alert">{formError}</div>}

              <label className="form-field">
                <span>Title</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Laptop won't connect to Wi-Fi"
                  required
                  autoFocus
                />
              </label>

              <label className="form-field">
                <span>Description</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the issue and any useful details..."
                  rows="4"
                  required
                />
              </label>

              <div className="form-grid">
                <label className="form-field">
                  <span>Category</span>
                  <select name="category" value={form.category} onChange={handleChange}>
                    <option value="hardware">Hardware</option>
                    <option value="software">Software</option>
                    <option value="network">Network</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Priority</span>
                  <select name="priority" value={form.priority} onChange={handleChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Status</span>
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </label>
              </div>

              <div className="modal-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button className="button button-primary" type="submit" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save changes" : "Create ticket"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
