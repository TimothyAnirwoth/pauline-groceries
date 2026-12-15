import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

type User = { id: string; name: string; email: string; role: string };
type Overview = { ordersToday: number; newOrders: number; activeFulfilment: number; outForDelivery: number; lowStockProducts: number; paidRevenueTodayMinor: number; currency: string };
type Order = {
  id: string; orderNumber: string; status: string; paymentStatus: string; paymentMethod: string;
  subtotalMinor: number; deliveryFeeMinor: number; totalMinor: number; currency: string; createdAt: string;
  customer: { name: string; phone: string };
  address: { recipient: string; line1: string; line2?: string | null; area: string; city: string };
  items: { id: string; productName: string; quantity: string; unit: string; lineTotalMinor: number }[];
  delivery?: { id: string; status: string; rider?: { name: string; phone: string } | null } | null;
};
type Rider = { id: string; name: string; phone: string };
type Delivery = { id: string; status: string; order: { id: string; orderNumber: string; customer: { name: string; phone: string }; address: { line1: string; area: string; city: string } }; rider?: Rider | null };
type Tab = "overview" | "orders" | "deliveries";
const API = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");
const money = (minor: number) => new Intl.NumberFormat("en-UG", { style: "currency", currency: "UGX", maximumFractionDigits: 0 }).format(minor);
const dateTime = (value: string) => new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
const titleCase = (value: string) => value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("pg_staff_token") || "");
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body?.error?.message || body?.error?.code || `Request failed (${response.status})`);
    return body;
  }, [token]);

  const loadOverview = useCallback(async () => setOverview((await request("/api/v1/admin/operations/overview")).data), [request]);
  const loadOrders = useCallback(async () => {
    const query = filter === "ALL" ? "" : `?status=${filter}`;
    const body = await request(`/api/v1/admin/operations/orders${query}`);
    setOrders(body.items || []);
  }, [filter, request]);
  const loadDeliveries = useCallback(async () => {
    const [deliveryBody, riderBody] = await Promise.all([
      request("/api/v1/admin/operations/deliveries"), request("/api/v1/admin/operations/riders"),
    ]);
    setDeliveries(deliveryBody.data || []);
    setRiders(riderBody.data || []);
  }, [request]);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true); setError("");
    try {
      if (tab === "overview") await loadOverview();
      if (tab === "orders") await loadOrders();
      if (tab === "deliveries") await loadDeliveries();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load dashboard data."); }
    finally { setLoading(false); }
  }, [loadDeliveries, loadOrders, loadOverview, tab, token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    request("/api/v1/auth/me").then((body) => { if (active) setUser(body.user); })
      .catch(() => { if (active) { sessionStorage.removeItem("pg_staff_token"); setToken(""); setUser(null); } });
    return () => { active = false; };
  }, [request, token]);
  useEffect(() => { if (user) void refresh(); }, [user, refresh]);

  const login = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch(`${API}/api/v1/auth/login`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message || "Login failed.");
      sessionStorage.setItem("pg_staff_token", body.data.token);
      setToken(body.data.token); setUser(body.data.user); setPassword("");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); }
    finally { setLoading(false); }
  };

  const updateOrder = async (order: Order, status: string) => {
    setBusy(order.id); setError(""); setNotice("");
    try {
      await request(`/api/v1/admin/operations/orders/${order.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setNotice(`${order.orderNumber} moved to ${titleCase(status)}.`); await loadOrders(); await loadOverview();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update order."); }
    finally { setBusy(""); }
  };

  const assignRider = async (order: Order, riderId: string) => {
    if (!riderId) return;
    setBusy(order.id); setError(""); setNotice("");
    try {
      await request(`/api/v1/admin/operations/orders/${order.id}/assign-rider`, { method: "POST", body: JSON.stringify({ riderId }) });
      setNotice(`Rider assigned to ${order.orderNumber}.`); await loadOrders(); await loadDeliveries();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not assign rider."); }
    finally { setBusy(""); }
  };

  const advanceDelivery = async (delivery: Delivery, status: string) => {
    setBusy(delivery.id); setError(""); setNotice("");
    try {
      await request(`/api/v1/admin/operations/deliveries/${delivery.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setNotice(`Delivery updated to ${titleCase(status)}.`); await loadDeliveries(); await loadOverview();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update delivery."); }
    finally { setBusy(""); }
  };

  const createRider = async () => {
    const name = window.prompt("Rider full name");
    if (!name?.trim()) return;
    const phone = window.prompt("Rider phone number");
    if (!phone?.trim()) return;
    setBusy("new-rider"); setError("");
    try {
      await request("/api/v1/admin/operations/riders", { method: "POST", body: JSON.stringify({ name: name.trim(), phone: phone.trim() }) });
      setNotice("Rider added."); await loadDeliveries();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not add rider."); }
    finally { setBusy(""); }
  };

  const filteredOrders = useMemo(() => orders, [orders]);
  const logout = () => { sessionStorage.removeItem("pg_staff_token"); setToken(""); setUser(null); setOverview(null); setOrders([]); setDeliveries([]); };
  if (!token || !user) return <main className="login-shell"><section className="login-card">
    <div className="brand-mark">P<span>g</span></div><p className="eyebrow">PAULINE GROCERIES</p><h1>Good work starts<br />with a clear view.</h1>
    <p className="muted">Sign in to manage orders, stock and deliveries.</p>
    <form onSubmit={login} className="login-form"><label>Work email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@paulinegroceries.ug" /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" /></label>
      {error && <p className="alert error">{error}</p>}<button className="primary full" disabled={loading}>{loading ? "Signing in…" : "Sign in to dashboard"}</button></form>
    <p className="login-foot">Staff access only · Pauline Groceries</p>
  </section></main>;

  const nav: { id: Tab; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "◫" }, { id: "orders", label: "Orders", icon: "▤" }, { id: "deliveries", label: "Deliveries", icon: "↗" },
  ];
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand-lockup"><div className="brand-mark small">P<span>g</span></div><div><strong>Pauline</strong><small>GROCERIES</small></div></div>
      <p className="nav-caption">WORKSPACE</p><nav>{nav.map((item) => <button key={item.id} className={tab === item.id ? "nav-item active" : "nav-item"} onClick={() => { setTab(item.id); setError(""); setNotice(""); }}><span>{item.icon}</span>{item.label}{item.id === "orders" && overview?.newOrders ? <b>{overview.newOrders}</b> : null}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-note"><span>✳</span><strong>Keep things moving.</strong><p>Accurate orders and careful packing make every delivery better.</p></div><div className="user-row"><div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><small>{titleCase(user.role)}</small></div><button className="icon-button" title="Sign out" onClick={logout}>↪</button></div></div>
    </aside>
    <main className="main-content"><header className="topbar"><div className="mobile-brand">PAULINE <span>GROCERIES</span></div><div className="breadcrumb">Store operations <span>/</span> <strong>{titleCase(tab)}</strong></div><div className="top-actions"><span className="live-dot">●</span><span className="today">{new Intl.DateTimeFormat("en-UG", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}</span><button className="icon-button refresh" onClick={() => void refresh()} title="Refresh">↻</button></div></header>
      <div className="page-wrap"><div className="page-heading"><div><p className="eyebrow">STORE OPERATIONS</p><h1>{tab === "overview" ? "Good day, " + user.name.split(" ")[0] : tab === "orders" ? "Orders queue" : "Delivery operations"}</h1><p className="muted">{tab === "overview" ? "Here’s what’s happening across your store today." : tab === "orders" ? "Review incoming orders and move each one through fulfilment." : "Coordinate riders and keep deliveries on track."}</p></div><button className="secondary" onClick={() => void refresh()}>↻ <span>Refresh data</span></button></div>
        {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {loading && <div className="loading-line">Updating your workspace…</div>}
        {tab === "overview" && <>{overview ? <>
          <div className="metric-grid">
            <Metric label="Orders today" value={overview.ordersToday} note="All orders received today" icon="▤" />
            <Metric label="Awaiting confirmation" value={overview.newOrders} note="Needs staff attention" icon="◷" accent />
            <Metric label="In fulfilment" value={overview.activeFulfilment} note="Confirmed, picking or packed" icon="▣" />
            <Metric label="Out for delivery" value={overview.outForDelivery} note="Currently with riders" icon="↗" />
          </div>
          <div className="overview-lower"><section className="panel revenue-panel"><div className="panel-head"><div><p className="eyebrow">TODAY'S PERFORMANCE</p><h2>Paid revenue</h2></div><span className="panel-icon">↗</span></div><strong className="revenue-value">{money(overview.paidRevenueTodayMinor)}</strong><p className="muted">Payments marked as paid today</p><div className="revenue-foot"><span>Currency</span><strong>UGX</strong></div></section>
            <section className="panel attention-panel"><div className="panel-head"><div><p className="eyebrow">STOCK HEALTH</p><h2>Inventory attention</h2></div><span className="panel-icon gold">!</span></div><div className="attention-count">{overview.lowStockProducts}</div><p className="muted">Active products at or below their low-stock threshold.</p><div className="attention-foot"><span className={overview.lowStockProducts ? "status-pill warning" : "status-pill good"}>{overview.lowStockProducts ? "Review stock levels" : "Stock looks healthy"}</span></div></section>
          </div>
          <section className="panel quick-panel"><div><p className="eyebrow">QUICK ACCESS</p><h2>What needs doing?</h2></div><div className="quick-links"><button onClick={() => setTab("orders")}><span>▤</span><strong>Review new orders</strong><small>{overview.newOrders} awaiting confirmation</small><b>→</b></button><button onClick={() => setTab("deliveries")}><span>↗</span><strong>Manage deliveries</strong><small>{overview.outForDelivery} out with riders</small><b>→</b></button></div></section>
        </> : <EmptyState text="Dashboard metrics will appear here once loaded." />}</>}
        {tab === "orders" && <section className="panel table-panel"><div className="panel-head table-heading"><div><p className="eyebrow">CUSTOMER ORDERS</p><h2>Manage fulfilment</h2></div><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="ALL">All orders</option>{["PLACED","CONFIRMED","PICKING","PACKED","OUT_FOR_DELIVERY","DELIVERED","CANCELLED"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select></div>
          {filteredOrders.length ? <div className="order-list">{filteredOrders.map((order) => <article className="order-card" key={order.id}><div className="order-top"><div><strong>{order.orderNumber}</strong><span className="order-date">{dateTime(order.createdAt)}</span></div><Status value={order.status} /></div><div className="order-customer"><strong>{order.customer.name}</strong><span>{order.customer.phone}</span><span>·</span><span>{order.address.area}, {order.address.city}</span></div><div className="order-items">{order.items.map((item) => <span key={item.id}>{item.quantity} {titleCase(item.unit)} {item.productName}</span>)}</div><div className="order-bottom"><div><strong>{money(order.totalMinor)}</strong><small>{titleCase(order.paymentMethod)} · {titleCase(order.paymentStatus)}</small></div><div className="order-actions">
            {order.status === "PLACED" && <button className="primary small-btn" disabled={busy === order.id} onClick={() => void updateOrder(order, "CONFIRMED")}>Confirm order</button>}
            {order.status === "CONFIRMED" && <button className="primary small-btn" disabled={busy === order.id} onClick={() => void updateOrder(order, "PICKING")}>Start picking</button>}
            {order.status === "PICKING" && <button className="primary small-btn" disabled={busy === order.id} onClick={() => void updateOrder(order, "PACKED")}>Mark packed</button>}
            {order.status === "PACKED" && <select aria-label="Assign rider" defaultValue="" disabled={busy === order.id} onChange={(e) => void assignRider(order, e.target.value)}><option value="" disabled>Assign rider…</option>{riders.map((rider) => <option key={rider.id} value={rider.id}>{rider.name}</option>)}</select>}
            {(order.status === "PLACED" || order.status === "CONFIRMED") && <button className="text-button danger-text" disabled={busy === order.id} onClick={() => { if (window.confirm(`Cancel ${order.orderNumber}?`)) void updateOrder(order, "CANCELLED"); }}>Cancel</button>}
          </div></div></article>)}</div> : <EmptyState text="No orders match this filter yet." />}</section>}
        {tab === "deliveries" && <><div className="section-toolbar"><div><p className="eyebrow">RIDER DIRECTORY</p><h2>Delivery team <span className="count-chip">{riders.length}</span></h2></div><button className="primary" onClick={() => void createRider()} disabled={busy === "new-rider"}>＋ Add rider</button></div>
          <div className="rider-strip">{riders.length ? riders.map((rider) => <div className="rider-chip" key={rider.id}><div className="avatar">{rider.name.slice(0, 1)}</div><div><strong>{rider.name}</strong><small>{rider.phone}</small></div><span className="live-dot">●</span></div>) : <p className="muted">No riders added yet. Add a rider to start assigning deliveries.</p>}</div>
          <section className="panel table-panel"><div className="panel-head"><div><p className="eyebrow">DISPATCH & TRACKING</p><h2>Delivery queue</h2></div></div>
            {deliveries.length ? <div className="delivery-list">{deliveries.map((delivery) => <article className="delivery-card" key={delivery.id}><div className="delivery-symbol">↗</div><div className="delivery-main"><strong>{delivery.order.orderNumber}</strong><span>{delivery.order.customer.name} · {delivery.order.customer.phone}</span><small>{delivery.order.address.line1}, {delivery.order.address.area}, {delivery.order.address.city}</small></div><div className="delivery-rider">{delivery.rider ? <><strong>{delivery.rider.name}</strong><small>{delivery.rider.phone}</small></> : <span className="muted">Unassigned</span>}</div><div className="delivery-controls"><Status value={delivery.status} />{delivery.status === "ASSIGNED" && <button className="secondary small-btn" disabled={busy === delivery.id} onClick={() => void advanceDelivery(delivery, "PICKED_UP")}>Mark picked up</button>}{delivery.status === "PICKED_UP" && <button className="primary small-btn" disabled={busy === delivery.id} onClick={() => { const proofNote = window.prompt("Delivery proof / handover note (optional)") || ""; void request(`/api/v1/admin/operations/deliveries/${delivery.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "DELIVERED", proofNote }) }).then(() => { setNotice("Delivery marked as delivered."); void loadDeliveries(); void loadOverview(); }).catch((e) => setError(e instanceof Error ? e.message : "Update failed.")); }}>Mark delivered</button>}</div></article>)}</div> : <EmptyState text="No deliveries have been created yet. Pack an order to prepare its delivery record." />}</section>
        </>}
        <footer className="page-footer">Pauline Groceries <span>·</span> Store operations</footer>
      </div>
    </main>
  </div>;
}

function Metric({ label, value, note, icon, accent = false }: { label: string; value: number; note: string; icon: string; accent?: boolean }) {
  return <section className="metric-card"><div className="metric-top"><span>{label}</span><i className={accent ? "metric-icon amber" : "metric-icon"}>{icon}</i></div><strong>{value}</strong><small>{note}</small></section>;
}
function Status({ value }: { value: string }) {
  const kind = ["DELIVERED", "PAID"].includes(value) ? "good" : ["CANCELLED", "FAILED"].includes(value) ? "bad" : ["PLACED", "PENDING", "PICKING", "PICKED_UP"].includes(value) ? "warning" : "neutral";
  return <span className={`status-pill ${kind}`}>{titleCase(value)}</span>;
}
function EmptyState({ text }: { text: string }) { return <div className="empty-state"><span>✳</span><strong>Nothing to show just yet</strong><p>{text}</p></div>; }
