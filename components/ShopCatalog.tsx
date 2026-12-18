"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export default function ShopCatalog({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filterNames = useMemo(() => {
    const unique = Array.from(new Set(initialProducts.map((p) => p.category)));
    return ["All", ...unique];
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialProducts.filter((p) => {
      const catMatch =
        selectedCategory === "All" || p.category === selectedCategory;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.features.some((f) => f.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [initialProducts, selectedCategory, query]);

  return (
    <main className="page wrap hz-shop-page">
      <section className="hz-shop-hero hz-anim-rise">
        <div className="hz-shop-hero-copy">
          <span className="eyebrow">
            <Sparkles
              size={13}
              style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
            />
            THE HEZLEE COLLECTION
          </span>
          <h1>Thoughtful Personal Care</h1>
          <p>
            Explore natural cotton-feel sanitary pads, eco-friendly handmade napkins,
            ultra-thin anion chip care, and gentle baby pull-up pants.
          </p>
        </div>

        <div className="hz-shop-controls">
          <div className="hz-shop-search">
            <Search size={17} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, features, or sizes…"
              aria-label="Search HEZLEE products"
            />
          </div>

          <div className="hz-filter-bar" role="tablist" aria-label="Filter by category">
            <span className="hz-filter-label">
              <SlidersHorizontal size={14} /> Filter:
            </span>
            {filterNames.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`hz-pill-btn ${selectedCategory === cat ? "is-selected" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="hz-shop-count-row">
        <span>
          Showing <strong>{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "product" : "products"}
          {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
        </span>
      </div>

      {filtered.length ? (
        <div className="product-grid hz-shop-grid">
          {filtered.map((p, idx) => (
            <ProductCard key={p.slug} product={p} index={idx} />
          ))}
        </div>
      ) : (
        <section className="info-card hz-order-empty">
          <h2>No matching products</h2>
          <p>Try clearing your search or selecting &ldquo;All&rdquo; categories.</p>
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
          >
            Reset Filters
          </button>
        </section>
      )}
    </main>
  );
}
