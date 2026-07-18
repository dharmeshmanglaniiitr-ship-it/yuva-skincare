import type { Metadata } from "next";
import { notFound } from "next/navigation";

const SUPPORT = "dharmesh.manglani.iitr@gmail.com";

const policies = {
  shipping: {
    title: "Shipping policy",
    body: <><p>Yuva ships to serviceable six-digit PIN codes across India. Shipping is free with no minimum order.</p><h2>Processing and delivery</h2><p>Orders are normally prepared within 2 business days and delivered within 5–10 business days. Remote locations may take longer. These estimates are not guarantees.</p><h2>Cash on delivery</h2><p>Cash on delivery is the only payment method in this first release. Please keep the order amount available when the courier arrives.</p><h2>Help</h2><p>Contact <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a> with your order number.</p></>,
  },
  returns: {
    title: "Cancellation, return and refund policy",
    body: <><p>You may request cancellation before an order is shipped by contacting support with the order number.</p><h2>Damaged or incorrect items</h2><p>Contact us within 48 hours of delivery with the order number and clear photographs. We will review the request and arrange a replacement or refund where the item is damaged, defective or incorrect.</p><h2>Hygiene and opened products</h2><p>Opened personal-care products cannot normally be returned for change of mind. This does not limit remedies for defective or incorrectly supplied goods.</p><h2>Refund timing</h2><p>Approved refunds are initiated to a mutually agreed method. Bank processing times can vary.</p><p>Contact: <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a>.</p></>,
  },
  privacy: {
    title: "Privacy policy",
    body: <><p>Yuva collects the name, phone, email and delivery address needed to create, deliver, support and protect your order.</p><h2>How information is used</h2><ul><li>Fulfil and track orders.</li><li>Prevent fraud and abuse.</li><li>Respond to support and legal requests.</li><li>Operate and secure the store.</li></ul><h2>Processors</h2><p>Cloudflare hosts the application and Supabase stores order data. Delivery partners receive only the information needed for fulfilment.</p><h2>Retention and requests</h2><p>Order records are retained for operational, tax and legal requirements and then deleted or anonymised when no longer needed. To request access, correction or deletion where applicable, email <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a>.</p></>,
  },
  terms: {
    title: "Terms of sale",
    body: <><p>These terms apply to orders placed on the Yuva store in India.</p><h2>Orders</h2><p>An order is accepted when the store issues an order number. We may cancel an order affected by stock errors, invalid information, abuse or an inability to deliver.</p><h2>Price and payment</h2><p>Displayed prices are in Indian rupees and include GST. Shipping is free. Payment is collected by cash on delivery.</p><h2>Availability</h2><p>Products remain subject to availability. The server confirms price and stock when an order is placed.</p><h2>Product information</h2><p>Use the product only as directed on the final packaging. Stop use and seek professional advice if irritation occurs. Website information is not medical advice.</p><h2>Contact</h2><p>Questions may be sent to <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a>.</p></>,
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = policies[slug as keyof typeof policies];
  return { title: policy?.title ?? "Policy" };
}

export function generateStaticParams() { return Object.keys(policies).map((slug) => ({ slug })); }

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = policies[slug as keyof typeof policies];
  if (!policy) notFound();
  return <article className="page-shell narrow policy"><p className="eyebrow">Yuva Skincare</p><h1 className="page-title">{policy.title}</h1><p className="disclosure">Effective 18 July 2026</p>{policy.body}</article>;
}
