"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import type { Product } from "@/lib/products";
import { categories } from "@/lib/products";
import { useCart } from "@/components/CartProvider";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailView({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const router = useRouter();
  const { add } = useCart();

  const galleryImages = useMemo(() => {
    const list = [product.image, ...(product.gallery || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [product.image, product.gallery]);

  const [activeImage, setActiveImage] = useState(galleryImages[0] || product.image);
  const [size, setSize] = useState(product.sizes[0] || "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const maxOrderQty = Math.max(1, Math.min(product.max_quantity, product.stock || 1));
  const categoryObj = categories.find((c) => c.name === product.category);
  const isEco =
    product.category.toLowerCase().includes("eco") ||
    product.name.toLowerCase().includes("bio-degradable") ||
    product.name.toLowerCase().includes("eco");

  function handleAddToCart(goCheckout = false) {
    if (!size || isOutOfStock) return;
    add(product, size, qty);
    setAdded(true);
    if (goCheckout) {
      router.push("/checkout");
    }
  }

  return (
    <main
      className={`page wrap hz-product-detail-page ${
        isEco ? "hz-theme-eco" : "hz-theme-sanitary"
      }`}
    >
      {/* Breadcrumb */}
      <nav className="hz-breadcrumbs hz-anim-rise" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop">Products</Link>
        {categoryObj ? (
          <>
            <span>/</span>
            <Link href={`/category/${categoryObj.slug}`}>{product.category}</Link>
          </>
        ) : null}
        <span>/</span>
        <span className="hz-crumb-current">{product.name}</span>
      </nav>

      {/* Main Two-Column Showcase + Interactive Image Gallery */}
      <section className="detail-grid hz-detail-showcase">
        <div className="hz-gallery-column hz-anim-rise">
          <div className="detail-image">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 800px) 100vw, 48vw"
            />
            <span
              className={`hz-detail-seal ${
                isEco ? "hz-badge-eco" : "hz-badge-sanitary"
              }`}
            >
              {isEco ? <Leaf size={14} /> : <Sparkles size={14} />}
              {isEco ? "Eco-Conscious Care" : "Natural Cotton Feel"}
            </span>
          </div>

          {galleryImages.length > 1 ? (
            <div className="hz-gallery-thumbs" role="list" aria-label="Product gallery">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`hz-thumb-btn ${activeImage === imgUrl ? "is-active" : ""}`}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    sizes="90px"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="detail-copy hz-anim-rise-delay">
          <div className="hz-detail-pills">
            <span
              className={`eyebrow ${
                isEco ? "hz-eco-eyebrow" : "hz-sanitary-eyebrow"
              }`}
            >
              {product.category}
            </span>
            {product.pack ? (
              <span className="hz-pack-chip">{product.pack}</span>
            ) : null}
          </div>

          <h1>{product.name}</h1>
          <p className="hz-detail-lead">{product.description}</p>

          <div className="hz-detail-price-box">
            <div>
              <small>Price</small>
              <strong className="price">₹{product.price}</strong>
            </div>
            <div className="hz-detail-stock-meta">
              <span
                className={`hz-stock-chip ${
                  isOutOfStock ? "is-out-of-stock" : ""
                }`}
              >
                {isOutOfStock ? "Out of Stock" : `In Stock (${product.stock})`}
              </span>
              <small>Max {product.max_quantity} per order</small>
            </div>
          </div>

          {/* Interactive Size Selector Pills */}
          <div className="hz-size-selector">
            <span className="field-label">Select Size / Variant</span>
            <div
              className="hz-size-pills"
              role="radiogroup"
              aria-label="Choose product size"
            >
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={size === s}
                  className={`hz-size-pill ${size === s ? "is-active" : ""}`}
                  onClick={() => {
                    setSize(s);
                    setAdded(false);
                  }}
                >
                  {size === s ? <Check size={14} /> : null}
                  <span>{s}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="hz-detail-buy-row">
            <div className="hz-qty-stepper" aria-label="Quantity">
              <button
                type="button"
                disabled={isOutOfStock || qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span>{isOutOfStock ? 0 : qty}</span>
              <button
                type="button"
                disabled={isOutOfStock || qty >= maxOrderQty}
                onClick={() => setQty((q) => Math.min(maxOrderQty, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              className={`button primary hz-add-btn ${
                isEco ? "hz-eco-btn" : "hz-sanitary-btn"
              }`}
              disabled={!size || isOutOfStock}
              onClick={() => handleAddToCart(false)}
            >
              <ShoppingBag size={16} style={{ marginRight: 8 }} />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </button>

            <button
              type="button"
              className="button secondary"
              disabled={!size || isOutOfStock}
              onClick={() => handleAddToCart(true)}
            >
              Order Now <ArrowRight size={15} style={{ marginLeft: 6 }} />
            </button>
          </div>

          {added ? (
            <div className="hz-added-banner" role="status">
              <CheckCircle2 size={17} />
              <span>
                Added {qty} × {product.name} ({size}) to your cart.
              </span>
              <Link href="/cart">View Cart →</Link>
            </div>
          ) : null}

          {/* Feature Highlights */}
          <div className="hz-detail-features-card">
            <h3>Product Highlights &amp; Materials</h3>
            <ul className="hz-feature-grid">
              {product.features.map((f) => (
                <li key={f}>
                  <Check size={15} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Care Badges */}
          <div className="hz-detail-trust-row">
            <div>
              <Leaf size={18} />
              <span>Gentle Cotton Touch</span>
            </div>
            <div>
              <ShieldCheck size={18} />
              <span>Quality Verified</span>
            </div>
            <div>
              <Truck size={18} />
              <span>Careful Dispatch</span>
            </div>
          </div>

          <p className="muted">
            Product details are based on information supplied by HEZLEE. Please check
            packaging for final specifications.
          </p>
        </div>
      </section>

      {/* Related Products */}
      <section className="section hz-related-section">
        <div className="hz-related-head">
          <div>
            <span className="eyebrow">COMPLETE YOUR CARE</span>
            <h2>You May Also Like</h2>
          </div>
          <Link href="/shop" className="text-link">
            <ArrowLeft
              size={14}
              style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }}
            />
            Back to all products
          </Link>
        </div>
        <div className="product-grid hz-related-grid">
          {related.map((item, idx) => (
            <ProductCard key={item.slug} product={item} index={idx} />
          ))}
        </div>
      </section>
    </main>
  );
}
