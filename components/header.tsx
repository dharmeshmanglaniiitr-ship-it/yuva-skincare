"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-provider";

export function Header() {
  const { count, totalPaise } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <div className="announcement"><span>Complimentary delivery across India</span><span>Cash on delivery</span></div>
      <header className="site-header">
        <Link href="/" className="logo" aria-label="Yuva home"><span>YUVA</span><small>SIKKIM</small></Link>
        <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((current) => !current)}>
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span><span>Menu</span>
        </button>
        <nav id="main-navigation" className={menuOpen ? "nav-open" : ""} aria-label="Main navigation">
          <Link href="/#shop" onClick={() => setMenuOpen(false)}>Collection</Link>
          <Link href="/#story" onClick={() => setMenuOpen(false)}>Our story</Link>
          <Link href="/track" onClick={() => setMenuOpen(false)}>Track order</Link>
        </nav>
        <Link className="cart-link" href="/cart" aria-label={`Cart with ${count} items`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8.5h11l.8 11h-12.6l.8-11Z"/><path d="M9 9V6.8a3 3 0 0 1 6 0V9"/></svg>
          <span>Cart</span>
          {count > 0 && <small>{count}</small>}
          {count > 0 && <strong>₹{Math.trunc(totalPaise / 100).toLocaleString("en-IN")}</strong>}
        </Link>
      </header>
    </>
  );
}
