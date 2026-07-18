"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatInr } from "@/lib/products";

export default function CartPage() {
  const { items, count, totalPaise, ready, setQuantity, remove } = useCart();

  if (!ready) return <div className="page-shell loading" role="status">Loading cart…</div>;
  return (
    <div className="page-shell">
      <p className="eyebrow">Your selection</p>
      <h1 className="page-title">Cart</h1>
      {items.length === 0 ? (
        <div>
          <p>Your cart is empty.</p>
          <Link className="button" href="/#shop">Shop moisturizer</Link>
        </div>
      ) : (
        <>
          <div aria-live="polite" className="sr-only">{count} items in cart</div>
          {items.map((item) => (
            <article className="cart-row" key={item.sku}>
              <Image src={item.imagePath} alt="" width={100} height={120} />
              <div>
                <h2 style={{ fontSize: "1.45rem" }}>{item.name}</h2>
                <p>{item.sizeMl} ml · {formatInr(item.pricePaise)}</p>
                <button type="button" className="link-button" onClick={() => remove(item.sku)}>Remove</button>
              </div>
              <div className="quantity" aria-label={`Quantity for ${item.sizeMl} ml`}>
                <button type="button" onClick={() => setQuantity(item.sku, item.quantity - 1)} aria-label="Decrease quantity">−</button>
                <output aria-live="polite">{item.quantity}</output>
                <button type="button" disabled={item.quantity >= 5} onClick={() => setQuantity(item.sku, item.quantity + 1)} aria-label="Increase quantity">+</button>
              </div>
              <strong>{formatInr(item.pricePaise * item.quantity)}</strong>
            </article>
          ))}
          <aside className="cart-summary" aria-label="Cart summary">
            <div className="summary-line"><span>Items</span><span>{count}</span></div>
            <div className="summary-line"><span>Shipping</span><strong>Free</strong></div>
            <div className="summary-line"><span>GST</span><span>Included</span></div>
            <div className="summary-line total"><span>Total</span><span>{formatInr(totalPaise)}</span></div>
            <Link className="button" style={{ width: "100%", marginTop: "1rem" }} href="/checkout">Checkout</Link>
          </aside>
        </>
      )}
    </div>
  );
}
