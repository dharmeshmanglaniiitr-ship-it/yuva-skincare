"use client";

import Link from "next/link";
import { FormEvent, useMemo, useRef, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { formatInr } from "@/lib/products";
import { customerSchema } from "@/lib/validation";
import type { CustomerDetails, OrderSummary } from "@/lib/types";

type FieldErrors = Partial<Record<keyof CustomerDetails | "acceptedPolicies", string>>;

const INITIAL: CustomerDetails = {
  name: "", email: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pinCode: "",
};

export default function CheckoutPage() {
  const { items, totalPaise, ready, clear } = useCart();
  const [step, setStep] = useState<1 | 2>(1);
  const [customer, setCustomer] = useState<CustomerDetails>(INITIAL);
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string>(crypto.randomUUID());
  const errorRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => items.map(({ sku, quantity }) => ({ sku, quantity })), [items]);

  function update(name: keyof CustomerDetails, value: string) {
    setCustomer((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validateAddress(event: FormEvent) {
    event.preventDefault();
    const parsed = customerSchema.safeParse(customer);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof CustomerDetails] = issue.message;
      setErrors(next);
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setCustomer(parsed.data);
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function placeOrder() {
    if (!acceptedPolicies) {
      setErrors({ acceptedPolicies: "Accept the terms and policies to place your order" });
      return;
    }
    setSubmitting(true);
    setServerError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: idempotencyKey.current, customer, items: lines, acceptedPolicies, testOrder: false }),
      });
      const data = (await response.json()) as { order?: OrderSummary; error?: string; details?: unknown };
      if (!response.ok || !data.order) throw new Error(data.error ?? "Order could not be placed");
      sessionStorage.setItem(`yuva-order-${data.order.orderNumber}`, JSON.stringify(data.order));
      clear();
      window.location.assign(`/order/${data.order.orderNumber}`);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Order could not be placed");
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="page-shell loading">Loading checkout…</div>;
  if (items.length === 0) {
    return <div className="page-shell narrow"><h1 className="page-title">Your cart is empty.</h1><Link className="button" href="/#shop">Shop moisturizer</Link></div>;
  }

  return (
    <div className="page-shell">
      <div className="stepper" aria-label="Checkout progress"><strong>1 Address</strong><span>→</span><span aria-current={step === 2 ? "step" : undefined}><strong>2 Payment</strong></span></div>
      <div className="checkout-grid">
        <section>
          {serverError && <div className="form-error" ref={errorRef} tabIndex={-1} role="alert">{serverError}</div>}
          {step === 1 ? (
            <form onSubmit={validateAddress} noValidate>
              <h1>Delivery address</h1>
              <div className="form-grid">
                <Field name="name" label="Full name" value={customer.name} error={errors.name} onChange={update} autoComplete="name" />
                <Field name="phone" label="Mobile number" value={customer.phone} error={errors.phone} onChange={update} inputMode="numeric" autoComplete="tel" />
                <Field name="email" label="Email" value={customer.email} error={errors.email} onChange={update} type="email" autoComplete="email" full />
                <Field name="addressLine1" label="Address" value={customer.addressLine1} error={errors.addressLine1} onChange={update} autoComplete="address-line1" full />
                <Field name="addressLine2" label="Apartment, landmark (optional)" value={customer.addressLine2 ?? ""} error={errors.addressLine2} onChange={update} autoComplete="address-line2" full />
                <Field name="city" label="City" value={customer.city} error={errors.city} onChange={update} autoComplete="address-level2" />
                <Field name="state" label="State or union territory" value={customer.state} error={errors.state} onChange={update} autoComplete="address-level1" />
                <Field name="pinCode" label="PIN code" value={customer.pinCode} error={errors.pinCode} onChange={update} inputMode="numeric" autoComplete="postal-code" />
              </div>
              <button className="button" style={{ marginTop: "1.5rem" }} type="submit">Continue</button>
            </form>
          ) : (
            <div>
              <h1>Payment</h1>
              <div className="notice"><strong>Cash on delivery</strong><br />Pay when your order arrives.</div>
              <h2 style={{ fontSize: "1.8rem", marginTop: "2rem" }}>Deliver to</h2>
              <p>{customer.name}<br />{customer.addressLine1}{customer.addressLine2 ? `, ${customer.addressLine2}` : ""}<br />{customer.city}, {customer.state} {customer.pinCode}<br />{customer.phone}</p>
              <button className="button secondary" type="button" onClick={() => setStep(1)}>Edit address</button>
              <label className="checkbox">
                <input type="checkbox" checked={acceptedPolicies} onChange={(event) => { setAcceptedPolicies(event.target.checked); setErrors({}); }} aria-describedby={errors.acceptedPolicies ? "policy-error" : undefined} />
                <span>I accept the <Link href="/policies/terms">terms</Link>, <Link href="/policies/privacy">privacy policy</Link> and <Link href="/policies/returns">return policy</Link>.</span>
              </label>
              {errors.acceptedPolicies && <p id="policy-error" className="error" role="alert">{errors.acceptedPolicies}</p>}
              <button className="button" type="button" disabled={submitting} onClick={placeOrder}>{submitting ? "Placing order…" : "Place COD order"}</button>
            </div>
          )}
        </section>
        <aside className="order-panel" aria-label="Order summary">
          <h2 style={{ fontSize: "1.8rem" }}>Your order</h2>
          {items.map((item) => <div className="summary-line" key={item.sku}><span>{item.sizeMl} ml × {item.quantity}</span><span>{formatInr(item.pricePaise * item.quantity)}</span></div>)}
          <div className="summary-line"><span>Shipping</span><strong>Free</strong></div>
          <div className="summary-line"><span>GST</span><span>Included</span></div>
          <div className="summary-line total"><span>Total</span><span>{formatInr(totalPaise)}</span></div>
        </aside>
      </div>
    </div>
  );
}

type FieldProps = {
  name: keyof CustomerDetails; label: string; value: string; error?: string; onChange: (name: keyof CustomerDetails, value: string) => void;
  type?: string; inputMode?: "text" | "numeric" | "email" | "tel"; autoComplete?: string; full?: boolean;
};

function Field({ name, label, value, error, onChange, type = "text", inputMode, autoComplete, full }: FieldProps) {
  const errorId = `${name}-error`;
  return <div className={`field ${full ? "full" : ""}`}><label htmlFor={name}>{label}</label><input id={name} name={name} value={value} type={type} inputMode={inputMode} autoComplete={autoComplete} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => onChange(name, event.target.value)} />{error && <span className="error" id={errorId}>{error}</span>}</div>;
}
