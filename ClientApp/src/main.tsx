import React, { FormEvent, ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { CalendarDays, Check, ChevronDown, ListFilter, LogOut, Monitor, Moon, Pencil, Plus, Save, Sun, Tags, Trash2, X } from "lucide-react";
import "./styles.css";

type User = { id: string; email: string };
type Status = { id: string; title: string };
type Tag = { id: string; name: string };
type Theme = "light" | "dark" | "system";
type Todo = {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: number;
  status: Status;
  tags: Tag[];
};

const jsonHeaders = { "Content-Type": "application/json" };
const emptyForm = { id: "", title: "", description: "", dueDate: "", priority: 0, statusId: "", tagIds: [] as string[] };
const statusRank = new Map([["Todo", 0], ["In Progress", 1], ["Done", 2]]);
const themeStorageKey = "todo-theme";

function sortStatuses(items: Status[]) {
  return [...items].sort((a, b) => (statusRank.get(a.title) ?? 100) - (statusRank.get(b.title) ?? 100) || a.title.localeCompare(b.title));
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { credentials: "include", ...init });
  if (!response.ok) throw new Error(await response.text() || response.statusText);
  return response.status === 204 ? (undefined as T) : response.json();
}

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(themeStorageKey);
  return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [message, setMessage] = useState("");
  const [todoForm, setTodoForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusTitle, setStatusTitle] = useState("");
  const [tagName, setTagName] = useState("");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function applyTheme() {
      const resolved = theme === "system" ? (media.matches ? "dark" : "light") : theme;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.dataset.themePreference = theme;
      localStorage.setItem(themeStorageKey, theme);
    }
    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  async function loadAll() {
    const qs = new URLSearchParams();
    if (filterStatus) qs.set("statusId", filterStatus);
    if (filterTag) qs.set("tagId", filterTag);
    const [nextTodos, nextStatuses, nextTags] = await Promise.all([
      api<Todo[]>(`/todo${qs.size ? `?${qs}` : ""}`),
      api<Status[]>("/status"),
      api<Tag[]>("/tag")
    ]);
    setTodos(nextTodos);
    const sortedStatuses = sortStatuses(nextStatuses);
    setStatuses(sortedStatuses);
    setTags(nextTags);
    setTodoForm((form) => ({ ...form, statusId: form.statusId || sortedStatuses[0]?.id || "" }));
  }

  useEffect(() => {
    api<User>("/auth/me").then(setUser).catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (user) loadAll().catch((error) => setMessage(error.message));
  }, [user, filterStatus, filterTag]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    try {
      const result = await api<{ user: User }>(`/auth/${authMode}`, {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ email, password })
      });
      setUser(result.user);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed");
    }
  }

  function openNewTodo() {
    setTodoForm({ ...emptyForm, statusId: statuses[0]?.id || "" });
    setModalOpen(true);
  }

  function openEditTodo(todo: Todo) {
    setTodoForm({
      id: todo.id,
      title: todo.title,
      description: todo.description,
      dueDate: todo.dueDate?.slice(0, 10) || "",
      priority: todo.priority,
      statusId: todo.status.id,
      tagIds: todo.tags.map((tag) => tag.id)
    });
    setModalOpen(true);
  }

  async function saveTodo(event: FormEvent) {
    event.preventDefault();
    const payload = {
      title: todoForm.title,
      description: todoForm.description,
      dueDate: todoForm.dueDate || null,
      priority: Number(todoForm.priority),
      statusId: todoForm.statusId,
      tagIds: todoForm.tagIds
    };
    await api(todoForm.id ? `/todo/${todoForm.id}` : "/todo", {
      method: todoForm.id ? "PUT" : "POST",
      headers: jsonHeaders,
      body: JSON.stringify(payload)
    });
    setModalOpen(false);
    setTodoForm({ ...emptyForm, statusId: statuses[0]?.id || "" });
    await loadAll();
  }

  async function addStatus(title = statusTitle) {
    if (!title.trim()) return undefined;
    const status = await api<Status>("/status", { method: "POST", headers: jsonHeaders, body: JSON.stringify({ title }) });
    setStatusTitle("");
    await loadAll();
    return status;
  }

  async function addTag(name = tagName) {
    if (!name.trim()) return undefined;
    const tag = await api<Tag>("/tag", { method: "POST", headers: jsonHeaders, body: JSON.stringify({ name }) });
    setTagName("");
    await loadAll();
    return tag;
  }

  async function deleteTag(id: string) {
    try {
      await api(`/tag/${id}`, { method: "DELETE" });
      setFilterTag((value) => value === id ? "" : value);
      setTodoForm((form) => ({ ...form, tagIds: form.tagIds.filter((tagId) => tagId !== id) }));
      await loadAll();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete tag");
    }
  }

  const selectedTodo = useMemo(() => todos.find((todo) => todo.id === todoForm.id), [todos, todoForm.id]);

  if (!user) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <div className="auth-heading">
            <div className="brand-mark">TD</div>
            <div>
              <h1>Todo Dashboard</h1>
              <p>Manage tasks, statuses, tags.</p>
            </div>
          </div>
          <div className="auth-theme">
            <ThemeSwitch theme={theme} onThemeChange={setTheme} />
          </div>
          <form className="auth-form" onSubmit={submitAuth}>
            <div className="tabs" role="tablist" aria-label="Authentication mode">
              <button type="button" className={cx("tab", authMode === "login" && "is-active")} onClick={() => setAuthMode("login")}>Login</button>
              <button type="button" className={cx("tab", authMode === "register" && "is-active")} onClick={() => setAuthMode("register")}>Register</button>
            </div>
            <label className="field" htmlFor="auth-email">
              <span>Email</span>
              <input id="auth-email" type="email" placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label className="field" htmlFor="auth-password">
              <span>Password</span>
              <input id="auth-password" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>
            <button className="btn btn-primary" type="submit">{authMode === "login" ? "Login" : "Create account"}</button>
            {message && <p className="alert" role="alert">{message}</p>}
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">TD</div>
          <div>
            <strong>Todo</strong>
            <span>{user.email}</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Dashboard">
          <a className="nav-item is-active" href="#tasks"><ListFilter size={16} /> Tasks</a>
          <a className="nav-item" href="#filters"><Tags size={16} /> Filters</a>
        </nav>
          <button className="btn btn-ghost sidebar-logout" onClick={async () => { await api("/auth/logout", { method: "POST" }); setUser(null); }}>
            <LogOut size={16} /> Logout
          </button>
          <ThemeSwitch theme={theme} onThemeChange={setTheme} />
        </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Tasks</h1>
          </div>
          <button className="btn btn-primary" onClick={openNewTodo}><Plus size={16} /> New todo</button>
        </header>

        <section id="filters" className="toolbar">
          <div>
            <h2>Task list</h2>
            <p>{todos.length} visible</p>
          </div>
          <div className="filters">
            <ShadSelect label="Status" value={filterStatus} emptyLabel="All statuses" items={statuses.map((status) => ({ id: status.id, label: status.title }))} onChange={setFilterStatus} addValue={statusTitle} onAddValue={setStatusTitle} onAdd={() => addStatus()} addPlaceholder="New status" />
            <ShadSelect label="Tag" value={filterTag} emptyLabel="All tags" items={tags.map((tag) => ({ id: tag.id, label: tag.name }))} onChange={setFilterTag} addValue={tagName} onAddValue={setTagName} onAdd={() => addTag()} onDeleteItem={deleteTag} addPlaceholder="New tag" />
          </div>
          {message && <p className="inline-alert" role="alert">{message}</p>}
        </section>

        <section id="tasks" className="task-board" aria-label="Tasks">
          {todos.map((todo) => (
            <article key={todo.id} className="task-card">
              <div className="task-card-head">
                <div className="task-title">
                  <h3>{todo.title}</h3>
                  <p>{todo.description || "No description"}</p>
                </div>
                <div className="actions">
                  <button className="btn btn-outline btn-icon" aria-label={`Edit ${todo.title}`} onClick={() => openEditTodo(todo)}><Pencil size={16} /></button>
                  <button className="btn btn-outline btn-icon danger" aria-label={`Delete ${todo.title}`} onClick={async () => { await api(`/todo/${todo.id}`, { method: "DELETE" }); await loadAll(); }}><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="task-meta">
                <Badge>{todo.status.title}</Badge>
                <span className="date-cell">{todo.dueDate ? <><CalendarDays size={14} /> {todo.dueDate.slice(0, 10)}</> : "No due date"}</span>
                <span className="priority-chip">Priority {todo.priority}</span>
              </div>
              <div className="task-tags">
                {todo.tags.length ? todo.tags.map((tag) => <Badge variant="secondary" key={tag.id}>{tag.name}</Badge>) : <small>No tags</small>}
              </div>
            </article>
          ))}
          {!todos.length && (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Create a todo or clear filters.</p>
            </div>
          )}
        </section>
      </section>

      {modalOpen && (
        <div className="dialog-backdrop" role="presentation">
          <form className="dialog" onSubmit={saveTodo} role="dialog" aria-modal="true" aria-labelledby="todo-dialog-title">
            <div className="dialog-head">
              <div>
                <p className="eyebrow">Todo</p>
                <h2 id="todo-dialog-title">{selectedTodo ? "Edit todo" : "Create todo"}</h2>
              </div>
              <button className="btn btn-ghost btn-icon" type="button" aria-label="Close" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <label className="field" htmlFor="todo-title">
              <span>Title</span>
              <input id="todo-title" name="title" placeholder="Task title" value={todoForm.title} onChange={(event) => setTodoForm({ ...todoForm, title: event.target.value })} required />
            </label>
            <label className="field" htmlFor="todo-description">
              <span>Description</span>
              <textarea id="todo-description" name="description" placeholder="Details" value={todoForm.description} onChange={(event) => setTodoForm({ ...todoForm, description: event.target.value })} />
            </label>
            <div className="form-grid">
              <div className="field">
                <span>Status</span>
                <ShadSelect label="Status" value={todoForm.statusId} emptyLabel="Choose status" items={statuses.map((status) => ({ id: status.id, label: status.title }))} onChange={(id) => setTodoForm({ ...todoForm, statusId: id })} addValue={statusTitle} onAddValue={setStatusTitle} onAdd={async () => {
                  const status = await addStatus();
                  if (status) setTodoForm((form) => ({ ...form, statusId: status.id }));
                }} addPlaceholder="New status" compact />
              </div>
              <div className="field">
                <span>Tags</span>
                <ShadMultiSelect label="Tags" values={todoForm.tagIds} items={tags.map((tag) => ({ id: tag.id, label: tag.name }))} onChange={(tagIds) => setTodoForm({ ...todoForm, tagIds })} addValue={tagName} onAddValue={setTagName} onAdd={async () => {
                  const tag = await addTag();
                  if (tag) setTodoForm((form) => ({ ...form, tagIds: [...new Set([...form.tagIds, tag.id])] }));
                }} onDeleteItem={deleteTag} compact />
              </div>
              <label className="field" htmlFor="todo-priority">
                <span>Priority</span>
                <input id="todo-priority" name="priority" type="number" value={todoForm.priority} onChange={(event) => setTodoForm({ ...todoForm, priority: Number(event.target.value) })} />
              </label>
            </div>
            <label className="field" htmlFor="todo-due-date">
              <span>Due date</span>
              <input id="todo-due-date" name="dueDate" type="date" value={todoForm.dueDate} onChange={(event) => setTodoForm({ ...todoForm, dueDate: event.target.value })} />
            </label>
            <div className="dialog-actions">
              <button className="btn btn-outline" type="button" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" type="submit"><Save size={16} /> Save</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function ThemeSwitch({ theme, onThemeChange }: { theme: Theme; onThemeChange: (theme: Theme) => void }) {
  const nextTheme = theme === "system" ? "dark" : theme === "dark" ? "light" : "system";
  const Icon = theme === "system" ? Monitor : theme === "dark" ? Moon : Sun;
  return (
    <button className="btn btn-outline theme-switch" type="button" title={`Theme: ${theme}`} onClick={() => onThemeChange(nextTheme)}>
      <Icon size={16} />
      <span>{theme}</span>
    </button>
  );
}

function Badge({ children, variant = "default" }: { children: ReactNode; variant?: "default" | "secondary" }) {
  return <span className={cx("badge", variant === "secondary" && "badge-secondary")}>{children}</span>;
}

function ShadSelect(props: {
  label: string;
  value: string;
  emptyLabel: string;
  items: { id: string; label: string }[];
  onChange: (value: string) => void;
  addValue: string;
  onAddValue: (value: string) => void;
  onAdd: () => Promise<void>;
  onDeleteItem?: (id: string) => Promise<void>;
  addPlaceholder: string;
  compact?: boolean;
}) {
  const inputId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const current = props.items.find((item) => item.id === props.value)?.label || props.emptyLabel;

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (!popoverRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="select-popover" ref={popoverRef}>
      <button className="select-trigger" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>{props.compact ? current : `${props.label}: ${current}`}</span>
        <ChevronDown size={16} />
      </button>
      {open && <div className="popover-content">
        <button className="command-item" type="button" onClick={() => { props.onChange(""); setOpen(false); }}>
          {!props.value && <Check size={14} />} <span>{props.emptyLabel}</span>
        </button>
        {props.items.map((item) => (
          <div className="command-row" key={item.id}>
            <button className="command-item" type="button" onClick={() => { props.onChange(item.id); setOpen(false); }}>
              {props.value === item.id && <Check size={14} />} <span>{item.label}</span>
            </button>
            {props.onDeleteItem && (
              <button className="command-delete" type="button" aria-label={`Delete tag ${item.label}`} onClick={() => props.onDeleteItem?.(item.id)}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        <div className="command-add">
          <label className="sr-only" htmlFor={inputId}>{props.addPlaceholder}</label>
          <input id={inputId} name={props.addPlaceholder.replaceAll(" ", "-").toLowerCase()} value={props.addValue} onChange={(event) => props.onAddValue(event.target.value)} placeholder={props.addPlaceholder} />
          <button className="btn btn-outline btn-icon" type="button" onClick={props.onAdd}><Plus size={16} /></button>
        </div>
      </div>}
    </div>
  );
}

function ShadMultiSelect(props: {
  label: string;
  values: string[];
  items: { id: string; label: string }[];
  onChange: (values: string[]) => void;
  addValue: string;
  onAddValue: (value: string) => void;
  onAdd: () => Promise<void>;
  onDeleteItem?: (id: string) => Promise<void>;
  compact?: boolean;
}) {
  const inputId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const title = props.values.length ? `${props.values.length} selected` : "No tags";

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (!popoverRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="select-popover" ref={popoverRef}>
      <button className="select-trigger" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>{props.compact ? title : `${props.label}: ${title}`}</span>
        <ChevronDown size={16} />
      </button>
      {open && <div className="popover-content">
        {props.items.map((item) => (
          <div className="command-row" key={item.id}>
            <label className="check-row">
              <input type="checkbox" checked={props.values.includes(item.id)} onChange={(event) => {
                props.onChange(event.target.checked ? [...props.values, item.id] : props.values.filter((id) => id !== item.id));
              }} />
              <span>{item.label}</span>
            </label>
            {props.onDeleteItem && (
              <button className="command-delete" type="button" aria-label={`Delete tag ${item.label}`} onClick={() => props.onDeleteItem?.(item.id)}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        <div className="command-add">
          <label className="sr-only" htmlFor={inputId}>New tag</label>
          <input id={inputId} name="new-tag" value={props.addValue} onChange={(event) => props.onAddValue(event.target.value)} placeholder="New tag" />
          <button className="btn btn-outline btn-icon" type="button" onClick={props.onAdd}><Plus size={16} /></button>
        </div>
      </div>}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
