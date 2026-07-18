"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatInr } from "@/lib/products";
import type { OrderStatus, OrderSummary } from "@/lib/types";

type InventoryLine = { sku: string; sizeMl: number; quantity: number; version: number };
type Dashboard = { orders: OrderSummary[]; inventory: InventoryLine[] };

const NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  Confirmed: ["Packed", "Cancelled"],
  Packed: ["Shipped", "Cancelled"],
  Shipped: ["Out for delivery"],
  "Out for delivery": ["Delivered"],
};

export default function SellerPage() {
  const [auth, setAuth] = useState<"loading" | "signed-out" | "signed-in">("loading");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/seller/orders", { cache: "no-store" });
    if (response.status === 401) { setAuth("signed-out"); setDashboard(null); return; }
    if (!response.ok) throw new Error("Dashboard could not be loaded");
    setDashboard((await response.json()) as Dashboard);
    setAuth("signed-in");
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { load().catch(() => setAuth("signed-out")); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const orders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (dashboard?.orders ?? []).filter((order) =>
      (statusFilter === "All" || order.status === statusFilter) &&
      (!query || order.orderNumber.toLowerCase().includes(query) || order.customerName.toLowerCase().includes(query) || order.maskedEmail?.toLowerCase().includes(query) || order.maskedPhone?.includes(query)),
    );
  }, [dashboard, search, statusFilter]);

  async function logout() {
    await fetch("/api/seller/logout", { method: "POST" });
    setDashboard(null); setAuth("signed-out");
  }

  async function updateStatus(order: OrderSummary, status: OrderStatus) {
    setError("");
    setUpdatingOrder(order.orderNumber);
    try {
      const response = await fetch(`/api/seller/orders/${order.orderNumber}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, version: order.version ?? 0 }) });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) { setError(data.error ?? "Status update failed"); return; }
      await load();
    } finally {
      setUpdatingOrder(null);
    }
  }

  async function updateInventory(line: InventoryLine, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0) { setError("Inventory must be a nonnegative whole number"); return; }
    const response = await fetch("/api/seller/inventory", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sku: line.sku, quantity, version: line.version }) });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) { setError(data.error ?? "Inventory update failed"); return; }
    await load();
  }

  if (auth === "loading") return <div className="page-shell loading" role="status">Checking seller session…</div>;
  if (auth === "signed-out") return <SellerLogin onSuccess={() => load()} />;

  return (
    <div className="page-shell">
      <div className="toolbar"><div><p className="eyebrow">Private operations</p><h1 className="page-title">Seller dashboard</h1></div><button className="button secondary" type="button" onClick={logout}>Log out</button></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dashboard-grid">
        <div className="stat"><span>Orders</span><strong>{dashboard?.orders.length ?? 0}</strong></div>
        <div className="stat"><span>Open</span><strong>{dashboard?.orders.filter((order) => !["Delivered", "Cancelled"].includes(order.status)).length ?? 0}</strong></div>
        <div className="stat"><span>Units available</span><strong>{dashboard?.inventory.reduce((sum, line) => sum + line.quantity, 0) ?? 0}</strong></div>
      </div>

      <section>
        <h2 style={{ fontSize: "2rem" }}>Inventory</h2>
        <div className="table-wrap"><table><thead><tr><th>SKU</th><th>Size</th><th>Available</th><th>Update</th></tr></thead><tbody>
          {dashboard?.inventory.map((line) => <InventoryRow key={`${line.sku}-${line.version}`} line={line} update={updateInventory} />)}
        </tbody></table></div>
      </section>

      <section style={{ marginTop: "4rem" }}>
        <h2 style={{ fontSize: "2rem" }}>Orders</h2>
        <div className="toolbar">
          <label className="field"><span>Search</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Number, customer or contact" /></label>
          <label className="field"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option><option>Confirmed</option><option>Packed</option><option>Shipped</option><option>Out for delivery</option><option>Delivered</option><option>Cancelled</option></select></label>
        </div>
        {orders.length === 0 ? <p>No matching orders.</p> : orders.map((order) => (
          <details className="quote" key={order.orderNumber} style={{ marginBottom: "1rem" }}>
            <summary><strong>{order.orderNumber}</strong> · {order.customerName} · {formatInr(order.totalPaise)} · <span className="badge">{order.status}</span></summary>
            <div style={{ paddingTop: "1rem" }}>
              <p>{order.maskedEmail}<br />{order.maskedPhone}<br />{order.city}, {order.state} {order.pinCode}</p>
              {order.items.map((item) => <div className="summary-line" key={item.sku}><span>{item.sizeMl} ml × {item.quantity}</span><span>{formatInr(item.lineTotalPaise)}</span></div>)}
              <p><strong>History:</strong> {order.history.map((item) => item.status).join(" → ")}</p>
              <div className="toolbar" style={{ justifyContent: "flex-start" }}>
                {(NEXT[order.status] ?? []).map((status) => <button key={status} type="button" disabled={updatingOrder === order.orderNumber} className={`button ${status === "Cancelled" ? "secondary" : ""}`} onClick={() => updateStatus(order, status)}>{status}</button>)}
              </div>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}

function SellerLogin({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const [email, setEmail] = useState("dharmesh.manglani.iitr@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError("");
    const response = await fetch("/api/seller/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) { setError(data.error ?? "Invalid email or password"); setLoading(false); return; }
    await onSuccess(); setLoading(false);
  }
  return <div className="page-shell narrow"><p className="eyebrow">Seller access</p><h1 className="page-title">Sign in</h1><form onSubmit={submit}><div className="field"><label htmlFor="sellerEmail">Email</label><input id="sellerEmail" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></div><div className="field" style={{ marginTop: "1rem" }}><label htmlFor="sellerPassword">Password</label><input id="sellerPassword" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button" style={{ marginTop: "1.2rem" }} disabled={loading} type="submit">{loading ? "Signing in…" : "Sign in"}</button></form></div>;
}

function InventoryRow({ line, update }: { line: InventoryLine; update: (line: InventoryLine, quantity: number) => Promise<void> }) {
  const [value, setValue] = useState(String(line.quantity));
  return <tr><td>{line.sku}</td><td>{line.sizeMl} ml</td><td>{line.quantity}</td><td><div style={{ display: "flex", gap: ".5rem" }}><label className="sr-only" htmlFor={`inventory-${line.sku}`}>Inventory for {line.sizeMl} ml</label><input id={`inventory-${line.sku}`} style={{ width: "90px", minHeight: "42px" }} type="number" min="0" step="1" value={value} onChange={(event) => setValue(event.target.value)} /><button className="button secondary" type="button" onClick={() => update(line, Number(value))}>Save</button></div></td></tr>;
}
