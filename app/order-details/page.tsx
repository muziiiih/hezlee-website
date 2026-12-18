"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  MapPin,
  Package,
  Search,
  Truck,
  Phone,
  Mail,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { launchRazorpayCheckout } from "@/lib/razorpay-client";

interface OrderItem {
  product_name: string;
  quantity: number;
  selected_size: string;
  unit_price?: number | null;
}

interface OrderRecord {
  id?: string;
  reference: string;
  customer_name?: string;
  phone?: string;
  email?: string;
  delivery_address?: Record<string, string> | string | null;
  status: string;
  tracking_id?: string | null;
  total?: number | null;
  payment_status?: string;
  payment_method?: string;
  razorpay_payment_id?: string | null;
  upi_reference?: string | null;
  cancel_request_status?: "none" | "pending" | "approved" | "rejected";
  cancel_reason?: string | null;
  cancel_requested_at?: string | null;
  status_before_cancel?: string | null;
  cancel_admin_note?: string | null;
  created_at?: string;
  order_items?: OrderItem[];
}

const STAGES = [
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

function formatAddress(addr: OrderRecord["delivery_address"]): string {
  if (!addr) return "Address on file";
  if (typeof addr === "string") return addr;
  return [
    addr.house,
    addr.locality,
    addr.city,
    addr.district,
    addr.state,
    addr.pin,
    addr.landmark,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function OrderDetailsPage() {
  const [refInput, setRefInput] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [payingOrder, setPayingOrder] = useState(false);
  const [payMsg, setPayMsg] = useState("");
  const [showCancelBox, setShowCancelBox] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState("");
  const [error, setError] = useState("");

  function readLocalLastOrder(): OrderRecord | null {
    try {
      const raw = localStorage.getItem("hezlee-last-order");
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        ref?: string;
        form?: Record<string, string>;
        subtotal?: number;
        status?: string;
        payment_status?: string;
        cancel_request_status?: "none" | "pending" | "approved" | "rejected";
        cancel_reason?: string | null;
        cancel_admin_note?: string | null;
        items?: Array<{ product: { name: string; price?: number }; size: string; qty: number }>;
      };
      if (!parsed.ref) return null;
      return {
        reference: parsed.ref,
        customer_name: parsed.form?.name,
        phone: parsed.form?.phone,
        email: parsed.form?.email,
        delivery_address: parsed.form,
        total: parsed.subtotal ?? null,
        status: parsed.status || "confirmed",
        payment_status: parsed.payment_status || "pending confirmation",
        cancel_request_status: parsed.cancel_request_status,
        cancel_reason: parsed.cancel_reason ?? null,
        cancel_admin_note: parsed.cancel_admin_note ?? null,
        order_items: (parsed.items || []).map((i) => ({
          product_name: i.product.name,
          selected_size: i.size,
          quantity: i.qty,
          unit_price: i.product.price,
        })),
      };
    } catch {
      return null;
    }
  }

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      const localOrder = readLocalLastOrder();
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data = (await res.json()) as { orders?: OrderRecord[] };
          const list = data.orders || [];
          let syncedOrder: OrderRecord | null = null;
          const missingLocal =
            localOrder && !list.some((o) => o.reference === localOrder.reference);
          if (missingLocal && localOrder.order_items?.length) {
            try {
              const syncRes = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  reference: localOrder.reference,
                  customer_name: localOrder.customer_name,
                  phone: localOrder.phone,
                  email: localOrder.email,
                  delivery_address: localOrder.delivery_address,
                  payment_method: "online_razorpay",
                  items: localOrder.order_items.map((it) => ({
                    name: it.product_name,
                    size: it.selected_size,
                    qty: it.quantity,
                    unit_price: it.unit_price,
                  })),
                }),
              });
              if (syncRes.ok) {
                const syncData = (await syncRes.json()) as { order?: OrderRecord };
                syncedOrder = syncData.order || null;
                if (
                  localOrder.cancel_request_status === "pending" ||
                  localOrder.status === "cancellation_requested"
                ) {
                  const cancelRes = await fetch("/api/orders/cancel", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      reference: localOrder.reference,
                      reason: localOrder.cancel_reason || "Customer requested order cancellation",
                    }),
                  });
                  if (cancelRes.ok) {
                    const cancelData = (await cancelRes.json()) as { order?: OrderRecord };
                    if (cancelData.order) syncedOrder = cancelData.order;
                  }
                }
              }
            } catch {
              // Keep local display even if offline
            }
          }
          const combined = missingLocal
            ? [syncedOrder || localOrder, ...list]
            : list;
          setOrders(combined);
          if (combined.length > 0) setSelectedOrder(combined[0]);
        } else if (localOrder) {
          setOrders([localOrder]);
          setSelectedOrder(localOrder);
        }
      } catch {
        if (localOrder) {
          setOrders([localOrder]);
          setSelectedOrder(localOrder);
        }
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  async function lookupOrder(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = refInput.trim();
    if (!cleaned) return;
    setError("");

    const localMatch = orders.find(
      (o) => o.reference.toLowerCase() === cleaned.toLowerCase()
    );
    if (localMatch) {
      setSelectedOrder(localMatch);
      return;
    }

    try {
      const res = await fetch(
        `/api/orders?reference=${encodeURIComponent(cleaned)}`
      );
      if (res.status === 401) {
        setError("Please sign in to view your order details.");
        return;
      }
      const data = (await res.json()) as { orders?: OrderRecord[] };
      if (data.orders && data.orders.length > 0) {
        setSelectedOrder(data.orders[0]);
      } else {
        setError(`No order found with reference "${cleaned}".`);
      }
    } catch {
      setError("Unable to search order details right now.");
    }
  }

  async function handlePayPendingOrder() {
    if (!selectedOrder?.id) return;
    setPayingOrder(true);
    setPayMsg("");
    setError("");
    try {
      const res = await launchRazorpayCheckout({
        orderId: selectedOrder.id,
        reference: selectedOrder.reference,
        customerName: selectedOrder.customer_name || "HEZLEE Customer",
        customerEmail: selectedOrder.email || "",
        customerPhone: selectedOrder.phone || "",
      });
      setPayMsg(`Payment verified! Razorpay ID: ${res.paymentId}`);
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              payment_status: "paid",
              payment_method: "online_razorpay",
              razorpay_payment_id: res.paymentId,
            }
          : prev
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.reference === selectedOrder.reference
            ? { ...o, payment_status: "paid", razorpay_payment_id: res.paymentId }
            : o
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Online payment could not be completed."
      );
    } finally {
      setPayingOrder(false);
    }
  }

  async function handleRequestCancel(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setCancelling(true);
    setCancelMsg("");
    setError("");
    try {
      const res = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedOrder.id,
          reference: selectedOrder.reference,
          reason: cancelReason,
          order_fallback: {
            customer_name: selectedOrder.customer_name,
            phone: selectedOrder.phone,
            delivery_address: selectedOrder.delivery_address,
            items: selectedOrder.order_items,
          },
        }),
      });
      const data = (await res.json()) as {
        order?: OrderRecord;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Could not submit cancellation request.");
        return;
      }
      setSelectedOrder(data.order);
      setOrders((prev) =>
        prev.map((o) =>
          o.reference === data.order!.reference ? data.order! : o
        )
      );
      try {
        const raw = localStorage.getItem("hezlee-last-order");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.ref === data.order.reference) {
            localStorage.setItem(
              "hezlee-last-order",
              JSON.stringify({
                ...parsed,
                status: data.order.status,
                cancel_request_status: data.order.cancel_request_status,
                cancel_reason: data.order.cancel_reason,
              })
            );
          }
        }
      } catch {
        // Ignore localStorage write errors
      }
      setShowCancelBox(false);
      setCancelReason("");
      setCancelMsg(
        data.message ||
          "Cancellation request sent to HEZLEE admin for approval."
      );
    } finally {
      setCancelling(false);
    }
  }

  const effectiveStageStatus =
    selectedOrder?.status === "cancellation_requested"
      ? selectedOrder.status_before_cancel || "confirmed"
      : selectedOrder?.status || "confirmed";

  const activeStageIndex = selectedOrder
    ? Math.max(0, STAGES.indexOf(effectiveStageStatus))
    : 0;

  const canRequestCancel = Boolean(
    selectedOrder &&
      selectedOrder.status !== "cancelled" &&
      selectedOrder.status !== "delivered" &&
      selectedOrder.status !== "cancellation_requested" &&
      selectedOrder.cancel_request_status !== "pending"
  );

  return (
    <main className="page wrap hz-order-page">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">HEZLEE ORDER SUMMARY</span>
        <h1>Order Details</h1>
        <p>
          Review your order summary, itemized products, delivery details, and live status.
        </p>
      </div>

      <section className="hz-order-search-wrap hz-anim-rise">
        <form className="hz-order-search-card" onSubmit={lookupOrder}>
          <label htmlFor="order-ref-input">
            <ClipboardList size={16} /> Order Reference
          </label>
          <div className="hz-order-search-row">
            <input
              id="order-ref-input"
              required
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="e.g. HZ12345678"
            />
            <button className="button primary" type="submit">
              <Search size={15} /> View Details
            </button>
          </div>
          {error ? (
            <p className="hz-order-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>

        {orders.length > 1 ? (
          <div className="hz-recent-pills">
            <span>Recent orders:</span>
            {orders.map((o) => (
              <button
                key={o.reference}
                type="button"
                className={`hz-pill-btn ${
                  selectedOrder?.reference === o.reference ? "is-selected" : ""
                }`}
                onClick={() => {
                  setSelectedOrder(o);
                  setError("");
                }}
              >
                {o.reference}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {loading ? (
        <section className="info-card hz-order-empty">
          <p>Loading your order details…</p>
        </section>
      ) : selectedOrder ? (
        <section className="hz-order-detail-grid hz-anim-rise">
          {/* Primary Order Summary & Timeline */}
          <article className="info-card hz-order-main-card">
            <div className="hz-order-top-row">
              <div>
                <span className="eyebrow">ORDER REFERENCE</span>
                <h2>{selectedOrder.reference}</h2>
                {selectedOrder.created_at ? (
                  <p className="muted">
                    Placed on {new Date(selectedOrder.created_at).toLocaleDateString()}
                  </p>
                ) : null}
              </div>
              <div className="hz-order-badges">
                <span className="hz-status-badge">
                  {selectedOrder.status.replaceAll("_", " ")}
                </span>
                {selectedOrder.payment_status ? (
                  <span className="hz-pay-badge">{selectedOrder.payment_status}</span>
                ) : null}
              </div>
            </div>

            {selectedOrder.status === "cancellation_requested" ||
            selectedOrder.cancel_request_status === "pending" ? (
              <div className="hz-cancel-banner is-pending">
                <AlertCircle size={17} />
                <div>
                  <strong>Cancellation Pending Admin Approval</strong>
                  <p>
                    Your order stays placed and active unless HEZLEE admin approves cancellation.
                    {selectedOrder.cancel_reason
                      ? ` Reason: "${selectedOrder.cancel_reason}"`
                      : ""}
                  </p>
                </div>
              </div>
            ) : selectedOrder.status === "cancelled" ? (
              <div className="hz-cancel-banner is-cancelled">
                <XCircle size={17} />
                <div>
                  <strong>Order Cancelled (Approved by Admin)</strong>
                  {selectedOrder.cancel_admin_note ? (
                    <p>{selectedOrder.cancel_admin_note}</p>
                  ) : null}
                </div>
              </div>
            ) : selectedOrder.cancel_request_status === "rejected" ? (
              <div className="hz-cancel-banner is-kept">
                <CheckCircle2 size={17} />
                <div>
                  <strong>Cancellation Not Approved — Order Remains Placed</strong>
                  {selectedOrder.cancel_admin_note ? (
                    <p>{selectedOrder.cancel_admin_note}</p>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="hz-order-timeline">
              {STAGES.map((stage, idx) => {
                const done = idx <= activeStageIndex;
                return (
                  <div
                    key={stage}
                    className={`hz-timeline-step ${done ? "is-done" : ""}`}
                  >
                    <span className="hz-step-dot">
                      {done ? <CheckCircle2 size={15} /> : idx + 1}
                    </span>
                    <small>{stage.replaceAll("_", " ")}</small>
                  </div>
                );
              })}
            </div>

            <div className="hz-order-items-box">
              <h3>
                <Package size={18} /> Ordered Items
              </h3>
              {selectedOrder.order_items?.length ? (
                <ul className="hz-order-items-list">
                  {selectedOrder.order_items.map((item, idx) => (
                    <li key={idx}>
                      <div>
                        <strong>{item.product_name}</strong>
                        <span>
                          Size: {item.selected_size} · Qty: {item.quantity}
                        </span>
                      </div>
                      <span className="hz-item-price">
                        {item.unit_price ? `₹${item.unit_price}` : "Confirmed via HEZLEE"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Item summary unavailable for this order.</p>
              )}
            </div>
          </article>

          {/* Delivery & Contact Card */}
          <aside className="info-card hz-order-side-card">
            <h3>
              <Truck size={18} /> Delivery Information
            </h3>
            <div className="hz-detail-kv">
              <span>Tracking ID</span>
              <strong>{selectedOrder.tracking_id || "Assigned upon dispatch"}</strong>
            </div>
            {selectedOrder.payment_status ? (
              <div className="hz-detail-kv">
                <span>Payment Status</span>
                <strong>{selectedOrder.payment_status.replaceAll("_", " ")}</strong>
              </div>
            ) : null}
            {selectedOrder.razorpay_payment_id ? (
              <div className="hz-detail-kv">
                <span>Razorpay Payment ID</span>
                <strong>{selectedOrder.razorpay_payment_id}</strong>
              </div>
            ) : null}
            {selectedOrder.upi_reference ? (
              <div className="hz-detail-kv">
                <span>UPI UTR Reference</span>
                <strong>{selectedOrder.upi_reference}</strong>
              </div>
            ) : null}
            {selectedOrder.total ? (
              <div className="hz-detail-kv">
                <span>Order Total</span>
                <strong>₹{selectedOrder.total}</strong>
              </div>
            ) : null}
            {selectedOrder.customer_name ? (
              <div className="hz-detail-kv">
                <span>Recipient</span>
                <strong>{selectedOrder.customer_name}</strong>
              </div>
            ) : null}
            {selectedOrder.phone ? (
              <div className="hz-detail-kv">
                <span>
                  <Phone size={13} /> Phone
                </span>
                <strong>{selectedOrder.phone}</strong>
              </div>
            ) : null}
            {selectedOrder.email ? (
              <div className="hz-detail-kv">
                <span>
                  <Mail size={13} /> Email
                </span>
                <strong>{selectedOrder.email}</strong>
              </div>
            ) : null}
            <div className="hz-detail-kv">
              <span>
                <MapPin size={13} /> Delivery Address
              </span>
              <strong>{formatAddress(selectedOrder.delivery_address)}</strong>
            </div>

            {payMsg ? (
              <p className="hz-notice" style={{ marginTop: 12 }}>
                {payMsg}
              </p>
            ) : null}
            {cancelMsg ? (
              <p className="hz-notice" style={{ marginTop: 12 }}>
                {cancelMsg}
              </p>
            ) : null}

            <div className="hz-order-actions">
              {selectedOrder.payment_status !== "paid" &&
              selectedOrder.status !== "cancelled" &&
              selectedOrder.id &&
              Number(selectedOrder.total) > 0 ? (
                <button
                  type="button"
                  className="button primary full"
                  disabled={payingOrder}
                  onClick={handlePayPendingOrder}
                >
                  <CreditCard size={15} style={{ marginRight: 7 }} />
                  {payingOrder
                    ? "Opening Online Pay…"
                    : `Pay ₹${selectedOrder.total} Online Now`}
                </button>
              ) : null}
              {canRequestCancel ? (
                showCancelBox ? (
                  <form className="hz-cancel-form" onSubmit={handleRequestCancel}>
                    <label>
                      Reason for cancellation (optional)
                      <input
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="e.g. Ordered wrong size or changed mind"
                        maxLength={300}
                      />
                    </label>
                    <p className="muted" style={{ margin: "6px 0 10px" }}>
                      Note: Cancellation requires HEZLEE admin approval. If not approved, your order stays placed.
                    </p>
                    <div className="actions" style={{ marginTop: 0, gap: 8 }}>
                      <button
                        type="submit"
                        className="button primary"
                        style={{ background: "#a33326", borderColor: "#a33326" }}
                        disabled={cancelling}
                      >
                        {cancelling ? "Sending Request…" : "Submit Cancel Request"}
                      </button>
                      <button
                        type="button"
                        className="button secondary"
                        onClick={() => setShowCancelBox(false)}
                      >
                        Keep Order
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="button secondary full hz-cancel-trigger"
                    onClick={() => setShowCancelBox(true)}
                  >
                    <XCircle size={15} style={{ marginRight: 7 }} /> Request Order Cancellation
                  </button>
                )
              ) : null}
              <a
                href={`https://wa.me/919946429595?text=${encodeURIComponent(
                  `Hello HEZLEE, checking order details for ${selectedOrder.reference}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="button secondary full"
              >
                Need Help on WhatsApp
              </a>
              <Link href="/shop" className="button secondary full">
                Continue Shopping
              </Link>
            </div>
          </aside>
        </section>
      ) : (
        <section className="info-card hz-order-empty hz-anim-rise">
          <Package size={32} />
          <h2>No orders found yet</h2>
          <p>
            Once you place an order, enter your reference number above or visit our shop to get started.
          </p>
          <Link href="/shop" className="button primary">
            Browse Products
          </Link>
        </section>
      )}
    </main>
  );
}
