"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatInr } from "@/lib/products";

export default function CartPage() {
  const { items, count, totalPaise, ready, setQuantity, remove } = useCart();

  if (!ready) return <div className="page-shell loading" role="status">Loading cart…</div>;
  return (
    <div className="page-shell cart-page">
      <div className="page-heading-row">
        <div><p className="eyebrow">Your selection</p><h1 className="page-title">Your cart</h1></div>
        {items.length > 0 && <Link className="text-link" href="/#shop">Continue shopping <span aria-hidden="true">→</span></Link>}
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <span aria-hidden="true">○</span>
          <h2>Your cart is empty.</h2>
          <p>Your daily ritual is waiting.</p>
          <Link className="button" href="/#shop">Shop the collection</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div aria-live="polite" className="sr-only">{count} items in cart</div>
          <section className="cart-items" aria-label="Cart items">
            <div className="cart-column-labels"><span>Product</span><span>Quantity</span><span>Total</span></div>
            {items.map((item) => (
              <article className="cart-row" key={item.sku}>
                <div className="cart-product-image"><Image src={item.imagePath} alt={`Yuva ${item.sizeMl} ml moisturizer`} fill sizes="140px" /></div>
                <div className="cart-product-copy">
                  <p className="product-size">{item.sizeMl} ml</p>
                  <h2>{item.name}</h2>
                  <p>{formatInr(item.pricePaise)} · GST included</p>
                  <button type="button" className="link-button" onClick={() => remove(item.sku)}>Remove</button>
                </div>
                <div className="quantity" aria-label={`Quantity for ${item.sizeMl} ml`}>
                  <button type="button" onClick={() => setQuantity(item.sku, item.quantity - 1)} aria-label="Decrease quantity">−</button>
                  <output aria-live="polite">{item.quantity}</output>
                  <button type="button" disabled={item.quantity >= 5} onClick={() => setQuantity(item.sku, item.quantity + 1)} aria-label="Increase quantity">+</button>
                </div>
                <strong className="cart-line-total">{formatInr(item.pricePaise * item.quantity)}</strong>
              </article>
            ))}
          </section>
          <aside className="cart-summary" aria-label="Cart summary">
            <p className="eyebrow">Order summary</p>
            <h2>{count} {count === 1 ? "item" : "items"}</h2>
            <div className="summary-line"><span>Subtotal</span><span>{formatInr(totalPaise)}</span></div>
            <div className="summary-line"><span>Shipping</span><strong>Free</strong></div>
            <div className="summary-line"><span>GST</span><span>Included</span></div>
            <div className="summary-line total"><span>Total</span><span>{formatInr(totalPaise)}</span></div>
            <Link className="button checkout-button" href="/checkout">Checkout securely <span aria-hidden="true">→</span></Link>
            <p className="summary-reassurance"><span aria-hidden="true">✓</span> Cash on delivery<br /><span aria-hidden="true">✓</span> Complimentary India-wide delivery</p>
          </aside>
        </div>
      )}
    </div>
  );
}
