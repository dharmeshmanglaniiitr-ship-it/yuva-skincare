import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <div className="logo">YUVA</div>
        <p>Conscious skincare, born in Sikkim.</p>
        <a href="mailto:dharmesh.manglani.iitr@gmail.com">dharmesh.manglani.iitr@gmail.com</a>
      </div>
      <div className="footer-links">
        <Link href="/policies/shipping">Shipping</Link>
        <Link href="/policies/returns">Returns</Link>
        <Link href="/policies/privacy">Privacy</Link>
        <Link href="/policies/terms">Terms</Link>
        <Link href="/seller">Seller</Link>
      </div>
      <p className="fine-print">© {new Date().getFullYear()} Yuva Skincare. India.</p>
    </footer>
  );
}
