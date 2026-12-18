"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Package,
  ShoppingBag,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Upload,
  CheckCircle2,
  AlertCircle,
  Truck,
  Image as ImageIcon,
  RotateCcw,
  XCircle,
} from "lucide-react";
import {
  DEFAULT_SITE_PHOTOS,
  SITE_PHOTO_FIELDS,
  type SitePhotoKey,
  type SitePhotosMap,
} from "@/lib/site-photos";

type AdminProduct = {
  slug: string;
  name: string;
  category: string;
  pack?: string;
  description: string;
  price: number;
  stock: number;
  max_quantity: number;
  image: string;
  sizes: string[];
  features: string[];
  is_published: boolean;
};

type AdminOrder = {
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email?: string;
  total: number;
  status: string;
  tracking_id: string | null;
  payment_status: string;
  payment_method?: string;
  razorpay_payment_id?: string | null;
  upi_reference?: string | null;
  cancel_request_status?: "none" | "pending" | "approved" | "rejected";
  cancel_reason?: string | null;
  cancel_admin_note?: string | null;
  created_at: string;
};

type ProductFormState = {
  slug: string;
  name: string;
  category: string;
  pack: string;
  description: string;
  price: string;
  stock: string;
  max_quantity: string;
  image: string;
  sizesText: string;
  featuresText: string;
  is_published: boolean;
};

const EMPTY_FORM: ProductFormState = {
  slug: "",
  name: "",
  category: "Sanitary Pads",
  pack: "",
  description: "",
  price: "199",
  stock: "50",
  max_quantity: "5",
  image: "/images/straight-pads-photo.jpg",
  sizesText: "L – 240 mm, XL – 290 mm, XXL – 320 mm",
  featuresText:
    "Natural cotton feel surface\nBreathable bottom layer\nMoisture-proof wrapper",
  is_published: true,
};

type AdminSection = "products" | "cancellations" | "orders" | "tracking" | "photos";

export default function AdminPage() {
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
  const [checked, setChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminSection>("products");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [dbStatus, setDbStatus] = useState<{ configured: boolean; error: string | null }>({
    configured: true,
    error: null,
  });
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [sitePhotos, setSitePhotos] = useState<SitePhotosMap>(DEFAULT_SITE_PHOTOS);
  const [savingPhotoKey, setSavingPhotoKey] = useState<SitePhotoKey | null>(null);
  const [uploadingPhotoKey, setUploadingPhotoKey] = useState<SitePhotoKey | null>(null);
  const [savingAllPhotos, setSavingAllPhotos] = useState(false);

  // Quick Tracking ID form state
  const [trackRef, setTrackRef] = useState("");
  const [trackId, setTrackId] = useState("");
  const [trackStatus, setTrackStatus] = useState("shipped");
  const [trackCustomer, setTrackCustomer] = useState("");
  const [trackTotal, setTrackTotal] = useState("");

  // Direct Cancellation Decision by Reference
  const [cancelDecisionRef, setCancelDecisionRef] = useState("");
  const [cancelDecisionNote, setCancelDecisionNote] = useState("");
  const [decidingCancel, setDecidingCancel] = useState(false);

  async function load() {
    const sessRes = await fetch("/api/auth/session");
    const sessData = (await sessRes.json()) as {
      user?: { email: string; name?: string } | null;
    };
    setUser(sessData.user || null);
    setChecked(true);
    if (!sessData.user) return;

    const [p, o, sp] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/site-photos"),
    ]);
    const pj = await p.json();
    const oj = await o.json();
    const spj = await sp.json();
    if (p.ok) setProducts(pj.data || []);
    else setError(pj.error || "Admin access denied");
    if (o.ok) {
      const list = (oj.data || []) as AdminOrder[];
      setOrders(list);
      setDbStatus({
        configured: oj.dbConfigured !== false,
        error: oj.dbError || null,
      });
      if (
        list.some(
          (item) =>
            item.cancel_request_status === "pending" ||
            item.status === "cancellation_requested"
        )
      ) {
        setActiveTab((prev) => (prev === "products" ? "cancellations" : prev));
      }
    }
    if (sp.ok && spj.sitePhotos) setSitePhotos(spj.sitePhotos);
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");

    try {
      const slugVal =
        form.slug.trim() ||
        form.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

      const r = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugVal,
          name: form.name,
          category: form.category,
          pack: form.pack,
          description: form.description,
          price: Number(form.price),
          stock: Number(form.stock),
          max_quantity: Number(form.max_quantity),
          image_url: form.image,
          sizes: form.sizesText,
          features: form.featuresText,
          is_published: form.is_published,
        }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || "Could not save product.");
      } else {
        setNotice(`Saved "${j.data.name}" (₹${j.data.price}, Stock: ${j.data.stock}, Max Qty: ${j.data.max_quantity}).`);
        setForm(EMPTY_FORM);
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(file?: File) {
    if (!file) return;
    setUploading(true);
    setNotice("");
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
      } else {
        setForm((prev) => ({ ...prev, image: data.url! }));
        setNotice("Product image uploaded! Click Save Product to apply.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function saveSitePhoto(key: SitePhotoKey, overrideUrl?: string) {
    const nextUrl = (overrideUrl ?? sitePhotos[key] ?? "").trim();
    if (!nextUrl) {
      setError("Please enter or upload an image URL.");
      return;
    }
    setSavingPhotoKey(key);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/admin/site-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, url: nextUrl }),
      });
      const data = (await res.json()) as { sitePhotos?: SitePhotosMap; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not update website photo.");
      } else {
        if (data.sitePhotos) setSitePhotos(data.sitePhotos);
        const label = SITE_PHOTO_FIELDS.find((f) => f.key === key)?.label || key;
        setNotice(`Updated "${label}" photo across the website!`);
      }
    } finally {
      setSavingPhotoKey(null);
    }
  }

  async function handleSitePhotoUpload(key: SitePhotoKey, file?: File) {
    if (!file) return;
    setUploadingPhotoKey(key);
    setNotice("");
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Photo upload failed.");
        return;
      }
      setSitePhotos((prev) => ({ ...prev, [key]: data.url! }));
      await saveSitePhoto(key, data.url);
    } finally {
      setUploadingPhotoKey(null);
    }
  }

  async function saveAllSitePhotos() {
    setSavingAllPhotos(true);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/admin/site-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sitePhotos }),
      });
      const data = (await res.json()) as { sitePhotos?: SitePhotosMap; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not save website photos.");
      } else {
        if (data.sitePhotos) setSitePhotos(data.sitePhotos);
        setNotice("Saved all website photos across Homepage, Login, About Us, Why HEZLEE, Reviews & Categories.");
      }
    } finally {
      setSavingAllPhotos(false);
    }
  }

  async function toggleStock(product: AdminProduct) {
    setNotice("");
    setError("");
    const nextStock = product.stock > 0 ? 0 : 25;
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...product,
        image_url: product.image,
        stock: nextStock,
      }),
    });
    if (res.ok) {
      setNotice(
        nextStock === 0
          ? `"${product.name}" marked Out of Stock.`
          : `"${product.name}" restocked (${nextStock} available).`
      );
      load();
    }
  }

  function startEditProduct(p: AdminProduct) {
    setForm({
      slug: p.slug,
      name: p.name,
      category: p.category,
      pack: p.pack || "",
      description: p.description,
      price: String(p.price),
      stock: String(p.stock),
      max_quantity: String(p.max_quantity),
      image: p.image,
      sizesText: p.sizes.join(", "),
      featuresText: p.features.join("\n"),
      is_published: p.is_published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveTrackingId(e: React.FormEvent) {
    e.preventDefault();
    setNotice("");
    setError("");
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reference: trackRef,
        tracking_id: trackId,
        status: trackStatus,
        customer_name: trackCustomer || undefined,
        total: trackTotal ? Number(trackTotal) : undefined,
      }),
    });
    const j = await res.json();
    if (!res.ok) {
      setError(j.error || "Could not save tracking ID.");
    } else {
      setNotice(`Tracking ID "${trackId || "Cleared"}" saved for order ${trackRef}.`);
      setTrackRef("");
      setTrackId("");
      setTrackCustomer("");
      setTrackTotal("");
      load();
    }
  }

  async function updateOrderPrompt(order: AdminOrder) {
    const status = prompt(
      "New status: pending, confirmed, processing, packed, shipped, out_for_delivery, delivered, cancelled",
      order.status
    );
    if (!status) return;
    const tracking_id = prompt(
      "Tracking ID (leave blank if not assigned)",
      order.tracking_id || ""
    );
    const r = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id || order.reference,
        reference: order.reference,
        status,
        tracking_id,
      }),
    });
    const j = await r.json();
    if (r.ok) {
      setNotice(`Updated order ${order.reference}.`);
      load();
    } else {
      setError(j.error || "Could not update order.");
    }
  }

  async function markOrderPaid(order: AdminOrder) {
    setNotice("");
    setError("");
    const r = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id || order.reference,
        reference: order.reference,
        status: order.status || "confirmed",
        tracking_id: order.tracking_id,
        payment_status: "paid",
      }),
    });
    const j = await r.json();
    if (r.ok) {
      setNotice(`Marked order ${order.reference} as Paid.`);
      load();
    } else {
      setError(j.error || "Could not update payment status.");
    }
  }

  async function decideCancelRequest(
    order: AdminOrder,
    action: "approve" | "reject"
  ) {
    setNotice("");
    setError("");
    const admin_note = prompt(
      action === "approve"
        ? "Optional note for customer (Approved cancellation):"
        : "Optional note for customer (Why cancellation is not approved — order remains placed):",
      ""
    );
    if (admin_note === null) return;
    const r = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id || order.reference,
        reference: order.reference,
        cancel_action: action,
        admin_note,
      }),
    });
    const j = await r.json();
    if (r.ok) {
      setNotice(
        action === "approve"
          ? `Approved cancellation for order ${order.reference}.`
          : `Rejected cancellation for ${order.reference} — order stays placed.`
      );
      load();
    } else {
      setError(j.error || "Could not process cancellation decision.");
    }
  }

  async function decideCancelByRef(action: "approve" | "reject") {
    const cleanedRef = cancelDecisionRef.trim();
    if (!cleanedRef) {
      setError("Enter the Order Reference (e.g. HZ12345678) first.");
      return;
    }
    setDecidingCancel(true);
    setNotice("");
    setError("");
    try {
      const r = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: cleanedRef,
          reference: cleanedRef,
          cancel_action: action,
          admin_note: cancelDecisionNote.trim(),
        }),
      });
      const j = await r.json();
      if (r.ok) {
        setNotice(
          action === "approve"
            ? `Approved cancellation for order ${cleanedRef}.`
            : `Rejected cancellation for ${cleanedRef} — order stays placed.`
        );
        setCancelDecisionRef("");
        setCancelDecisionNote("");
        load();
      } else {
        setError(j.error || "Could not process cancellation decision.");
      }
    } finally {
      setDecidingCancel(false);
    }
  }

  const pendingCancels = orders.filter(
    (o) =>
      o.cancel_request_status === "pending" ||
      o.status === "cancellation_requested"
  );

  if (!checked) {
    return (
      <main className="page wrap">
        <div className="page-heading">
          <span className="eyebrow">PRIVATE AREA</span>
          <h1>HEZLEE Admin</h1>
          <p>Verifying administrator privileges…</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="page wrap">
        <div className="page-heading">
          <span className="eyebrow">ADMINISTRATOR ACCESS</span>
          <h1>Admin Sign In</h1>
          <p>Sign in with hezleeindia@gmail.com to manage products, prices, stock, quantity limits, and tracking IDs.</p>
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link className="button primary" href="/login?next=/admin">
              Go to Sign In
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isAuthorizedAdmin =
    user.email.trim().toLowerCase() === "hezleeindia@gmail.com";

  return (
    <main className="page wrap hz-admin-page">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">
          <ShieldCheck
            size={14}
            style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
          />
          HEZLEE ADMINISTRATOR CONSOLE
        </span>
        <h1>Full Store Control</h1>
        <p>
          Signed in as <strong>{user.email}</strong> · Manage prices, stock, quantity limits, images, products &amp; tracking IDs.
        </p>
        <div className="actions" style={{ justifyContent: "center" }}>
          <form action="/api/auth/signout" method="post">
            <button className="button secondary" type="submit">
              <LogOut size={15} style={{ marginRight: 6 }} /> Sign out
            </button>
          </form>
        </div>
      </div>

      {!isAuthorizedAdmin ? (
        <section
          className="info-card"
          style={{ maxWidth: 560, margin: "auto", textAlign: "center" }}
        >
          <h2>Admin Access Restricted</h2>
          <p>
            Only <strong>hezleeindia@gmail.com</strong> has administrator privileges.
          </p>
        </section>
      ) : (
        <>
          {notice ? (
            <p className="hz-admin-notice" role="status">
              <CheckCircle2
                size={16}
                style={{ display: "inline", verticalAlign: "-3px", marginRight: 7 }}
              />
              {notice}
            </p>
          ) : null}
          {error ? (
            <p className="hz-order-error" style={{ maxWidth: 860, margin: "0 auto 18px" }} role="alert">
              <AlertCircle
                size={16}
                style={{ display: "inline", verticalAlign: "-3px", marginRight: 7 }}
              />
              {error}
            </p>
          ) : null}

          {/* Single-Section Admin Switcher */}
          <nav className="hz-admin-tabs" aria-label="Admin editing sections">
            <button
              type="button"
              className={`hz-admin-tab ${activeTab === "products" ? "is-active" : ""}`}
              onClick={() => setActiveTab("products")}
            >
              <ShoppingBag size={15} />
              <span>Products ({products.length})</span>
            </button>
            <button
              type="button"
              className={`hz-admin-tab ${activeTab === "cancellations" ? "is-active" : ""}`}
              onClick={() => setActiveTab("cancellations")}
            >
              <XCircle size={15} />
              <span>Cancel Approvals</span>
              {pendingCancels.length > 0 ? (
                <span className="hz-admin-tab-badge">{pendingCancels.length}</span>
              ) : null}
            </button>
            <button
              type="button"
              className={`hz-admin-tab ${activeTab === "orders" ? "is-active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              <Package size={15} />
              <span>Customer Orders ({orders.length})</span>
            </button>
            <button
              type="button"
              className={`hz-admin-tab ${activeTab === "tracking" ? "is-active" : ""}`}
              onClick={() => setActiveTab("tracking")}
            >
              <Truck size={15} />
              <span>Tracking ID</span>
            </button>
            <button
              type="button"
              className={`hz-admin-tab ${activeTab === "photos" ? "is-active" : ""}`}
              onClick={() => setActiveTab("photos")}
            >
              <ImageIcon size={15} />
              <span>Website Photos ({SITE_PHOTO_FIELDS.length})</span>
            </button>
          </nav>

          {(!dbStatus.configured || dbStatus.error) &&
          (activeTab === "orders" || activeTab === "cancellations") ? (
            <div
              className="hz-cancel-banner is-pending"
              style={{ maxWidth: 860, margin: "0 auto 18px" }}
            >
              <AlertCircle size={17} />
              <div>
                <strong>
                  {!dbStatus.configured
                    ? "Cloud Database Sync Not Active Yet (SUPABASE_SERVICE_ROLE_KEY missing)"
                    : "Supabase Database Query Error"}
                </strong>
                <p>
                  {!dbStatus.configured
                    ? "Orders placed on another device or before a Vercel redeploy are not shared across servers until SUPABASE_SERVICE_ROLE_KEY is added in Vercel Environment Variables and redeployed."
                    : dbStatus.error}
                </p>
              </div>
            </div>
          ) : null}

          {/* SECTION: PRODUCTS */}
          {activeTab === "products" ? (
            <>
              {/* 1. ADD / EDIT PRODUCT (Price, Stock/Out-of-Stock, Quantity Limit, Image) */}
              <section className="form-panel hz-admin-form hz-anim-rise">
            <div className="hz-admin-section-head">
              <h2>
                <Plus
                  size={18}
                  style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }}
                />
                Add or Edit Product
              </h2>
              {form.slug ? (
                <button
                  type="button"
                  className="hz-pill-btn"
                  onClick={() => setForm(EMPTY_FORM)}
                >
                  + Create New Instead
                </button>
              ) : null}
            </div>

            <form onSubmit={saveProduct} className="hz-admin-grid">
              <label>
                Product Name *
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))}
                  placeholder="e.g. Straight Pads with Wings"
                />
              </label>

              <label>
                Product Slug (URL ID) *
                <input
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                    }))
                  }
                  placeholder="e.g. straight-pads-with-wings"
                />
              </label>

              <label>
                Category *
                <input
                  required
                  value={form.category}
                  onChange={(e) => setForm((v) => ({ ...v, category: e.target.value }))}
                  placeholder="Sanitary Pads, Eco Products, Anion Chip Pads, Baby Diapers"
                />
              </label>

              <label>
                Pack Details
                <input
                  value={form.pack}
                  onChange={(e) => setForm((v) => ({ ...v, pack: e.target.value }))}
                  placeholder="e.g. 10 pieces"
                />
              </label>

              <label>
                Price (₹ INR) *
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.price}
                  onChange={(e) => setForm((v) => ({ ...v, price: e.target.value }))}
                />
              </label>

              <label>
                Stock Quantity (set 0 = Out of Stock) *
                <input
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) => setForm((v) => ({ ...v, stock: e.target.value }))}
                />
              </label>

              <label>
                Max Quantity Limit Per Order *
                <input
                  type="number"
                  min="1"
                  required
                  value={form.max_quantity}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, max_quantity: e.target.value }))
                  }
                />
              </label>

              <label>
                Available Sizes (comma separated)
                <input
                  value={form.sizesText}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, sizesText: e.target.value }))
                  }
                  placeholder="L – 240 mm, XL – 290 mm, XXL – 320 mm"
                />
              </label>

              <label className="hz-admin-span2">
                Description
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, description: e.target.value }))
                  }
                />
              </label>

              <label className="hz-admin-span2">
                Features (one per line)
                <textarea
                  rows={3}
                  value={form.featuresText}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, featuresText: e.target.value }))
                  }
                />
              </label>

              <label>
                Upload New Product Image
                <div className="hz-upload-box">
                  <Upload size={15} />
                  <span>{uploading ? "Uploading…" : "Choose JPG / PNG / WEBP"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    onChange={(e) => handleImageUpload(e.target.files?.[0])}
                  />
                </div>
              </label>

              <label>
                Or Paste Image URL
                <input
                  value={form.image}
                  onChange={(e) => setForm((v) => ({ ...v, image: e.target.value }))}
                  placeholder="/images/straight-pads-photo.jpg"
                />
              </label>

              {form.image ? (
                <div className="hz-admin-img-preview hz-admin-span2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.image} alt="Product preview" />
                </div>
              ) : null}

              <div className="hz-admin-toggles hz-admin-span2">
                <label className="hz-admin-check">
                  <input
                    type="checkbox"
                    checked={Number(form.stock) === 0}
                    onChange={(e) =>
                      setForm((v) => ({
                        ...v,
                        stock: e.target.checked ? "0" : "25",
                      }))
                    }
                  />
                  <span>Mark as Out of Stock</span>
                </label>

                <label className="hz-admin-check">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm((v) => ({ ...v, is_published: e.target.checked }))
                    }
                  />
                  <span>Published on Storefront</span>
                </label>
              </div>

              <div className="hz-admin-span2">
                <button className="button primary" type="submit" disabled={saving || uploading}>
                  {saving ? "Saving…" : "Save Product Changes"}
                </button>
              </div>
            </form>
          </section>

          {/* 2. LIVE PRODUCTS LIST WITH QUICK OUT-OF-STOCK & PRICE EDIT */}
          <section className="section">
            <div className="section-heading">
              <span className="eyebrow">LIVE CATALOGUE</span>
              <h2>
                <ShoppingBag
                  size={22}
                  style={{ display: "inline", verticalAlign: "-4px", marginRight: 8 }}
                />
                Store Products ({products.length})
              </h2>
            </div>

            <div className="info-grid">
              {products.map((p) => (
                <article className="info-card hz-admin-prod-card" key={p.slug}>
                  <div className="hz-admin-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div className="hz-admin-prod-meta">
                    <span
                      className={`hz-stock-pill ${
                        p.stock > 0 ? "in-stock" : "out-stock"
                      }`}
                    >
                      {p.stock > 0 ? `In Stock (${p.stock})` : "Out of Stock"}
                    </span>
                    <span className="hz-limit-pill">Max {p.max_quantity}/order</span>
                  </div>
                  <h3>{p.name}</h3>
                  <p className="hz-admin-price-line">
                    <strong>₹{p.price}</strong> · {p.category}
                  </p>
                  <div className="actions">
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => startEditProduct(p)}
                    >
                      <Edit3 size={14} style={{ marginRight: 5 }} /> Edit / Price / Photo
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => toggleStock(p)}
                    >
                      {p.stock > 0 ? "Set Out of Stock" : "Restock"}
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={async () => {
                        if (confirm(`Delete "${p.name}"?`)) {
                          await fetch(
                            "/api/admin/products?slug=" + encodeURIComponent(p.slug),
                            { method: "DELETE" }
                          );
                          load();
                        }
                      }}
                    >
                      <Trash2 size={14} style={{ marginRight: 5 }} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
            </>
          ) : null}

          {/* SECTION: TRACKING ID */}
          {activeTab === "tracking" ? (
          <section className="form-panel hz-admin-form hz-anim-rise" style={{ marginBottom: 42 }}>
            <h2>
              <Truck
                size={19}
                style={{ display: "inline", verticalAlign: "-3px", marginRight: 7 }}
              />
              Add or Update Product Tracking ID
            </h2>
            <p className="muted" style={{ marginBottom: 14 }}>
              Enter an existing Order Reference (e.g. HZ12345678) or create a new order record with a Tracking ID. Customers see it immediately on Order Details.
            </p>
            <form onSubmit={saveTrackingId} className="hz-admin-grid">
              <label>
                Order Reference *
                <input
                  required
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  placeholder="e.g. HZ12345678"
                />
              </label>
              <label>
                Tracking ID *
                <input
                  required
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder="e.g. INDPOST99887766"
                />
              </label>
              <label>
                Order Status
                <select
                  value={trackStatus}
                  onChange={(e) => setTrackStatus(e.target.value)}
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="packed">Packed</option>
                  <option value="shipped">Shipped</option>
                  <option value="out_for_delivery">Out for delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
              <label>
                Customer Name (if new order)
                <input
                  value={trackCustomer}
                  onChange={(e) => setTrackCustomer(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <label>
                Total Amount ₹ (if new order)
                <input
                  type="number"
                  min="0"
                  value={trackTotal}
                  onChange={(e) => setTrackTotal(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <div className="hz-admin-span2">
                <button className="button primary" type="submit">
                  Save Tracking ID
                </button>
              </div>
            </form>
          </section>
          ) : null}

          {/* SECTION: WEBSITE PHOTOS */}
          {activeTab === "photos" ? (
          <section className="hz-admin-card hz-anim-rise" style={{ marginTop: 12 }}>
            <div className="hz-admin-card-head">
              <div>
                <span className="eyebrow">FULL SITE VISUAL CONTROL</span>
                <h2>
                  <ImageIcon
                    size={20}
                    style={{ display: "inline", verticalAlign: "-4px", marginRight: 8 }}
                  />
                  Website Photos Manager (Change Any Page Photo)
                </h2>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  Upload a photo or paste any image URL to update Homepage, Login, About Us, Why HEZLEE, Reviews, and Category banners immediately.
                </p>
              </div>
              <button
                type="button"
                className="button primary"
                disabled={savingAllPhotos}
                onClick={saveAllSitePhotos}
              >
                {savingAllPhotos ? "Saving All…" : "Save All Website Photos"}
              </button>
            </div>

            {Array.from(new Set(SITE_PHOTO_FIELDS.map((f) => f.section))).map((sectionName) => (
              <div className="hz-admin-photo-group" key={sectionName}>
                <h3 className="hz-admin-photo-group-title">{sectionName}</h3>
                <div className="hz-admin-photo-grid">
                  {SITE_PHOTO_FIELDS.filter((f) => f.section === sectionName).map((field) => {
                    const currentUrl = sitePhotos[field.key] || field.defaultUrl;
                    const isBusy =
                      savingPhotoKey === field.key || uploadingPhotoKey === field.key;
                    return (
                      <article className="hz-admin-photo-card" key={field.key}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <strong style={{ fontSize: 13.5, color: "var(--hz-espresso)" }}>
                            {field.label}
                          </strong>
                        </div>
                        <div className="hz-admin-photo-preview">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={currentUrl} alt={field.label} />
                        </div>
                        <input
                          value={sitePhotos[field.key] || ""}
                          onChange={(e) =>
                            setSitePhotos((prev) => ({
                              ...prev,
                              [field.key]: e.target.value,
                            }))
                          }
                          placeholder={field.defaultUrl}
                          style={{ fontSize: 12.5 }}
                        />
                        <div className="hz-upload-box">
                          <Upload size={14} />
                          <span>
                            {uploadingPhotoKey === field.key
                              ? "Uploading…"
                              : "Upload & Apply Photo"}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/avif"
                            onChange={(e) =>
                              handleSitePhotoUpload(field.key, e.target.files?.[0])
                            }
                          />
                        </div>
                        <div className="actions" style={{ marginTop: 0, gap: 8 }}>
                          <button
                            type="button"
                            className="button primary"
                            style={{ padding: "8px 14px", fontSize: 12.5 }}
                            disabled={isBusy}
                            onClick={() => saveSitePhoto(field.key)}
                          >
                            {savingPhotoKey === field.key ? "Saving…" : "Save Photo"}
                          </button>
                          <button
                            type="button"
                            className="button secondary"
                            style={{ padding: "8px 12px", fontSize: 12.5 }}
                            disabled={isBusy}
                            onClick={() => {
                              setSitePhotos((prev) => ({
                                ...prev,
                                [field.key]: field.defaultUrl,
                              }));
                              saveSitePhoto(field.key, field.defaultUrl);
                            }}
                          >
                            <RotateCcw size={13} style={{ marginRight: 5 }} /> Reset
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
          ) : null}

          {/* SECTION: ORDER CANCELLATION APPROVALS */}
          {activeTab === "cancellations" ? (
            <section className="section hz-anim-rise" style={{ paddingTop: 10 }}>
              <article className="form-panel hz-admin-form" style={{ marginBottom: 24 }}>
                <h2>
                  <XCircle
                    size={19}
                    style={{ display: "inline", verticalAlign: "-3px", marginRight: 7 }}
                  />
                  Approve or Reject Order Cancellation
                </h2>
                <p className="muted" style={{ marginBottom: 14 }}>
                  When a customer requests cancellation, the order stays placed until you approve it. If you reject cancellation, the order stays placed and active.
                </p>
                <div className="hz-admin-grid">
                  <label>
                    Order Reference *
                    <input
                      value={cancelDecisionRef}
                      onChange={(e) => setCancelDecisionRef(e.target.value)}
                      placeholder="e.g. HZ00084589"
                    />
                  </label>
                  <label>
                    Admin Note to Customer (Optional)
                    <input
                      value={cancelDecisionNote}
                      onChange={(e) => setCancelDecisionNote(e.target.value)}
                      placeholder="e.g. Approved refund / Already packed for dispatch"
                    />
                  </label>
                  <div className="actions hz-admin-span2" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="button primary"
                      style={{ background: "#a33326", borderColor: "#a33326" }}
                      disabled={decidingCancel}
                      onClick={() => decideCancelByRef("approve")}
                    >
                      Approve Cancel
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      disabled={decidingCancel}
                      onClick={() => decideCancelByRef("reject")}
                    >
                      Reject Cancel (Keep Order Placed)
                    </button>
                  </div>
                </div>
              </article>

              <div className="section-heading">
                <span className="eyebrow">PENDING APPROVALS</span>
                <h2>Cancellation Requests ({pendingCancels.length})</h2>
              </div>

              {pendingCancels.length ? (
                <div className="info-grid">
                  {pendingCancels.map((o) => (
                    <article className="info-card" key={o.id || o.reference}>
                      <h3>{o.reference}</h3>
                      <p>
                        {o.customer_name || "Customer"} {o.phone ? `· ${o.phone}` : ""}
                      </p>
                      <p>
                        ₹{o.total || 0} · {o.payment_status} · <strong>{o.status.replaceAll("_", " ")}</strong>
                      </p>
                      <div className="hz-cancel-banner is-pending" style={{ margin: "8px 0" }}>
                        <AlertCircle size={15} />
                        <div>
                          <strong>Customer Reason</strong>
                          <p>{o.cancel_reason || "Customer requested order cancellation"}</p>
                        </div>
                      </div>
                      <div className="actions">
                        <button
                          type="button"
                          className="button primary"
                          style={{ background: "#a33326", borderColor: "#a33326" }}
                          onClick={() => decideCancelRequest(o, "approve")}
                        >
                          Approve Cancel
                        </button>
                        <button
                          type="button"
                          className="button secondary"
                          onClick={() => decideCancelRequest(o, "reject")}
                        >
                          Reject Cancel (Keep Placed)
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="muted" style={{ textAlign: "center" }}>
                  No pending cancellation requests right now. Use the Reference box above to approve or reject any order directly.
                </p>
              )}
            </section>
          ) : null}

          {/* SECTION: CUSTOMER ORDERS */}
          {activeTab === "orders" ? (
          <section className="section hz-anim-rise" style={{ paddingTop: 10 }}>
            <div className="section-heading">
              <span className="eyebrow">FULFILLMENT</span>
              <h2>
                <Package
                  size={22}
                  style={{ display: "inline", verticalAlign: "-4px", marginRight: 8 }}
                />
                Customer Orders ({orders.length})
              </h2>
            </div>
            {orders.length ? (
              <div className="info-grid">
                {orders.map((o) => (
                  <article className="info-card" key={o.id || o.reference}>
                    <h3>{o.reference}</h3>
                    <p>
                      {o.customer_name || "Customer"} {o.phone ? `· ${o.phone}` : ""}
                    </p>
                    <p>
                      ₹{o.total || 0} · {o.payment_status} · <strong>{o.status.replaceAll("_", " ")}</strong>
                    </p>
                    {o.razorpay_payment_id || o.upi_reference ? (
                      <p style={{ fontSize: 12 }}>
                        {o.razorpay_payment_id
                          ? `Razorpay ID: ${o.razorpay_payment_id}`
                          : `UPI UTR: ${o.upi_reference}`}
                      </p>
                    ) : null}
                    {o.cancel_request_status === "pending" ||
                    o.status === "cancellation_requested" ? (
                      <div className="hz-cancel-banner is-pending" style={{ margin: "8px 0" }}>
                        <AlertCircle size={15} />
                        <div>
                          <strong>Customer Requested Cancellation</strong>
                          <p>
                            {o.cancel_reason || "No reason provided"} — Waiting for your approval.
                          </p>
                        </div>
                      </div>
                    ) : o.cancel_request_status === "rejected" ? (
                      <p className="muted" style={{ fontSize: 12 }}>
                        Cancel rejected by admin · Order stays placed
                      </p>
                    ) : null}
                    <p>
                      Tracking ID: <strong>{o.tracking_id || "Not assigned"}</strong>
                    </p>
                    <div className="actions">
                      {o.cancel_request_status === "pending" ||
                      o.status === "cancellation_requested" ? (
                        <>
                          <button
                            type="button"
                            className="button primary"
                            style={{ background: "#a33326", borderColor: "#a33326" }}
                            onClick={() => decideCancelRequest(o, "approve")}
                          >
                            Approve Cancel
                          </button>
                          <button
                            type="button"
                            className="button secondary"
                            onClick={() => decideCancelRequest(o, "reject")}
                          >
                            Reject Cancel (Keep Placed)
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        className="button secondary"
                        onClick={() => updateOrderPrompt(o)}
                      >
                        Update Status / Tracking ID
                      </button>
                      {o.payment_status !== "paid" && o.status !== "cancelled" ? (
                        <button
                          type="button"
                          className="button primary"
                          onClick={() => markOrderPaid(o)}
                        >
                          Mark Paid
                        </button>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="muted" style={{ textAlign: "center" }}>
                No orders placed yet. Orders from Checkout or the Tracking ID form above appear here.
              </p>
            )}
          </section>
          ) : null}
        </>
      )}
    </main>
  );
}
