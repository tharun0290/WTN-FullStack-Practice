import React, {
  useState,
  useEffect,
  useContext,
  createContext,
  useRef,
} from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
  Outlet,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  GraduationCap,
  Users,
  BookOpen,
  ChartColumn,
  Calculator,
  LogOut,
  ArrowRight,
  Download,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Bookmark,
  Menu,
  X,
  ArrowUpDown,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  School,
  Target,
  Mail,
  LockKeyhole,
} from "lucide-react";
import { fields, RegistrationForm } from "./Editor";
import { Labs, Students, Courses, samples } from "./Labs";
const Auth = createContext();
function Brand() {
  return (
    <div className="brand">
      <GraduationCap size={32} /> Westbridge
    </div>
  );
}
function Access({ signup = false }) {
  const { api, setUser } = useContext(Auth),
    go = useNavigate(),
    [error, msg] = useState(""),
    [busy, set] = useState(false),
    [show, toggle] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (signup && data.password !== data.confirm)
      return msg("The passwords don’t match.");
    delete data.confirm;
    set(true);
    msg("");
    try {
      const account = await api(
        signup ? "auth/signup" : "auth/login",
        "POST",
        data,
      );
      setUser(account);
      go(account.role === "MEMBER" ? "/courses" : "/students", {
        replace: true,
      });
    } catch (err) {
      msg(err.message);
    } finally {
      set(false);
    }
  }
  return (
    <div className="access">
      <aside>
        <Brand />
        <div>
          <h2>Academic portal</h2>
          <p>Westbridge Institute of Technology</p>
        </div>
      </aside>
      <main>
        <form onSubmit={submit}>
          <div className="compact">
            <Brand />
          </div>
          <small>WESTBRIDGE / CAMPUS ACCESS</small>
          <h1>{signup ? "Create an account" : "Welcome back"}</h1>
          <p>
            {signup
              ? "Save courses and plan your studies with a personal account."
              : "Sign in to your campus workspace."}
          </p>
          {signup && (
            <label>
              Full name
              <input
                name="name"
                required
                autoComplete="name"
                placeholder="Your full name"
                pattern=".*\S.*"
                maxLength={80}
              />
            </label>
          )}
          <label>
            {signup ? "Email address" : "Email or username"}
            <span className="input">
              <Mail />
              <input
                required
                name={signup ? "email" : "username"}
                type={signup ? "email" : "text"}
                autoComplete="username"
                placeholder={
                  signup ? "you@example.com" : "Enter email or username"
                }
              />
            </span>
          </label>
          <label>
            Password
            <span className="input">
              <LockKeyhole />
              <input
                required
                name="password"
                type={show ? "text" : "password"}
                minLength={signup ? 10 : 1}
                maxLength={128}
                placeholder={
                  signup ? "At least 10 characters" : "Enter password"
                }
                autoComplete={signup ? "new-password" : "current-password"}
              />
              <button
                type="button"
                className="icon"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => toggle(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </label>
          {signup && (
            <label>
              Confirm password
              <input
                required
                name="confirm"
                autoComplete="new-password"
                type={show ? "text" : "password"}
                placeholder="Repeat password"
              />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
            <ArrowRight />
          </button>
          <p className="switch">
            {signup ? "Already registered?" : "New to Westbridge?"}{" "}
            <Link to={signup ? "/" : "/signup"}>
              {signup ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
function Frame() {
  const { user, setUser } = useContext(Auth),
    [open, toggle] = useState(false);
  const member = user.role === "MEMBER";
  return (
    <div className="shell">
      <aside className={open ? "open" : ""}>
        <Brand />
        <small>WORKSPACE</small>
        {[
          [Users, "Students"],
          [BookOpen, "Courses"],
          [ChartColumn, "Marks"],
          [Calculator, "Tools"],
        ].map(([Icon, label]) =>
          member && ["Students", "Marks"].includes(label) ? null : (
            <NavLink
              key={label}
              onClick={() => toggle(false)}
              to={"/" + label.toLowerCase()}
            >
              <Icon />
              {label}
            </NavLink>
          ),
        )}
        <div className="profile">
          <span className="avatar">{user.name[0]}</span>
          <div>
            {user.name}
            <small>{user.role}</small>
          </div>
          <button
            aria-label="Sign out"
            title="Sign out"
            className="icon"
            onClick={() => setUser(null)}
          >
            <LogOut />
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button
            className="mobile icon"
            onClick={() => toggle(!open)}
            aria-label="Toggle navigation"
          >
            {open ? <X /> : <Menu />}
          </button>
          <School />
          Westbridge Institute of Technology
          <span>
            {new Date().toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
function Dialog({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <button className="icon close" aria-label="Close" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
function exportRows(rows, keys, kind) {
  const escape = (v) => {
    let s = String(v ?? "");
    if (/^\s*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const csv = [keys, ...rows.map((s) => keys.map((k) => s[k]))]
    .map((row) => row.map(escape).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv" }),
  );
  a.download = kind + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function Summary({ rows }) {
  const avg = rows.length
    ? rows.reduce((a, s) => a + s.marks, 0) / rows.length
    : 0;
  return (
    <div className="stats">
      {[
        [Users, "Total students", rows.length],
        [School, "Departments", new Set(rows.map((s) => s.department)).size],
        [
          ChartColumn,
          "Average marks",
          rows.length ? avg.toFixed(1) + "%" : "—",
        ],
        [Target, "Below 40%", rows.filter((s) => s.marks < 40).length],
      ].map(([Icon, label, value]) => (
        <article key={label}>
          <span>
            <Icon />
          </span>
          <div>
            {label}
            <strong>{value}</strong>
          </div>
        </article>
      ))}
    </div>
  );
}
function Dashboard({ kind }) {
  const { api, user } = useContext(Auth),
    [rows, set] = useState([]),
    [q, search] = useState(""),
    [edit, form] = useState(null),
    [deleting, remove] = useState(null),
    [status, msg] = useState("Loading…"),
    [notes, notify] = useState([]),
    [dept, filter] = useState(""),
    [order, sort] = useState(["", 1]),
    [page, move] = useState(0),
    [busy, setBusy] = useState(false),
    [savedOnly, only] = useState(false);
  const key = "westbridge.saved." + user.username;
  const [saved, book] = useState(() =>
    JSON.parse(localStorage.getItem(key) || "[]"),
  );
  const students = kind === "students",
    courses = kind === "courses",
    member = user.role === "MEMBER",
    canWrite = ["ADMIN", "FACULTY"].includes(user.role);
  const idKey = students ? "studentId" : "id",
    id = (s) => s[idKey],
    keys = [idKey, ...Object.keys(fields[kind])];
  async function load() {
    let data = await api(kind);
    if (students) {
      let n = 1;
      while (data.length === n * 100)
        data = data.concat(await api("students?page=" + n++));
    }
    set(data);
    msg("");
    if (kind === "marks")
      api("marks/notifications")
        .then(notify)
        .catch(() => notify([]));
  }
  useEffect(() => {
    load().catch((e) => msg(e.message));
  }, []);
  async function change(s, del = false) {
    if (busy) return;
    setBusy(true);
    msg("");
    try {
      await api(
        kind + (id(s) ? "/" + id(s) : ""),
        del ? "DELETE" : id(s) ? "PUT" : "POST",
        del ? undefined : s,
      );
      form(null);
      remove(null);
      filter("");
      search("");
      move(0);
      await load();
      msg(del ? "Record deleted." : "Changes saved.");
    } catch (e) {
      msg(e.message);
    } finally {
      setBusy(false);
    }
  }
  const filtered = rows.filter(
    (s) =>
      (!savedOnly || saved.includes(s.id)) &&
      (!dept || s.department === dept) &&
      Object.values(s).join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  if (order[0])
    filtered.sort(
      (a, b) =>
        String(a[order[0]]).localeCompare(String(b[order[0]]), undefined, {
          numeric: true,
        }) * order[1],
    );
  const last = Math.max(0, Math.ceil(filtered.length / 10) - 1),
    current = Math.min(page, last);
  const close = () => {
    form(null);
    remove(null);
    msg("");
  };
  return (
    <>
      <div className="title">
        <div>
          <h1>
            {students
              ? "Student directory"
              : courses
                ? "Course catalog"
                : "Marks register"}
          </h1>
          <p>
            {students
              ? "Review academic performance and student profiles."
              : courses
                ? "Explore courses and bookmark your favorites."
                : "Track results by student and course ID."}
          </p>
        </div>
        <div className="actions">
          {!member && (
            <button
              className="secondary"
              disabled={!filtered.length}
              onClick={() => exportRows(filtered, keys, kind)}
            >
              <Download />
              Export CSV
            </button>
          )}
          {canWrite && (
            <button
              onClick={() => {
                msg("");
                form({});
              }}
            >
              <Plus />
              Add {kind.slice(0, -1)}
            </button>
          )}
        </div>
      </div>
      {students && <Summary rows={rows} />}
      {!edit && !deleting && status && <p role="status">{status}</p>}
      <section>
        <div className="tools">
          <span className="input">
            <Search />
            <input
              aria-label="Search"
              placeholder={"Search " + kind + "…"}
              value={q}
              onChange={(e) => {
                search(e.target.value);
                move(0);
              }}
            />
          </span>
          {students && (
            <select
              aria-label="Department"
              value={dept}
              onChange={(e) => {
                filter(e.target.value);
                move(0);
              }}
            >
              <option value="">All departments</option>
              {Array.from(new Set(rows.map((s) => s.department)))
                .sort()
                .map((d) => (
                  <option key={d}>{d}</option>
                ))}
            </select>
          )}
          {courses && (
            <button
              className={savedOnly ? "" : "secondary"}
              onClick={() => {
                only(!savedOnly);
                move(0);
              }}
            >
              <Bookmark />
              Saved ({rows.filter((r) => saved.includes(r.id)).length})
            </button>
          )}
          <button
            className="icon"
            aria-label="Refresh"
            onClick={() => {
              msg("Loading…");
              load().catch((e) => msg(e.message));
            }}
          >
            <RefreshCw />
          </button>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {keys
                  .filter(
                    (k) =>
                      !students ||
                      !["studentId", "email", "gender"].includes(k),
                  )
                  .map((k) => (
                    <th key={k}>
                      <button
                        onClick={() =>
                          sort([k, order[0] === k ? -order[1] : 1])
                        }
                      >
                        {fields[kind][k] || "ID"}
                        <ArrowUpDown />
                      </button>
                    </th>
                  ))}
                {(courses || canWrite) && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(current * 10, current * 10 + 10).map((s) => (
                <tr key={id(s)}>
                  {students ? (
                    <>
                      <td>
                        <Link className="person" to={String(id(s))}>
                          <span className="avatar">
                            {s.studentName
                              .split(" ")
                              .map((w) => w[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                          <div>
                            {s.studentName}
                            <span>{s.email}</span>
                          </div>
                        </Link>
                      </td>
                      <td>{s.rollNumber || "—"}</td>
                      <td>
                        <span className="tag">{s.department}</span>
                      </td>
                      <td>
                        <div className="grade">
                          {s.marks}%<progress max="100" value={s.marks} />
                        </div>
                      </td>
                    </>
                  ) : (
                    keys.map((k) => <td key={k}>{s[k]}</td>)
                  )}
                  {(courses || canWrite) && (
                    <td>
                      <div className="actions">
                        {courses && (
                          <button
                            aria-label="Bookmark course"
                            aria-pressed={saved.includes(s.id)}
                            className="icon"
                            onClick={() => {
                              let next = saved.includes(s.id)
                                ? saved.filter((v) => v !== s.id)
                                : [...saved, s.id];
                              book(next);
                              localStorage.setItem(key, JSON.stringify(next));
                            }}
                          >
                            <Bookmark />
                          </button>
                        )}
                        {canWrite && (
                          <button
                            className="icon"
                            aria-label="Edit"
                            onClick={() => {
                              msg("");
                              form(s);
                            }}
                          >
                            <Pencil />
                          </button>
                        )}
                        {user.role === "ADMIN" && (
                          <button
                            className="icon danger"
                            aria-label="Delete"
                            onClick={() => {
                              msg("");
                              remove(s);
                            }}
                          >
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && !status && (
          <p className="empty">No matching records</p>
        )}
        <footer>
          {filtered.length} records
          <button
            className="secondary"
            disabled={!current}
            onClick={() => move(current - 1)}
          >
            Previous
          </button>
          {current + 1} / {last + 1}
          <button
            className="secondary"
            disabled={current >= last}
            onClick={() => move(current + 1)}
          >
            Next
          </button>
        </footer>
      </section>
      {edit && (
        <Dialog close={close}>
          <RegistrationForm
            kind={kind}
            initial={edit}
            save={change}
            cancel={close}
          />
          {status && <p role="alert">{status}</p>}
        </Dialog>
      )}
      {deleting && (
        <Dialog close={close}>
          <h2>Delete this record?</h2>
          <p>
            {deleting.studentName || deleting.name || "Score #" + id(deleting)}{" "}
            will be removed permanently.
          </p>
          <button disabled={busy} onClick={() => change(deleting, true)}>
            Confirm deletion
          </button>
          <p>{status}</p>
        </Dialog>
      )}
      {notes.length > 0 && (
        <section className="pad">
          <h2>Registration activity</h2>
          {notes.map((n, i) => (
            <p key={i}>{n}</p>
          ))}
        </section>
      )}
    </>
  );
}
function Details() {
  const { id } = useParams(),
    { api } = useContext(Auth),
    [s, set] = useState(),
    [error, msg] = useState("Loading…");
  useEffect(() => {
    api("students/" + id)
      .then(set)
      .catch((e) => msg(e.message));
  }, [id]);
  return (
    <>
      <Link to="/students">← Student directory</Link>
      {s ? (
        <section className="pad">
          <h1>{s.studentName}</h1>
          {Object.entries(fields.students).map(([k, label]) => (
            <p key={k}>
              {label} · <b>{s[k]}</b>
            </p>
          ))}
          <button onClick={() => window.print()}>Print profile</button>
        </section>
      ) : (
        <p>{error}</p>
      )}
    </>
  );
}
export default function App() {
  const [user, setUser] = useState(null);
  async function api(path, method = "GET", body) {
    const res = await fetch("/api/" + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(user ? { Authorization: "Bearer " + user.token } : {}),
      },
      body: JSON.stringify(body),
    });
    if (res.status === 401) {
      setUser(null);
      throw Error(
        user
          ? "Session expired. Sign in again."
          : "Incorrect username or password.",
      );
    }
    if (res.status === 409)
      throw Error(
        path === "auth/signup"
          ? "This email is registered. Try signing in."
          : "That email or roll number is already in use.",
      );
    if (!res.ok)
      throw Error(
        res.status === 400
          ? "Check the required fields and try again."
          : "Request failed. Please try again.",
      );
    return res.status === 204 ? null : res.json();
  }
  const member = user?.role === "MEMBER";
  return (
    <Auth.Provider value={{ user, setUser, api }}>
      <Routes>
        {!user ? (
          <>
            <Route path="/signup" element={<Access key="create" signup />} />
            <Route path="*" element={<Access key="login" />} />
          </>
        ) : (
          <Route element={<Frame />}>
            {Object.keys(fields)
              .filter((k) => !member || k === "courses")
              .map((k) => (
                <Route
                  key={k}
                  path={k}
                  element={<Dashboard key={k} kind={k} />}
                />
              ))}
            {!member && <Route path="students/:id" element={<Details />} />}
            <Route
              path="tools"
              element={
                <>
                  <h1>Study tools</h1>
                  <section className="pad">
                    <Labs />
                  </section>
                  <details>
                    <summary>Sample student and course data</summary>
                    <Students rows={samples} />
                    <Courses
                      rows={[{ name: "Design" }, { name: "Computing" }]}
                    />
                  </details>
                </>
              }
            />
            <Route
              path="*"
              element={
                <Navigate replace to={member ? "/courses" : "/students"} />
              }
            />
          </Route>
        )}
      </Routes>
    </Auth.Provider>
  );
}
