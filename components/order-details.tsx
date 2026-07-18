import { formatInr } from "@/lib/products";
import { ORDER_STATUSES, type OrderSummary } from "@/lib/types";

export function OrderDetails({ order, privateView = false }: { order: OrderSummary; privateView?: boolean }) {
  const currentIndex = ORDER_STATUSES.indexOf(order.status);
  const steps = order.status === "Cancelled" ? ["Confirmed", "Cancelled"] : ORDER_STATUSES.slice(0, 5);
  return (
    <div>
      <div className="toolbar"><div><span className="badge">{order.status}</span><h2 style={{ marginTop: ".7rem" }}>{order.orderNumber}</h2></div><strong>{formatInr(order.totalPaise)}</strong></div>
      <p>Cash on delivery · Free shipping · GST included</p>
      {privateView && <p>{order.customerName}<br />{order.maskedEmail}<br />{order.maskedPhone}<br />{order.city}, {order.state} {order.pinCode}</p>}
      <h3>Items</h3>
      {order.items.map((item) => <div className="summary-line" key={item.sku}><span>{item.name} · {item.sizeMl} ml × {item.quantity}</span><span>{formatInr(item.lineTotalPaise)}</span></div>)}
      <h3>Journey</h3>
      <ol className="status-timeline">
        {steps.map((status, index) => {
          const history = order.history.find((entry) => entry.status === status);
          const done = order.status === "Cancelled" ? Boolean(history) : index <= currentIndex;
          return <li key={status} className={done ? "done" : ""}><strong>{status}</strong><small>{history ? new Date(history.createdAt).toLocaleString("en-IN") : "Upcoming"}</small></li>;
        })}
      </ol>
    </div>
  );
}
