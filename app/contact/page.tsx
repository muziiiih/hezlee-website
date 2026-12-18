import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";

export default function Contact() {
  return (
    <main className="page wrap">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">WE ARE HERE TO HELP</span>
        <h1>Contact HEZLEE</h1>
        <p>
          For product enquiries, order support, bulk packs, or payment assistance, call or message our
          team directly.
        </p>
      </div>

      <div className="info-grid">
        <article className="info-card">
          <h2>
            <Phone size={18} style={{ display: "inline", verticalAlign: "-3px", marginRight: 8 }} />
            Direct Phone Call Support
          </h2>
          <p>
            <strong>Customer Care Number:</strong>{" "}
            <a href="tel:+917907647690" style={{ textDecoration: "underline", fontWeight: 700 }}>
              +91 79076 47690
            </a>
            <br />
            Support Hours: Monday – Saturday, 9:30 AM – 6:30 PM IST
          </p>
          <a className="button primary" href="tel:+917907647690">
            <Phone size={15} style={{ marginRight: 7 }} /> Call +91 79076 47690
          </a>
        </article>

        <article className="info-card">
          <h2>
            <MessageCircle size={18} style={{ display: "inline", verticalAlign: "-3px", marginRight: 8 }} />
            WhatsApp Support
          </h2>
          <p>
            <strong>HEZLEE WhatsApp Business:</strong> +91 9946429595
            <br />
            Service Region: Kerala &amp; India
          </p>
          <a
            className="button secondary"
            href="https://wa.me/919946429595"
            target="_blank"
            rel="noreferrer"
          >
            Chat on WhatsApp
          </a>
        </article>

        <article className="info-card">
          <h2>
            <Mail size={18} style={{ display: "inline", verticalAlign: "-3px", marginRight: 8 }} />
            Email &amp; Order Assistance
          </h2>
          <p>
            <strong>Official Email:</strong>{" "}
            <a href="mailto:hezleeindia@gmail.com" style={{ textDecoration: "underline", fontWeight: 700 }}>
              hezleeindia@gmail.com
            </a>
            <br />
            Include your Order Reference (`HZ...`) for fast tracking or cancellation help.
          </p>
          <div className="actions">
            <Link className="button secondary" href="/order-details">
              View Order Details
            </Link>
            <Link className="button secondary" href="/shipping">
              Shipping &amp; Refunds
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
