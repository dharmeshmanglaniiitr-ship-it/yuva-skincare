import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <div className="logo"><span>YUVA</span><small>SIKKIM</small></div>
        <p>Quiet, considered skincare.<br />Rooted in the Eastern Himalayas.</p>
      </div>
      <div className="footer-column">
        <strong>Explore</strong>
        <Link href="/#shop">The collection</Link>
        <Link href="/#story">Our Sikkim story</Link>
        <Link href="/track">Track an order</Link>
      </div>
      <div className="footer-column">
        <strong>Care</strong>
        <Link href="/policies/shipping">Shipping</Link>
        <Link href="/policies/returns">Returns</Link>
        <Link href="/policies/privacy">Privacy</Link>
        <Link href="/policies/terms">Terms</Link>
      </div>
      <div className="footer-column">
        <strong>Contact</strong>
        <a href="mailto:dharmesh.manglani.iitr@gmail.com">Email Yuva</a>
        <Link href="/seller">Seller access</Link>
      </div>
      <div className="fine-print"><span>© {new Date().getFullYear()} Yuva Skincare, India.</span><span>Prices include GST.</span></div>
    </footer>
  );
}
