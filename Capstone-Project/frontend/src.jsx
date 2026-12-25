import React, {
  useState as state,
  useEffect,
  createContext,
  useContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useNavigate,
  Navigate,
  NavLink,
} from "react-router-dom";
import {
  Eye,
  EyeOff,
  Heart,
  X,
  ArrowUpRight,
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Star,
  MapPin,
  LogOut,
  ArrowRight,
  Bell,
  UserRound,
  Trash2,
  Check,
  Store,
  Truck,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/fraunces/index.css";
import "./style.css";
import "./tibista.css";
const AppContext = createContext();
const useApp = () => useContext(AppContext);
const money = (n) => "₹" + n.toLocaleString("en-IN");
const steps = [
  "UNPAID",
  "PAID",
  "PREPARING",
  "READY",
  "ASSIGNED",
  "ON_THE_WAY",
  "DELIVERED",
];
const label = (s) => s.replaceAll("_", " ").toLowerCase();
const categories = [
  "Biryani",
  "Pizza",
  "Noodles",
  "Mains",
  "Burgers",
  "Starters",
  "Tiffins",
  "Desserts",
  "Drinks",
  "Snacks",
  "Starters",
  "Tiffins",
  "Snacks",
  "Starters",
  "Biryani",
  "Tiffins",
  "Desserts",
  "Drinks",
];
const groups = [
  ["All dishes", null],
  ["Tiffins", 6],
  ["Biryani", 0],
  ["Snacks", 9],
  ["Starters", 10],
  ["Mains", 3],
  ["Pizza", 1],
  ["Noodles", 2],
  ["Burgers", 4],
  ["Desserts", 7],
  ["Drinks", 8],
];
function Photo({ n }) {
  return (
    <div
      className="photo"
      style={{
        backgroundImage: n >= 9 ? "url(/more.webp)" : "url(/menu.webp)",
        backgroundPosition:
          (n % 3) * 50 + "% " + Math.floor((n % 9) / 3) * 50 + "%",
      }}
    />
  );
}
function App() {
  const [session, login] = state(null),
    [shops, S] = state([]),
    [dishes, D] = state([]),
    [reviews, R] = state([]),
    [cart, C] = state({}),
    [error, E] = state(""),
    [busy, B] = state(false),
    [loading, L] = state(true);
  const go = useNavigate(),
    user = session?.user,
    kind = user?.kind;
  async function api(path, method = "GET", body) {
    const response = await fetch("/api/" + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(session ? { Authorization: "Bearer " + session.token } : {}),
      },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      throw Error("Service unavailable. Check the API connection.");
    }
    if (response.status === 401 && session) {
      out();
      throw Error("Session expired. Please sign in again.");
    }
    if (response.status === 409 && path === "auth/signup")
      throw Error("That email is registered. Sign in instead.");
    if (!response.ok)
      throw Error(
        data?.message ||
          (response.status === 401
            ? "Check your email and password."
            : response.status === 403
              ? "Access denied."
              : "Request failed. Please retry."),
      );
    return data;
  }
  async function run(f) {
    if (busy) return;
    B(true);
    E("");
    try {
      await f();
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  async function refresh() {
    const [shops, dishes, reviews] = await Promise.all(
      ["restaurants", "menu", "orders/reviews"].map((p) => api(p)),
    );
    S(shops);
    D(dishes.filter((d) => shops.some((s) => s.id === d.restaurantId)));
    R(reviews);
    L(false);
  }
  useEffect(() => {
    run(refresh);
  }, []);
  const items = dishes.filter((d) => cart[d.id]);
  function change(d, n) {
    if (
      n > 0 &&
      items.length &&
      items[0].restaurantId !== d.restaurantId &&
      !confirm("Start a new bag for this restaurant?")
    )
      return;
    const next =
      items.length && items[0].restaurantId !== d.restaurantId
        ? {}
        : { ...cart };
    next[d.id] = Math.min(20, (next[d.id] || 0) + n);
    if (next[d.id] <= 0) delete next[d.id];
    C(next);
  }
  function out() {
    login(null);
    C({});
    E("");
    go("/");
  }
  const count = items.reduce((a, d) => a + cart[d.id], 0);
  const landing =
    kind === "OWNER"
      ? "/manage"
      : kind === "CUSTOMER"
        ? count
          ? "/cart"
          : "/"
        : "/orders";
  return (
    <AppContext.Provider
      value={{
        api,
        run,
        refresh,
        user,
        kind,
        shops,
        dishes,
        reviews,
        cart,
        items,
        change,
        C,
        login,
        session,
        go,
        busy,
        E,
      }}
    >
      <header>
        <nav>
          <Link className="brand" to="/">
            <img src="/mark.svg" alt="" />
            Tibista
          </Link>
          <span className="place">
            <MapPin />
            Hyderabad
          </span>
          <NavLink className="explore" to="/">
            Explore
          </NavLink>
          {user && (
            <NavLink to="/orders">
              {kind === "RIDER" ? "Deliveries" : "Orders"}
            </NavLink>
          )}
          {kind === "OWNER" && <NavLink to="/manage">Kitchen</NavLink>}
          {user ? (
            <>
              <Link className="profile" to="/account">
                <UserRound />
                {user.name}
              </Link>
              <button className="plain" onClick={out} aria-label="Sign out">
                <LogOut />
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="signupLink" to="/signup">
                Sign up
              </Link>
            </>
          )}
          {(!user || kind === "CUSTOMER") && (
            <Link className="btn" to="/cart">
              <ShoppingBag />
              Bag · {count}
            </Link>
          )}
        </nav>
      </header>
      <main>
        {error && (
          <div role="alert">
            {error}
            <button className="plain" onClick={() => E("")}>
              Dismiss
            </button>
          </div>
        )}
        {loading ? (
          <button onClick={() => run(refresh)}>
            {busy ? "Loading local kitchens…" : "Retry connection"}
          </button>
        ) : (
          <Routes>
            <Route path="/" element={<Explore />} />
            <Route
              path="/login"
              element={
                user ? <Navigate replace to={landing} /> : <Login key="login" />
              }
            />
            <Route
              path="/signup"
              element={
                user ? (
                  <Navigate replace to={landing} />
                ) : (
                  <Login key="signup" signup />
                )
              }
            />
            <Route path="/cart" element={<Cart />} />
            <Route
              path="/orders"
              element={user ? <Orders /> : <Navigate to="/login" />}
            />
            <Route
              path="/account"
              element={user ? <Account /> : <Navigate to="/login" />}
            />
            <Route
              path="/manage"
              element={kind === "OWNER" ? <Kitchen /> : <Navigate to="/" />}
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        )}
      </main>
      <footer>
        <b>Tibista · Hyderabad</b>
        <span>Demo ordering · No real charges or deliveries</span>
        <Link to="/">Explore menu ↑</Link>
      </footer>
    </AppContext.Provider>
  );
}
function Quantity({ dish: d }) {
  const { cart, change } = useApp();
  return cart[d.id] ? (
    <div className="counter">
      <button aria-label="Decrease" onClick={() => change(d, -1)}>
        <Minus />
      </button>
      {cart[d.id]}
      <button aria-label="Increase" onClick={() => change(d, 1)}>
        <Plus />
      </button>
    </div>
  ) : (
    <button className="add" onClick={() => change(d, 1)}>
      <Plus />
      Add
    </button>
  );
}
function Explore() {
  const { shops, dishes, reviews, kind, change } = useApp(),
    [q, Q] = state(""),
    [cuisine, F] = state("All"),
    [veg, V] = state(false),
    [sort, T] = state("Recommended"),
    [shop, H] = state(0),
    [group, G] = state("All dishes"),
    [savedOnly, Only] = state(false),
    [saved, Save] = state(() => {
      try {
        return JSON.parse(localStorage.getItem("tibista:favorites") || "[]");
      } catch {
        return [];
      }
    });
  function favorite(id) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    Save(next);
    try {
      localStorage.setItem("tibista:favorites", JSON.stringify(next));
    } catch {}
  }
  function clear() {
    G("All dishes");
    F("All");
    H(0);
    V(false);
    Only(false);
    Q("");
  }
  const restaurant = (id) => shops.find((s) => s.id === id);
  const visible = dishes.filter((d) => {
    let s = restaurant(d.restaurantId);
    return (
      (!shop || s.id === shop) &&
      (!savedOnly || saved.includes(d.id)) &&
      (group === "All dishes" || categories[d.photo] === group) &&
      (!veg || d.veg) &&
      (cuisine === "All" || cuisine === s.cuisine) &&
      [d.name, s.name, s.cuisine, categories[d.photo]]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase())
    );
  });
  if (sort !== "Recommended")
    visible.sort(
      (a, b) => (a.price - b.price) * (sort === "Price: low first" ? 1 : -1),
    );
  return (
    <>
      <section className="hero">
        <div>
          <small>FOOD DELIVERY IN HYDERABAD</small>
          <h1>
            From morning tiffins
            <br />
            to midnight <em>biryani.</em>
          </h1>
          <label className="search">
            <Search />
            <input
              aria-label="Search"
              placeholder="Search dishes or restaurants"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            {q && (
              <button
                aria-label="Clear search"
                className="plain"
                onClick={() => Q("")}
              >
                <X />
              </button>
            )}
          </label>
        </div>
      </section>
      <div className="categories" aria-label="Food categories">
        {groups.map(([name, n]) => (
          <button
            key={name}
            aria-pressed={group === name}
            onClick={() => {
              clear();
              G(name);
            }}
          >
            {n == null ? (
              <span className="all">
                <img src="/mark.svg" alt="" />
              </span>
            ) : (
              <Photo n={n} />
            )}
            {name}
          </button>
        ))}
      </div>
      <div className="results">
        <div>
          <h2>
            {shop
              ? restaurant(shop)?.name
              : group === "All dishes"
                ? "Explore the menu"
                : group}
          </h2>
          <span>
            {visible.length} {visible.length === 1 ? "dish" : "dishes"}
          </span>
        </div>
        <div className="filters">
          <button
            className={savedOnly ? "selected" : "soft"}
            aria-pressed={savedOnly}
            onClick={() => Only(!savedOnly)}
          >
            <Heart />
            Saved
          </button>
          <select
            aria-label="Cuisine"
            value={cuisine}
            onChange={(e) => {
              F(e.target.value);
              H(0);
            }}
          >
            <option value="All">All cuisines</option>
            {[...new Set(shops.map((s) => s.cuisine))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className={veg ? "selected" : "soft"} onClick={() => V(!veg)}>
            <i />
            Veg only
          </button>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => T(e.target.value)}
          >
            {["Recommended", "Price: low first", "Price: high first"].map(
              (o) => (
                <option key={o}>{o}</option>
              ),
            )}
          </select>
        </div>
      </div>
      {(shop > 0 ||
        savedOnly ||
        veg ||
        q ||
        group !== "All dishes" ||
        cuisine !== "All") && (
        <button className="plain reset" onClick={clear}>
          <X />
          Clear filters
        </button>
      )}
      {shop > 0 && (
        <details>
          <summary>Customer reviews</summary>
          {reviews
            .filter((v) => v.restaurantId === shop)
            .map((v, i) => (
              <p key={i}>
                {v.rating}/5 · {v.review}
              </p>
            ))}
        </details>
      )}
      <div className="grid">
        {visible.map((d) => {
          const s = restaurant(d.restaurantId),
            ratings = reviews.filter((v) => v.restaurantId === s.id);
          return (
            <article key={d.id}>
              <button
                className="heart"
                aria-pressed={saved.includes(d.id)}
                aria-label={"Save " + d.name}
                onClick={() => favorite(d.id)}
              >
                <Heart />
              </button>
              <Photo n={d.photo} />
              <div className="inside">
                <div className="row">
                  <button
                    className="plain"
                    onClick={() => {
                      clear();
                      H(s.id);
                    }}
                  >
                    {s.name} <ArrowUpRight />
                  </button>
                  <span className="rating">
                    <Star />
                    {ratings.length
                      ? (
                          ratings.reduce((a, r) => a + r.rating, 0) /
                          ratings.length
                        ).toFixed(1)
                      : "New"}
                  </span>
                </div>
                <h3>
                  <i className={d.veg ? "" : "meat"} />
                  {d.name}
                </h3>
                <div className="row">
                  <b>{money(d.price)}</b>
                  {(!kind || kind === "CUSTOMER") && <Quantity dish={d} />}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!visible.length && (
        <p>No dishes match these filters. Try another cuisine or search.</p>
      )}
    </>
  );
}
function Login({ signup = false }) {
  const { api, run, login, go, items, busy, E } = useApp();
  const [show, toggle] = state(false),
    [issue, report] = state(""),
    [owner, setOwner] = state(false);
  useEffect(() => {
    E("");
    window.scrollTo(0, 0);
  }, [signup]);
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (signup) {
      data.name = data.name.trim();
      if (!data.name) return report("Enter your full name.");
      if (data.password !== data.confirm)
        return report("Passwords don’t match. Please try again.");
      delete data.confirm;
      data.kind = owner ? "OWNER" : "CUSTOMER";
    }
    data.email = data.email.trim();
    report("");
    run(async () => {
      const result = await api(
        signup ? "auth/signup" : "auth/login",
        "POST",
        data,
      );
      login(result);
    });
  }
  return (
    <section className="access">
      <aside>
        <div>
          <small>TIBISTA · HYDERABAD</small>
          <h2>
            {owner
              ? "Bring your kitchen online."
              : "Good food, closer to home."}
          </h2>
        </div>
      </aside>
      <form onSubmit={submit} onChange={() => report("")}>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        <p>
          {signup ? "Already have an account? " : "New to Tibista? "}
          <Link to={signup ? "/login" : "/signup"}>
            {signup ? "Sign in" : "Sign up"}
          </Link>
        </p>
        {signup && (
          <>
            <div className="switcher">
              {["Customer", "Restaurant owner"].map((name, i) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={owner === !!i}
                  onClick={() => setOwner(!!i)}
                >
                  {name}
                </button>
              ))}
            </div>
            <label>
              Full name
              <input
                autoComplete="name"
                required
                name="name"
                placeholder="Your full name"
                maxLength={80}
              />
            </label>
          </>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={150}
            required
            placeholder="you@example.com"
          />
        </label>
        <label htmlFor="pass">Password</label>
        <div className="pass">
          <input
            id="pass"
            type={show ? "text" : "password"}
            name="password"
            required
            minLength={signup ? 10 : 1}
            maxLength={128}
            autoComplete={signup ? "new-password" : "current-password"}
            placeholder={
              signup ? "At least 10 characters" : "Enter your password"
            }
          />
          <button
            type="button"
            className="plain"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => toggle(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {signup && (
          <label>
            Confirm password
            <input
              required
              name="confirm"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              maxLength={128}
              placeholder="Repeat your password"
            />
          </label>
        )}
        {issue && <p role="alert">{issue}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
          <ArrowRight />
        </button>
      </form>
    </section>
  );
}
function Cart() {
  const { user, items, cart, api, run, go, C, busy } = useApp();
  if (!items.length)
    return (
      <section className="panel">
        <h2>Your bag is empty</h2>
        <Link to="/">Browse the menu →</Link>
      </section>
    );
  return (
    <form
      className="compact panel"
      onSubmit={(e) => {
        e.preventDefault();
        if (!user) return go("/login");
        const address = e.target.address.value;
        run(async () => {
          await api("orders", "POST", { address, quantities: cart });
          C({});
          go("/orders");
        });
      }}
    >
      <h2>Your bag</h2>
      {items.map((d) => (
        <div className="row line" key={d.id}>
          <Photo n={d.photo} />
          <div>
            {d.name}
            <p>{money(cart[d.id] * d.price)}</p>
          </div>
          <Quantity dish={d} />
        </div>
      ))}
      <div className="row">
        <h3>Total</h3>
        <b>{money(items.reduce((a, d) => a + cart[d.id] * d.price, 0))}</b>
      </div>
      {user && (
        <label>
          Delivery address
          <textarea
            name="address"
            required
            minLength="6"
            maxLength="200"
            defaultValue={user.address || ""}
          />
        </label>
      )}
      <button disabled={busy}>
        {user ? "Place order" : "Sign in to order"}
        <ArrowRight />
      </button>
      <p>Review the total before confirming a simulated payment.</p>
    </form>
  );
}
function Orders() {
  const { api, run, kind, busy, E } = useApp(),
    [rows, set] = state(null),
    [notes, N] = state([]);
  async function load() {
    set(await api("orders"));
    if (kind === "CUSTOMER") N(await api("notifications"));
  }
  useEffect(() => {
    const reload = () => load().catch((e) => E(e.message));
    reload();
    let timer = setInterval(reload, 6000);
    return () => clearInterval(timer);
  }, []);
  function action(path, body, method = "POST") {
    run(async () => {
      await api(path, method, body);
      await load();
    });
  }
  return (
    <>
      <div className="row">
        <h2>{kind === "RIDER" ? "Delivery board" : "Orders"}</h2>
        <button className="soft" onClick={() => run(load)}>
          Refresh
        </button>
      </div>
      {kind === "ADMIN" && rows && (
        <h3>
          {rows.length} orders ·{" "}
          {money(
            rows.filter((p) => p.paymentRef).reduce((a, p) => a + p.total, 0),
          )}{" "}
          simulated revenue
        </h3>
      )}
      {!!notes.length && (
        <details>
          <summary>
            <Bell /> {notes[0].message}
          </summary>
          {notes.slice(1).map((n) => (
            <p key={n.id}>{n.message}</p>
          ))}
        </details>
      )}
      {!rows
        ? "Loading orders…"
        : !rows.length
          ? "No orders yet."
          : rows.map((p) => (
              <section key={p.id} className="panel">
                <div className="row">
                  <h3>
                    #{p.id} · {p.restaurant}
                  </h3>
                  <b>{money(p.total)}</b>
                </div>
                <p>{p.items}</p>
                <p>{p.address}</p>
                <b className="status">{label(p.stage)}</b>
                {p.rider && (
                  <p>
                    <Truck /> {p.rider}
                  </p>
                )}
                <div className="track">
                  {steps.map((s, i) => (
                    <span
                      key={s}
                      className={i <= steps.indexOf(p.stage) ? "done" : ""}
                    >
                      {label(s)}
                    </span>
                  ))}
                </div>
                {kind === "CUSTOMER" && p.stage === "UNPAID" && (
                  <div className="buttons">
                    <button
                      disabled={busy}
                      onClick={() =>
                        action("payments/" + p.id, { amount: p.total })
                      }
                    >
                      Simulate payment · {money(p.total)}
                    </button>
                    <button
                      className="soft"
                      onClick={() => action("orders/" + p.id, null, "DELETE")}
                    >
                      Cancel
                    </button>
                  </div>
                )}
                {kind === "OWNER" &&
                  ["PAID", "PREPARING"].includes(p.stage) && (
                    <button
                      onClick={() => action("orders/" + p.id + "/advance")}
                    >
                      {p.stage === "PAID"
                        ? "Start preparing"
                        : "Ready for pickup"}
                    </button>
                  )}
                {kind === "RIDER" && p.stage !== "DELIVERED" && (
                  <button
                    onClick={() =>
                      action(
                        "delivery/" +
                          p.id +
                          (p.stage === "READY" ? "/claim" : "/advance"),
                      )
                    }
                  >
                    {p.stage === "READY"
                      ? "Accept delivery"
                      : p.stage === "ASSIGNED"
                        ? "Pick up"
                        : "Mark delivered"}
                  </button>
                )}
                {kind === "CUSTOMER" &&
                  p.stage === "DELIVERED" &&
                  !p.rating && (
                    <form
                      className="buttons"
                      onSubmit={(e) => {
                        e.preventDefault();
                        action("orders/" + p.id + "/review", {
                          rating: Number(e.target.rating.value),
                          review: e.target.review.value,
                        });
                      }}
                    >
                      <select name="rating">
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option value={n} key={n}>
                            {n} stars
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        name="review"
                        placeholder="How was your meal?"
                        maxLength={240}
                      />
                      <button>Post review</button>
                    </form>
                  )}
                {p.rating && (
                  <p>
                    {p.rating}/5 · {p.review}
                  </p>
                )}
              </section>
            ))}
    </>
  );
}
function Account() {
  const { user, api, run, session, login, go } = useApp();
  return (
    <form
      className="compact panel"
      onSubmit={(e) => {
        e.preventDefault();
        let data = Object.fromEntries(new FormData(e.target));
        run(async () => {
          login({ ...session, user: await api("users/me", "PUT", data) });
          go("/");
        });
      }}
    >
      <h2>My account</h2>
      <p>
        {user.email} · {user.kind}
      </p>
      <label>
        Name
        <input name="name" required defaultValue={user.name} />
      </label>
      <label>
        Default address
        <input name="address" defaultValue={user.address || ""} />
      </label>
      <button>Save profile</button>
    </form>
  );
}
function Kitchen() {
  const { user, shops, dishes, run, api, refresh } = useApp(),
    [edit, set] = state(null);
  const mine = shops.filter((s) => s.ownerId === user.id);
  function save(path, method, body) {
    run(async () => {
      await api(path, method, body);
      await refresh();
      set(null);
    });
  }
  function remove(path) {
    if (confirm("Remove this listing?")) save(path, "DELETE");
  }
  return (
    <>
      <div className="row">
        <h2>My kitchens</h2>
        <button onClick={() => set({})}>
          <Plus />
          Register restaurant
        </button>
      </div>
      {edit && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            if (edit.restaurantId)
              Object.assign(data, {
                restaurantId: edit.restaurantId,
                price: +data.price,
                photo: +data.photo,
                veg: !!data.veg,
              });
            save(
              (edit.restaurantId ? "menu" : "restaurants") +
                (edit.id ? "/" + edit.id : ""),
              edit.id ? "PUT" : "POST",
              data,
            );
          }}
          key={JSON.stringify(edit)}
        >
          <label>
            Name
            <input required name="name" defaultValue={edit.name} />
          </label>
          {edit.restaurantId ? (
            <>
              <label>
                Price in ₹
                <input
                  name="price"
                  type="number"
                  min="1"
                  max="10000"
                  required
                  defaultValue={edit.price}
                />
              </label>
              <label>
                Menu photo
                <select name="photo" defaultValue={edit.photo}>
                  {[
                    "Biryani",
                    "Pizza",
                    "Noodles",
                    "Paneer",
                    "Burger",
                    "Momos",
                    "Dosa",
                    "Brownie",
                    "Lassi",
                    "Samosas",
                    "Paneer tikka",
                    "Idli",
                    "Pakoras",
                    "Chicken 65",
                    "Veg biryani",
                    "Vada",
                    "Gulab jamun",
                    "Lime soda",
                  ].map((s, i) => (
                    <option key={s} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input name="veg" type="checkbox" defaultChecked={edit.veg} />{" "}
                Vegetarian
              </label>
            </>
          ) : (
            <label>
              Cuisine
              <input name="cuisine" required defaultValue={edit.cuisine} />
            </label>
          )}
          <div className="buttons">
            <button>Save</button>
            <button type="button" className="soft" onClick={() => set(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {mine.map((s) => (
        <section className="panel" key={s.id}>
          <div className="row">
            <h3>
              {s.name} · {s.cuisine}
            </h3>
            <div className="buttons">
              <button className="soft" onClick={() => set(s)}>
                Edit restaurant
              </button>
              <button
                className="plain"
                aria-label="Archive restaurant"
                onClick={() => remove("restaurants/" + s.id)}
              >
                <Trash2 />
              </button>
              <button onClick={() => set({ restaurantId: s.id })}>
                Add dish
              </button>
            </div>
          </div>
          {dishes
            .filter((d) => d.restaurantId === s.id)
            .map((d) => (
              <div className="row line" key={d.id}>
                <Photo n={d.photo} />
                <b>
                  {d.name} · {money(d.price)}
                </b>
                <button className="plain" onClick={() => set(d)}>
                  Edit
                </button>
                <button
                  aria-label="Remove dish"
                  className="plain"
                  onClick={() => remove("menu/" + d.id)}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
        </section>
      ))}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
