import Link from "next/link";

export default function Privacy() {
  return (
    <main className="page wrap">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">CUSTOMER TRUST &amp; DATA SAFETY</span>
        <h1>Privacy Policy &amp; Terms</h1>
        <p>
          HEZLEE respects your privacy and collects only the details needed to process your orders,
          coordinate delivery, and support verified customer accounts.
        </p>
      </div>

      <div className="info-grid">
        <article className="info-card">
          <h2>Information We Collect</h2>
          <p>
            When you sign in or place an order on HEZLEE, we collect your name, email address,
            10-digit contact phone number, and delivery address solely to process orders, send OTP
            sign-in verification, and update order tracking details.
          </p>
        </article>

        <article className="info-card">
          <h2>Payments &amp; Security</h2>
          <p>
            Online payments are processed through encrypted Razorpay / UPI payment gateways. HEZLEE
            does not store your debit/credit card numbers, CVV, or banking passwords on our servers.
          </p>
        </article>

        <article className="info-card">
          <h2>Order Records &amp; Reviews</h2>
          <p>
            Your order history is used to show tracking details and verify eligible customer product
            reviews. You may contact our support team at any time to review or request removal of your
            account details.
          </p>
        </article>

        <article className="info-card">
          <h2>Contact Regarding Privacy</h2>
          <p>
            For any privacy questions, data removal requests, or terms inquiries, reach us at{" "}
            <a href="mailto:hezleeindia@gmail.com" style={{ textDecoration: "underline", fontWeight: 700 }}>
              hezleeindia@gmail.com
            </a>{" "}
            or WhatsApp Business{" "}
            <a href="https://wa.me/919946429595" target="_blank" rel="noreferrer" style={{ textDecoration: "underline", fontWeight: 700 }}>
              +91 9946429595
            </a>
            .
          </p>
          <div className="actions">
            <Link className="button secondary" href="/contact">
              Contact Support
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
