"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OrderDetails } from "@/components/order-details";
import type { OrderSummary } from "@/lib/types";

export default function ConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderSummary | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = sessionStorage.getItem(`yuva-order-${params.orderNumber}`);
        if (raw) setOrder(JSON.parse(raw) as OrderSummary);
      } catch { setOrder(null); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [params.orderNumber]);

  return (
    <div className="page-shell narrow">
      <p className="eyebrow">Order confirmed</p>
      <h1 className="page-title">Thank you.</h1>
      {order ? <OrderDetails order={order} /> : <div className="notice"><p>For privacy, confirmation details are only shown in the checkout session.</p><p>Track order <strong>{params.orderNumber}</strong> using your email or phone.</p></div>}
      <Link className="button" href="/track">Track order</Link>
    </div>
  );
}
