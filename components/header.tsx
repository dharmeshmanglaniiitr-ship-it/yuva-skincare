"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";

export function Header() {
  const { count } = useCart();
  return (
    <>
      <div className="announcement">Free shipping across India · COD available</div>
      <header className="site-header">
        <Link href="/" className="logo" aria-label="Yuva home">YUVA</Link>
        <nav aria-label="Main navigation">
          <Link href="/#shop">Shop</Link>
          <Link href="/#story">Our story</Link>
          <Link href="/track">Track order</Link>
        </nav>
        <Link className="cart-link" href="/cart" aria-label={`Cart with ${count} items`}>
          Cart <span aria-hidden="true">({count})</span>
        </Link>
      </header>
    </>
  );
}
