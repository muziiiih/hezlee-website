import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers, Leaf } from "lucide-react";
import type { Product } from "@/lib/products";

export default function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const isOutOfStock = product.stock <= 0;
  const isEco =
    product.category.toLowerCase().includes("eco") ||
    product.name.toLowerCase().includes("bio-degradable") ||
    product.name.toLowerCase().includes("eco");

  return (
    <article
      className={`product-card hz-product-card ${
        isEco ? "hz-theme-eco" : "hz-theme-sanitary"
      } ${isOutOfStock ? "is-out-of-stock" : ""}`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <Link href={`/products/${product.slug}`} className="hz-card-media-link">
        <div className="product-image">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 700px) 50vw, 25vw"
          />
          <span
            className={`hz-card-badge ${
              isEco ? "hz-badge-eco" : "hz-badge-sanitary"
            }`}
          >
            {isEco ? <Leaf size={10} style={{ marginRight: 4 }} /> : null}
            {product.category}
          </span>
          {isOutOfStock ? (
            <span className="hz-card-oos-pill">Out of Stock</span>
          ) : (
            <span className="hz-card-size-pill">
              <Layers size={12} /> {product.sizes.length} sizes
            </span>
          )}
        </div>
      </Link>

      <div className="product-info">
        <h3>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="hz-card-desc">{product.description}</p>
        <div className="hz-card-meta">
          <span>
            {product.pack || `${product.sizes.length} sizes`} · Max {product.max_quantity}/order
          </span>
          <span className="price hz-price-tag">₹{product.price}</span>
        </div>
        <div className="product-bottom">
          <Link className="hz-card-cta" href={`/products/${product.slug}`}>
            <span>{isOutOfStock ? "View Details" : "Explore & Buy"}</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
