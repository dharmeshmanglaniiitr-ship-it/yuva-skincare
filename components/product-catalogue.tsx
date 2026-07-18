"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "./cart-provider";
import { FALLBACK_PRODUCTS, formatInr } from "@/lib/products";
import type { ProductVariant } from "@/lib/types";

export function ProductCatalogue() {
  const [products, setProducts] = useState<ProductVariant[]>(FALLBACK_PRODUCTS);
  const [warning, setWarning] = useState("");
  const { add } = useCart();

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
        {products.map((product) => (
          <article className={`product-card ${product.available ? "" : "sold-out"}`} key={product.sku}>
            <div className="product-image">
              <Image
                src={product.imagePath}
                alt={`Yuva moisturizer ${product.sizeMl} ml bottle`}
                fill
                sizes="(max-width: 850px) 100vw, 33vw"
                priority={product.sizeMl === 250}
              />
            </div>
            <div className="product-info">
              <div>
                <h3>{product.name}</h3>
                <p>{product.sizeMl} ml</p>
              </div>
              <strong>{formatInr(product.pricePaise)}</strong>
              <button className="button" type="button" disabled={!product.available} onClick={() => add(product)}>
                {product.available ? "Add to Cart" : "Unavailable"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
