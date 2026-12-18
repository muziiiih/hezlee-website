"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, Smartphone, MessageCircle, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { launchRazorpayCheckout } from "@/lib/razorpay-client";

type CheckoutForm = {
  name: string;
  phone: string;
  email: string;
  house: string;
  locality: string;
  city: string;
  district: string;
  state: string;
  pin: string;
  landmark: string;
};

type PaymentMethod = "online_razorpay" | "upi_direct" | "whatsapp";

const KERALA_DISTRICTS: Record<string, string[]> = {
  "Thiruvananthapuram": ["Thiruvananthapuram", "Neyyattinkara", "Attingal", "Nedumangad", "Varkala"],
  "Kollam": ["Kollam", "Punalur", "Karunagappally", "Kottarakkara", "Paravur"],
  "Pathanamthitta": ["Pathanamthitta", "Thiruvalla", "Adoor", "Ranni", "Pandalam"],
  "Alappuzha": ["Alappuzha", "Cherthala", "Kayamkulam", "Mavelikkara", "Chengannur"],
  "Kottayam": ["Kottayam", "Changanassery", "Pala", "Vaikom", "Ettumanoor"],
  "Idukki": ["Painavu", "Thodupuzha", "Munnar", "Kattappana", "Adimali"],
  "Ernakulam": ["Kochi", "Aluva", "Angamaly", "Perumbavoor", "Muvattupuzha", "North Paravur", "Kothamangalam"],
  "Thrissur": ["Thrissur", "Chalakudy", "Guruvayur", "Irinjalakuda", "Kodungallur", "Wadakkanchery"],
  "Palakkad": ["Palakkad", "Ottapalam", "Shoranur", "Mannarkkad", "Chittur"],
  "Malappuram": ["Malappuram", "Manjeri", "Tirur", "Perinthalmanna", "Ponnani", "Kottakkal", "Nilambur"],
  "Kozhikode": ["Kozhikode", "Vadakara", "Koyilandy", "Feroke", "Ramanattukara"],
  "Wayanad": ["Kalpetta", "Sulthan Bathery", "Mananthavady", "Meppadi"],
  "Kannur": ["Kannur", "Thalassery", "Payyannur", "Mattannur", "Taliparamba"],
  "Kasaragod": ["Kasaragod", "Kanhangad", "Nileshwar", "Uppala"],
};

const initialForm: CheckoutForm = {
  name: "",
  phone: "",
  email: "",
  house: "",
  locality: "",
  city: "",
  district: "",
  state: "Kerala",
  pin: "",
  landmark: "",
};

const HEZLEE_UPI_ID = process.env.NEXT_PUBLIC_HEZLEE_UPI_ID?.trim() || "";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [form, setForm] = useState<CheckoutForm>(initialForm);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("online_razorpay");
  const [upiReference, setUpiReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | {
    ref: string;
    method: PaymentMethod;
    paymentId?: string;
    upiRef?: string;
  }>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data: { user?: { email?: string; name?: string } | null }) => {
        if (!data.user) {
          window.location.replace("/login?next=/checkout");
        } else {
          setForm((current) => ({
            ...current,
            email: data.user?.email || current.email,
            name: current.name || data.user?.name || "",
          }));
        }
      })
      .catch(() => window.location.replace("/login?next=/checkout"));
  }, []);

  const districts = useMemo(() => Object.keys(KERALA_DISTRICTS), []);
  const cities = form.district ? KERALA_DISTRICTS[form.district] ?? [] : [];
  const draftUpiUrl =
    HEZLEE_UPI_ID && subtotal > 0
      ? `upi://pay?pa=${encodeURIComponent(HEZLEE_UPI_ID)}&pn=HEZLEE&am=${subtotal}&cu=INR&tn=${encodeURIComponent("HEZLEE Order")}`
      : "";

  function updateText(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    if (name === "phone") {
      setForm((current) => ({ ...current, phone: value.replace(/\D/g, "").slice(0, 10) }));
    } else if (name === "pin") {
      setForm((current) => ({ ...current, pin: value.replace(/\D/g, "").slice(0, 6) }));
    } else if (name === "name") {
      setForm((current) => ({ ...current, name: value.replace(/[^a-zA-Z\s.'-]/g, "") }));
    } else {
      setForm((current) => ({ ...current, [name]: value }));
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!items.length) {
      setError("Your cart is empty. Add a product before checkout.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!/^\d{6}$/.test(form.pin)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }
    if (!form.district || !form.city) {
      setError("Please select your district and city from the dropdowns.");
      return;
    }
    if (paymentMethod === "upi_direct") {
      const cleanedUtr = upiReference.trim();
      if (!/^[A-Za-z0-9]{8,40}$/.test(cleanedUtr)) {
        setError("Please enter your 8–40 character UPI Transaction / UTR Reference ID.");
        return;
      }
    }

    const ref = "HZ" + Date.now().toString().slice(-8);
    const lines = items
      .map(
        (item, index) =>
          `${index + 1}. ${item.product.name}\nSize: ${item.size}\nQuantity: ${item.qty}\nPrice: ₹${(item.product.price || 0) * item.qty}`
      )
      .join("\n\n");
    const address = [
      form.house,
      form.locality,
      form.city,
      form.district,
      form.state,
      form.pin,
      form.landmark,
    ]
      .filter(Boolean)
      .join(", ");

    setBusy(true);
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: ref,
          customer_name: form.name,
          phone: form.phone,
          email: form.email,
          delivery_address: form,
          payment_method: paymentMethod,
          upi_reference: paymentMethod === "upi_direct" ? upiReference.trim() : undefined,
          items: items.map((i) => ({
            slug: i.product.slug,
            name: i.product.name,
            size: i.size,
            qty: i.qty,
            unit_price: i.product.price,
          })),
        }),
      });
      const orderData = (await orderRes.json()) as {
        order?: { id: string; reference: string; payment_status?: string };
        error?: string;
      };
      if (!orderRes.ok || !orderData.order) {
        setError(orderData.error || "Could not record your order. Please try again.");
        return;
      }

      const savedOrder = orderData.order;
      localStorage.setItem(
        "hezlee-last-order",
        JSON.stringify({
          ref: savedOrder.reference,
          form,
          items,
          subtotal,
          payment_status: savedOrder.payment_status,
        })
      );

      if (paymentMethod === "online_razorpay") {
        const payResult = await launchRazorpayCheckout({
          orderId: savedOrder.id,
          reference: savedOrder.reference,
          customerName: form.name,
          customerEmail: form.email,
          customerPhone: form.phone,
        });
        localStorage.setItem(
          "hezlee-last-order",
          JSON.stringify({
            ref: savedOrder.reference,
            form,
            items,
            subtotal,
            payment_status: "paid",
            payment_id: payResult.paymentId,
          })
        );
        clear();
        setDone({
          ref: savedOrder.reference,
          method: "online_razorpay",
          paymentId: payResult.paymentId,
        });
        return;
      }

      if (paymentMethod === "upi_direct") {
        clear();
        setDone({
          ref: savedOrder.reference,
          method: "upi_direct",
          upiRef: upiReference.trim(),
        });
        return;
      }

      // WhatsApp flow
      const message = `NEW HEZLEE WEBSITE ORDER\nReference: ${savedOrder.reference}\n\nCustomer: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email || "Not provided"}\n\nDelivery address: ${address}\n\nORDER ITEMS\n${lines}\n\nOrder Subtotal: ₹${subtotal}\nDelivery charges will be confirmed by HEZLEE. Please confirm this order.`;
      clear();
      window.open(
        `https://wa.me/919946429595?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer"
      );
      setDone({ ref: savedOrder.reference, method: "whatsapp" });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Checkout failed. Your order may still be visible in Order Details."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page wrap checkout-page">
      <div className="page-heading">
        <span className="eyebrow">A FEW DETAILS, THEN YOU&apos;RE DONE</span>
        <h1>Checkout</h1>
        <p>Enter your delivery details and pay securely online via UPI / Card / NetBanking or confirm on WhatsApp.</p>
      </div>

      {done ? (
        <div className="success-panel">
          <h2>
            <CheckCircle2 size={22} style={{ display: "inline", verticalAlign: "-4px", marginRight: 8 }} />
            {done.method === "online_razorpay"
              ? `Payment Confirmed — Order ${done.ref}`
              : done.method === "upi_direct"
              ? `Order ${done.ref} Recorded (UPI Submitted)`
              : `Your order ${done.ref} is recorded`}
          </h2>
          {done.paymentId ? (
            <p>
              <strong>Razorpay Payment ID:</strong> {done.paymentId} · Payment Status: <strong>Paid</strong>
            </p>
          ) : null}
          {done.upiRef ? (
            <p>
              <strong>UPI Reference / UTR:</strong> {done.upiRef} · Pending Admin Verification
            </p>
          ) : null}
          <p>
            Track your order status and delivery tracking ID anytime on the{" "}
            <Link href="/order-details" style={{ textDecoration: "underline", fontWeight: 700 }}>
              Order Details
            </Link>{" "}
            page.
          </p>
          <div className="actions">
            <Link href="/order-details" className="button primary">
              View Order Details
            </Link>
            <Link href="/shop" className="button secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <form className="checkout-form" onSubmit={submit}>
          <section className="form-panel checkout-fields">
            <div className="checkout-panel-heading">
              <span className="checkout-icon">♡</span>
              <div>
                <h2>Customer details</h2>
                <p>We use these details to coordinate your delivery and payment receipt.</p>
              </div>
            </div>
            <label>
              Full name <span>*</span>
              <input
                name="name"
                autoComplete="name"
                required
                value={form.name}
                onChange={updateText}
                placeholder="Enter your full name"
                pattern="[A-Za-z\s.'-]+"
                title="Use letters and spaces only"
              />
            </label>
            <label>
              Mobile number <span>*</span>
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                required
                value={form.phone}
                onChange={updateText}
                placeholder="10-digit mobile number"
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                title="Enter a valid 10-digit Indian mobile number"
              />
            </label>
            <label>
              Email address <small>(for order confirmation)</small>
              <input
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={updateText}
                placeholder="you@example.com"
              />
            </label>

            <div className="form-divider">
              <span>DELIVERY ADDRESS</span>
            </div>
            <label>
              House / building <span>*</span>
              <input
                name="house"
                required
                autoComplete="address-line1"
                value={form.house}
                onChange={updateText}
                placeholder="House name or building number"
              />
            </label>
            <label>
              Street / locality <span>*</span>
              <input
                name="locality"
                required
                autoComplete="address-line2"
                value={form.locality}
                onChange={updateText}
                placeholder="Street or locality"
              />
            </label>
            <div className="checkout-select-grid">
              <label>
                State <span>*</span>
                <select
                  name="state"
                  value={form.state}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      state: e.target.value,
                      district: "",
                      city: "",
                    }))
                  }
                  required
                >
                  <option value="Kerala">Kerala</option>
                </select>
              </label>
              <label>
                District <span>*</span>
                <select
                  name="district"
                  value={form.district}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      district: e.target.value,
                      city: "",
                    }))
                  }
                  required
                >
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                City / town <span>*</span>
                <select
                  name="city"
                  value={form.city}
                  onChange={(e) =>
                    setForm((current) => ({ ...current, city: e.target.value }))
                  }
                  required
                  disabled={!form.district}
                >
                  <option value="">
                    {form.district ? "Select city / town" : "Select district first"}
                  </option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                PIN code <span>*</span>
                <input
                  name="pin"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  required
                  value={form.pin}
                  onChange={updateText}
                  placeholder="6-digit PIN code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  title="Enter a 6-digit PIN code"
                />
              </label>
            </div>
            <label>
              Landmark <small>(optional)</small>
              <input
                name="landmark"
                value={form.landmark}
                onChange={updateText}
                placeholder="Nearby landmark"
              />
            </label>

            <div className="form-divider">
              <span>PAYMENT METHOD</span>
            </div>
            <div className="hz-pay-options" role="radiogroup" aria-label="Payment Method">
              <button
                type="button"
                className={`hz-pay-option ${
                  paymentMethod === "online_razorpay" ? "is-selected" : ""
                }`}
                onClick={() => setPaymentMethod("online_razorpay")}
              >
                <CreditCard size={18} />
                <div>
                  <strong>Online Pay (UPI / Cards / NetBanking)</strong>
                  <small>Instant verified checkout via Razorpay</small>
                </div>
              </button>

              <button
                type="button"
                className={`hz-pay-option ${
                  paymentMethod === "upi_direct" ? "is-selected" : ""
                }`}
                onClick={() => setPaymentMethod("upi_direct")}
              >
                <Smartphone size={18} />
                <div>
                  <strong>Direct UPI Transfer (UTR Reference)</strong>
                  <small>Pay via GPay / PhonePe / Paytm UPI &amp; enter UTR ID</small>
                </div>
              </button>

              <button
                type="button"
                className={`hz-pay-option ${
                  paymentMethod === "whatsapp" ? "is-selected" : ""
                }`}
                onClick={() => setPaymentMethod("whatsapp")}
              >
                <MessageCircle size={18} />
                <div>
                  <strong>Confirm via WhatsApp</strong>
                  <small>Coordinate payment &amp; delivery on WhatsApp</small>
                </div>
              </button>
            </div>

            {paymentMethod === "upi_direct" ? (
              <div className="hz-upi-box">
                {HEZLEE_UPI_ID ? (
                  <div style={{ marginBottom: 10 }}>
                    <p style={{ margin: "0 0 8px", fontSize: 13 }}>
                      Pay <strong>₹{subtotal}</strong> to UPI ID:{" "}
                      <strong>{HEZLEE_UPI_ID}</strong>
                    </p>
                    {draftUpiUrl ? (
                      <a href={draftUpiUrl} className="button secondary" style={{ padding: "8px 14px", fontSize: 12.5 }}>
                        Open UPI App to Pay ₹{subtotal}
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <p className="muted" style={{ margin: "0 0 10px" }}>
                    Add <code>NEXT_PUBLIC_HEZLEE_UPI_ID</code> in <code>.env.local</code> (or Vercel Environment Variables) to show a one-tap UPI payment link, or pay the HEZLEE team UPI and enter your UTR below.
                  </p>
                )}
                <label style={{ margin: 0 }}>
                  UPI Transaction / UTR Reference ID <span>*</span>
                  <input
                    value={upiReference}
                    onChange={(e) => setUpiReference(e.target.value)}
                    placeholder="e.g. 435128947612"
                    minLength={8}
                    maxLength={40}
                  />
                </label>
              </div>
            ) : null}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="button primary full checkout-submit"
              type="submit"
              disabled={!items.length || busy}
            >
              {busy
                ? "Processing…"
                : paymentMethod === "online_razorpay"
                ? `Pay ₹${subtotal} Online Now →`
                : paymentMethod === "upi_direct"
                ? `Submit Order with UPI Reference →`
                : `Continue with WhatsApp →`}
            </button>
            <p className="checkout-note">
              <ShieldCheck size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />
              Encrypted order verification · Check live status anytime in Order Details.
            </p>
          </section>

          <aside className="form-panel order-summary">
            <div className="checkout-panel-heading">
              <span className="checkout-icon">♡</span>
              <div>
                <h2>Your order</h2>
                <p>
                  {items.length} product line{items.length === 1 ? "" : "s"} in your cart
                </p>
              </div>
            </div>
            {items.length ? (
              items.map((item) => (
                <div className="summary-item" key={item.product.slug + item.size}>
                  <div>
                    <strong>{item.product.name}</strong>
                    <span>
                      {item.size} · Qty {item.qty}
                    </span>
                  </div>
                  <small>₹{(item.product.price || 0) * item.qty}</small>
                </div>
              ))
            ) : (
              <p className="muted">Your cart is empty. Visit the shop to add products.</p>
            )}
            {items.length ? (
              <div className="summary-item" style={{ borderBottom: 0, paddingTop: 14 }}>
                <strong>Total Payable</strong>
                <strong className="price">₹{subtotal}</strong>
              </div>
            ) : null}
            <div className="summary-trust">
              <span>✓</span>
              <p>
                {paymentMethod === "online_razorpay"
                  ? "Instant Razorpay online verification for UPI, cards, and netbanking."
                  : paymentMethod === "upi_direct"
                  ? "UPI UTR reference is attached directly to your order for confirmation."
                  : "Order details are sent to HEZLEE through WhatsApp for confirmation."}
              </p>
            </div>
          </aside>
        </form>
      )}
    </main>
  );
}
