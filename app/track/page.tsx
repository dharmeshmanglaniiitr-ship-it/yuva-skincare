"use client";

import { FormEvent, useState } from "react";
import { OrderDetails } from "@/components/order-details";
import type { OrderSummary } from "@/lib/types";

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError(""); setOrder(null);
    try {
      const response = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber, contact }) });
      const data = (await response.json()) as { order?: OrderSummary; error?: string };
      if (!response.ok || !data.order) throw new Error(data.error ?? "Order not found");
      setOrder(data.order);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Order not found");
    } finally { setLoading(false); }
  }

  return (
    <div className="page-shell narrow">
      <p className="eyebrow">Delivery updates</p>
      <h1 className="page-title">Track order</h1>
      <p>Enter your order number and the email or phone used at checkout.</p>
      <form onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="orderNumber">Order number</label><input id="orderNumber" value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} placeholder="YV-1234567890" autoComplete="off" /></div>
        <div className="field" style={{ marginTop: "1rem" }}><label htmlFor="contact">Email or phone</label><input id="contact" value={contact} onChange={(event) => setContact(event.target.value)} autoComplete="email" /></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button" style={{ marginTop: "1.2rem" }} disabled={loading} type="submit">{loading ? "Checking…" : "Track order"}</button>
      </form>
      {order && <div style={{ marginTop: "3rem" }}><OrderDetails order={order} privateView /></div>}
    </div>
  );
}
