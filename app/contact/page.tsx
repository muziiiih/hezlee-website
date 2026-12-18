import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";

export default function Contact() {
  return (
    <main className="page wrap">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">WE ARE HERE TO HELP</span>
        <h1>Contact HEZLEE</h1>
        <p>
          For product enquiries, order support, bulk packs, or payment assistance, reach our team
          directly via WhatsApp or email.
        </p>
      </div>

      <div className="info-grid">
        <article className="info-card">
          <h2>
            <MessageCircle size={18} style={{ display: "inline", verticalAlign: "-3px", marginRight: 8 }} />
            WhatsApp &amp; Phone Support
          </h2>
          <p>
            <strong>HEZLEE Care Support</strong>
            <br />
            Phone / WhatsApp: +91 9946429595
            <br />
            Service Region: Kerala &amp; India
          </p>
          <a
            className="button primary"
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
            Support Hours: Monday – Saturday, 9:30 AM – 6:30 PM IST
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
