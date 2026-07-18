"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "./cart-provider";
import { FALLBACK_PRODUCTS, formatInr } from "@/lib/products";
import type { ProductVariant } from "@/lib/types";

export function ProductCatalogue() {
  const [products, setProducts] = useState<ProductVariant[]>(FALLBACK_PRODUCTS);
  const [warning, setWarning] = useState("");
  const { add, items, setQuantity } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalogue", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Catalogue unavailable");
        return (await response.json()) as { products: ProductVariant[] };
      })
      .then((data) => {
        if (data.products.length === 3) setProducts(data.products);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setWarning("Live availability could not be refreshed. Please retry before checkout.");
      });
    return () => controller.abort();
  }, []);

  return (
    <>
      {warning && <p className="notice" role="status">{warning}</p>}
      <div className="product-grid">
        {products.map((product) => {
          const cartItem = items.find((item) => item.sku === product.sku);
          const quantity = cartItem?.quantity ?? 0;
          const pricePer100Ml = Math.round(product.pricePaise / product.sizeMl);
          const descriptor = product.sizeMl === 250 ? "A first ritual" : product.sizeMl === 500 ? "The daily size" : "Best value";
          const useCase = product.sizeMl === 250 ? "For trying Yuva" : product.sizeMl === 500 ? "For everyday care" : "For sharing at home";
          return (
          <article className={`product-card ${quantity ? "in-cart" : ""} ${product.available ? "" : "sold-out"}`} key={product.sku} data-testid={`product-${product.sizeMl}`}>
            <div className="product-image">
              <span className="product-badge">{descriptor}</span>
              <Image
                src={product.imagePath}
                alt={`Yuva moisturizer ${product.sizeMl} ml bottle`}
                fill
                sizes="(max-width: 850px) 100vw, 33vw"
                priority={product.sizeMl === 250}
              />
            </div>
            <div className="product-info">
              <div className="product-heading">
                <div>
                  <p className="product-size">{product.sizeMl} ml</p>
                  <h3>{product.name}</h3>
                  <p className="product-use">{useCase}</p>
                </div>
                <div className="product-price">
                  <strong>{formatInr(product.pricePaise)}</strong>
                  <small>₹{pricePer100Ml}/100 ml</small>
                </div>
              </div>
              <div className="product-action">
                {quantity > 0 ? (
                  <div className="product-quantity-wrap">
                    <span className="added-label"><span aria-hidden="true">✓</span> In your cart</span>
                    <div className="quantity product-quantity" aria-label={`Quantity for ${product.sizeMl} ml`}>
                      <button type="button" onClick={() => setQuantity(product.sku, quantity - 1)} aria-label={`Decrease ${product.sizeMl} ml quantity`}>−</button>
                      <output aria-live="polite" aria-label={`${quantity} in cart`}>{quantity}</output>
                      <button type="button" disabled={quantity >= 5} onClick={() => setQuantity(product.sku, quantity + 1)} aria-label={`Increase ${product.sizeMl} ml quantity`}>+</button>
                    </div>
                  </div>
                ) : (
                  <button className="button" type="button" disabled={!product.available} onClick={() => add(product)}>
                    {product.available ? "Add to Cart" : "Unavailable"}
                  </button>
                )}
              </div>
            </div>
          </article>
          );
        })}
      </div>
    </>
  );
}
