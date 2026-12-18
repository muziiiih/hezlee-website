import Link from "next/link";

export default function Shipping() {
  return (
    <main className="page wrap">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">DISPATCH, RETURNS &amp; REFUNDS</span>
        <h1>Shipping, Cancellation &amp; Refund Policy</h1>
        <p>
          Clear delivery timelines, discreet hygiene packaging, and straightforward cancellation and
          refund guidelines for every HEZLEE order.
        </p>
      </div>

      <div className="info-grid">
        <article className="info-card">
          <h2>Order Processing &amp; Dispatch</h2>
          <p>
            Confirmed orders are typically packed in discreet moisture-proof packaging within 24–48
            business hours. Delivery across Kerala and major Indian pin codes generally completes within
            2–6 business days depending on distance and courier serviceability.
          </p>
        </article>

        <article className="info-card">
          <h2>Tracking &amp; Delivery Updates</h2>
          <p>
            Once your order is dispatched, your courier Tracking ID is updated directly on your{" "}
            <Link href="/order-details" style={{ textDecoration: "underline", fontWeight: 700 }}>
              Order Details
            </Link>{" "}
            page along with order status updates.
          </p>
        </article>

        <article className="info-card">
          <h2>Cancellations</h2>
          <p>
            Orders can be cancelled before dispatch by contacting HEZLEE with your Order Reference
            number (`HZ...`) at{" "}
            <a href="mailto:hezleeindia@gmail.com" style={{ textDecoration: "underline", fontWeight: 700 }}>
              hezleeindia@gmail.com
            </a>{" "}
            or{" "}
            <a href="https://wa.me/919946429595" target="_blank" rel="noreferrer" style={{ textDecoration: "underline", fontWeight: 700 }}>
              +91 9946429595
            </a>
            .
          </p>
        </article>

        <article className="info-card">
          <h2>Damaged Items &amp; Refunds</h2>
          <p>
            Because sanitary pads, eco napkins, and baby diapers are intimate personal hygiene items,
            opened packs cannot be returned. If your parcel arrives damaged, defective, or incorrect,
            share clear photos within 48 hours of delivery — approved refunds for prepaid online orders
            are processed back to your original payment method within 5–7 business days.
          </p>
        </article>
      </div>
    </main>
  );
}
