"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  ShoppingBag,
  AlertCircle,
  Quote,
} from "lucide-react";
import type {
  PublicCustomerReview,
  PurchasedProductOption,
} from "@/lib/reviews";

interface CustomerReviewsSectionProps {
  initialReviews: PublicCustomerReview[];
  initialEligibleProducts: PurchasedProductOption[];
  initialUser: { name: string; email: string } | null;
}

export default function CustomerReviewsSection({
  initialReviews,
  initialEligibleProducts,
  initialUser,
}: CustomerReviewsSectionProps) {
  const [reviews, setReviews] = useState<PublicCustomerReview[]>(initialReviews);
  const [eligibleProducts, setEligibleProducts] = useState<
    PurchasedProductOption[]
  >(initialEligibleProducts);
  const [user, setUser] = useState(initialUser);

  const [selectedSlug, setSelectedSlug] = useState(
    initialEligibleProducts[0]?.slug || ""
  );
  const [rating, setRating] = useState(5);
  const [customerName, setCustomerName] = useState(initialUser?.name || "");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function refreshReviews() {
    const res = await fetch("/api/reviews", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as {
      reviews?: PublicCustomerReview[];
      eligibleProducts?: PurchasedProductOption[];
      user?: { name: string; email: string } | null;
    };
    if (data.reviews) setReviews(data.reviews);
    if (data.eligibleProducts) {
      setEligibleProducts(data.eligibleProducts);
      if (
        !selectedSlug &&
        data.eligibleProducts.length > 0
      ) {
        setSelectedSlug(data.eligibleProducts[0].slug);
      }
    }
    if (data.user !== undefined) setUser(data.user);
  }

  async function handlePhotoUpload(file?: File) {
    if (!file || !selectedSlug) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("product_slug", selectedSlug);
      const res = await fetch("/api/reviews/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Could not upload photo.");
        return;
      }
      setPhotoUrl(data.url);
      setNotice("Review photo uploaded! Click Publish Review to submit.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlug) {
      setError("Please choose the product you purchased.");
      return;
    }
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_slug: selectedSlug,
          rating,
          customer_name: customerName,
          title,
          comment,
          photo_url: photoUrl,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not publish review.");
        return;
      }
      setTitle("");
      setComment("");
      setPhotoUrl("");
      setRating(5);
      setNotice("Thank you! Your verified customer review has been published.");
      await refreshReviews();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setError("");
    setNotice("");
    const res = await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotice("Your review has been removed.");
      await refreshReviews();
    } else {
      const data = (await res.json()) as { error?: string };
      setError(data.error || "Could not remove review.");
    }
  }

  return (
    <section className="hz-anim-rise" style={{ paddingBottom: 16 }}>
      {reviews.length > 0 ? (
        <div className="hz-reviews-grid" style={{ marginBottom: 32 }}>
          {reviews.map((rev) => (
            <article className="info-card hz-review-card" key={rev.id}>
              {rev.photo_url ? (
                <div className="hz-review-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={rev.photo_url}
                    alt={`${rev.product_name} review by ${rev.customer_name}`}
                  />
                </div>
              ) : null}

              <div className="hz-review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < rev.rating ? "#b28a4e" : "transparent"}
                    color="#b28a4e"
                  />
                ))}
                <Link
                  href={`/products/${rev.product_slug}`}
                  className="hz-review-tag"
                >
                  {rev.product_name}
                </Link>
              </div>

              <div className="hz-verified-badge">
                <ShieldCheck size={13} />
                <span>Verified Buyer · #{rev.order_reference}</span>
              </div>

              <h3>
                <Quote size={15} style={{ display: "inline", marginRight: 6 }} />
                {rev.title}
              </h3>
              <p>{rev.comment}</p>

              <div className="hz-review-footer">
                <small className="muted">
                  By <strong>{rev.customer_name}</strong> ·{" "}
                  {new Date(rev.created_at).toLocaleDateString()}
                </small>
                {rev.is_owner ? (
                  <button
                    type="button"
                    className="hz-review-delete-btn"
                    onClick={() => handleDelete(rev.id)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <article className="info-card hz-review-empty" style={{ marginBottom: 28 }}>
          <p className="muted" style={{ margin: 0, textAlign: "center" }}>
            No customer-uploaded reviews yet. Ordered a HEZLEE product? Share your photo and review below!
          </p>
        </article>
      )}

      {/* Upload / Submit Review Panel (Restricted to Ordered Products Only) */}
      <article className="hz-admin-card hz-review-upload-panel">
        <div className="hz-admin-card-head">
          <div>
            <span className="eyebrow">PURCHASE-VERIFIED REVIEWS</span>
            <h2>Upload a Review for Your Purchased Product</h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Only products from your placed HEZLEE orders are eligible for uploading a review and photo.
            </p>
          </div>
          <span className="hz-verified-badge">
            <ShieldCheck size={14} /> Purchased Orders Only
          </span>
        </div>

        {notice ? (
          <div className="hz-notice" style={{ marginBottom: 14 }}>
            <CheckCircle2 size={16} style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }} />
            {notice}
          </div>
        ) : null}

        {error ? (
          <div className="hz-error" style={{ marginBottom: 14 }}>
            <AlertCircle size={16} style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }} />
            {error}
          </div>
        ) : null}

        {!user ? (
          <div className="hz-review-gate">
            <p style={{ margin: 0 }}>
              Please sign in with the Google account or email you used to place your order so we can verify your purchased products.
            </p>
            <div className="actions" style={{ marginTop: 14 }}>
              <Link className="button primary" href="/login?next=/reviews">
                Sign In to Review Purchased Product
              </Link>
              <Link className="button secondary" href="/order-details">
                View Order Details
              </Link>
            </div>
          </div>
        ) : eligibleProducts.length === 0 ? (
          <div className="hz-review-gate">
            <p style={{ margin: 0 }}>
              Signed in as <strong>{user.email}</strong>. We did not find any purchased products on this account yet — customers can only upload a review for products they have ordered from HEZLEE.
            </p>
            <div className="actions" style={{ marginTop: 14 }}>
              <Link className="button primary" href="/shop">
                <ShoppingBag size={15} style={{ marginRight: 7 }} /> Explore Products
              </Link>
              <Link className="button secondary" href="/order-details">
                Check Order Details
              </Link>
            </div>
          </div>
        ) : (
          <form className="hz-admin-form" onSubmit={handleSubmit}>
            <label>
              Purchased Product *
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                required
              >
                {eligibleProducts.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} (Order #{p.order_reference})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Your Display Name
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name"
              />
            </label>

            <div className="hz-admin-span2">
              <span className="field-label" style={{ marginTop: 0 }}>
                Your Rating *
              </span>
              <div className="hz-rating-picker">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`hz-star-btn ${value <= rating ? "is-active" : ""}`}
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5 stars`}
                  >
                    <Star
                      size={18}
                      fill={value <= rating ? "#b28a4e" : "transparent"}
                      color="#b28a4e"
                    />
                  </button>
                ))}
                <span className="muted" style={{ marginLeft: 8 }}>
                  {rating} / 5 stars
                </span>
              </div>
            </div>

            <label className="hz-admin-span2">
              Review Headline
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Super soft cotton & zero irritation!"
                maxLength={120}
              />
            </label>

            <label className="hz-admin-span2">
              Your Review *
              <textarea
                rows={3}
                required
                minLength={5}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how this purchased HEZLEE product worked for you..."
              />
            </label>

            <label className="hz-admin-span2">
              Upload Photo of Your Purchased Product (Optional)
              <div className="hz-upload-box">
                <Upload size={15} />
                <span>
                  {uploading
                    ? "Uploading Photo…"
                    : "Choose JPG / PNG / WEBP Photo (max 5 MB)"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                />
              </div>
            </label>

            {photoUrl ? (
              <div className="hz-admin-img-preview hz-admin-span2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoUrl} alt="Uploaded review preview" />
                <button
                  type="button"
                  className="button secondary"
                  style={{ marginTop: 8, padding: "6px 12px", fontSize: 12 }}
                  onClick={() => setPhotoUrl("")}
                >
                  Remove Photo
                </button>
              </div>
            ) : null}

            <div className="hz-admin-span2">
              <button
                type="submit"
                className="button primary"
                disabled={submitting || uploading}
              >
                {submitting ? "Publishing Review…" : "Publish Purchased Product Review"}
              </button>
            </div>
          </form>
        )}
      </article>
    </section>
  );
}
