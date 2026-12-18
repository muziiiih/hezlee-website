import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <div className="footer-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hezlee-logo.png"
              alt="HEZLEE"
              className="hz-footer-logo-img"
            />
          </div>
          <p>Natural cotton feel</p>
          <p>Thoughtful comfort, care, and confidence made for every day.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/">Home</Link>
          <Link href="/shop">All products</Link>
          <Link href="/about">About HEZLEE</Link>
          <Link href="/why-hezlee">Why HEZLEE</Link>
          <Link href="/design-inspiration">Design inspiration</Link>
        </div>
        <div>
          <h4>Help &amp; Orders</h4>
          <Link href="/order-details">Order details</Link>
          <Link href="/account">My account</Link>
          <Link href="/faq">FAQs</Link>
          <Link href="/shipping">Shipping policy</Link>
          <Link href="/privacy">Privacy policy</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <a href="https://wa.me/919946429595" target="_blank" rel="noreferrer">
            WhatsApp: +91 9946429595
          </a>
          <a href="mailto:hezleeindia@gmail.com">Email: hezleeindia@gmail.com</a>
          <p>For product and order enquiries.</p>
        </div>
      </div>
      <div className="copyright">
        © {new Date().getFullYear()} HEZLEE. All rights reserved.
      </div>
    </footer>
  );
}
