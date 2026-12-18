import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories } from "@/lib/products";
import { getAllProducts, getSitePhotos } from "@/lib/catalog-store";
import type { SitePhotoKey } from "@/lib/site-photos";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const categoryPhotoKeys: Record<string, SitePhotoKey> = {
  "sanitary-pads": "catSanitaryPads",
  "eco-products": "catEcoProducts",
  "anion-chip-pads": "catAnionChipPads",
  "baby-diapers": "catBabyDiapers",
};

export default async function CategoryPage({
  params,
}: {
  params: { slug: string };
}) {
  const category = categories.find((c) => c.slug === params.slug);
  if (!category) notFound();

  const [allProducts, photos] = await Promise.all([
    getAllProducts(false),
    Promise.resolve(getSitePhotos()),
  ]);
  const catPhotoKey = categoryPhotoKeys[category.slug];
  const categoryImage = (catPhotoKey && photos[catPhotoKey]) || category.image;
  const list = allProducts.filter((p) => p.category === category.name);

  return (
    <main className="page wrap">
      <div className="category-hero hz-anim-rise">
        <div>
          <span className="eyebrow">HEZLEE COLLECTION</span>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
          <div className="hz-cat-switcher">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className={`hz-pill-btn ${
                  c.slug === category.slug ? "is-selected" : ""
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
        <div className="category-hero-image">
          <Image src={categoryImage} alt={category.name} fill unoptimized />
        </div>
      </div>
      <div className="product-grid">
        {list.map((p, idx) => (
          <ProductCard key={p.slug} product={p} index={idx} />
        ))}
      </div>
    </main>
  );
}
