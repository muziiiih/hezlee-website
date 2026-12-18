import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Truck, Heart } from "lucide-react";
import { categories } from "@/lib/products";
import { getAllProducts, getSitePhotos } from "@/lib/catalog-store";
import type { SitePhotoKey } from "@/lib/site-photos";
import ProductCard from "@/components/ProductCard";
import HezleeLogo from "@/components/HezleeLogo";

export const dynamic = "force-dynamic";

const promises = [
  {
    icon: Leaf,
    title: "Natural Cotton Feel",
    text: "Breathable everyday softness crafted for gentle skin comfort",
  },
  {
    icon: Sparkles,
    title: "Thoughtful Layers",
    text: "Multi-layer absorption engineered for reliable freshness",
  },
  {
    icon: ShieldCheck,
    title: "Eco-Conscious Care",
    text: "Plant-based and biodegradable options for mindful living",
  },
  {
    icon: Truck,
    title: "Reliable Delivery",
    text: "Fast, discreet doorstep dispatch across our service network",
  },
];

const categoryPhotoKeys: Record<string, SitePhotoKey> = {
  "sanitary-pads": "catSanitaryPads",
  "eco-products": "catEcoProducts",
  "anion-chip-pads": "catAnionChipPads",
  "baby-diapers": "catBabyDiapers",
};

export default async function Home() {
  const [products, photos] = await Promise.all([
    getAllProducts(false),
    Promise.resolve(getSitePhotos()),
  ]);

  return (
    <main className="hz-home">
      {/* Hero: Clean Lifestyle Photo as Full Background, All Text on Right Side */}
      <section className="hz-home-hero hz-home-hero-bg-mode">
        <div className="hz-hero-bg-photo" aria-hidden="true">
          <Image
            src={photos.homeHeroBg}
            alt="HEZLEE natural cotton lifestyle"
            fill
            priority
            unoptimized
            sizes="100vw"
          />
        </div>

        <div className="hz-home-petals" aria-hidden="true">
          <span className="hz-leaf hz-hl1" />
          <span className="hz-leaf hz-hl2" />
          <span className="hz-leaf hz-hl3" />
          <span className="hz-petal hz-hp1" />
          <span className="hz-petal hz-hp2" />
        </div>

        <div className="wrap hz-home-hero-grid hz-hero-right-layout">
          <div className="hz-hero-left-spacer" aria-hidden="true" />

          <div className="hz-home-copy hz-hero-right-copy hz-anim-rise">
            <div className="hz-home-brand-row">
              <HezleeLogo className="hz-home-hero-logo" />
              <span className="eyebrow">NATURAL COTTON FEEL</span>
            </div>
            <h1>
              Feel the Comfort.
              <br />
              <em>Live with Confidence.</em>
            </h1>
            <p>
              Thoughtfully crafted personal care and hygiene essentials that pair
              feather-soft cotton comfort with dependable everyday protection.
            </p>
            <div className="actions">
              <Link className="button primary" href="/shop">
                Explore Collection <ArrowRight size={16} style={{ marginLeft: 8 }} />
              </Link>
              <Link className="button secondary" href="/about">
                Our Story
              </Link>
            </div>

            <div className="hz-hero-glass-strip">
              <div>
                <Leaf size={18} />
                <span>Premium Cotton</span>
              </div>
              <i aria-hidden="true" />
              <div>
                <ShieldCheck size={18} />
                <span>Skin Gentle</span>
              </div>
              <i aria-hidden="true" />
              <div>
                <Heart size={18} />
                <span>Trusted Care</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Staggered Frosted-Glass Promises */}
      <section className="promise-strip wrap">
        {promises.map((item, idx) => {
          const Icon = item.icon;
          const isEcoPromise = item.title.includes("Eco");
          return (
            <article
              key={item.title}
              className={`hz-glass-promise ${isEcoPromise ? "is-eco-accent" : ""}`}
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <span className="hz-promise-icon">
                <Icon size={20} strokeWidth={1.7} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
              </div>
            </article>
          );
        })}
      </section>

      {/* Curated Collections */}
      <section className="section wrap">
        <div className="section-heading hz-anim-rise">
          <span className="eyebrow">CURATED FOR EVERY NEED</span>
          <h2>Explore Our Collections</h2>
          <p>
            Select the HEZLEE line tailored for your daily comfort, sensitivity, and lifestyle.
          </p>
        </div>
        <div className="category-grid">
          {categories.map((c, idx) => {
            const isEco = c.slug === "eco-products" || c.slug === "baby-diapers";
            const catPhotoKey = categoryPhotoKeys[c.slug];
            const catImage = (catPhotoKey && photos[catPhotoKey]) || c.image;
            return (
              <Link
                className={`category-card hz-stagger-card ${
                  isEco ? "hz-theme-eco" : "hz-theme-sanitary"
                }`}
                href={`/category/${c.slug}`}
                key={c.slug}
                style={{ animationDelay: `${idx * 90}ms` }}
              >
                <div className="category-image">
                  <Image
                    src={catImage}
                    alt={c.name}
                    fill
                    unoptimized
                    sizes="(max-width: 700px) 50vw, 25vw"
                  />
                </div>
                <h3>{c.name}</h3>
                <p>{c.description}</p>
                <span className="text-link">
                  Explore collection{" "}
                  <ArrowRight
                    size={13}
                    style={{ display: "inline", verticalAlign: "-2px" }}
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Brand Editorial Story Band */}
      <section className="campaign-band">
        <div className="campaign-photo">
          <Image
            src={photos.homeBrandStory}
            alt="Feel Good Stay Protected — HEZLEE sanitary napkin pack"
            fill
            unoptimized
            sizes="(max-width: 760px) 100vw, 50vw"
          />
        </div>
        <div className="campaign-copy">
          <span className="eyebrow">MADE FOR EVERYDAY MOMENTS</span>
          <h2>Gentle care that moves with your day.</h2>
          <p>
            From ultra-thin breathable cotton surfaces to biodegradable eco-friendly
            napkins, every HEZLEE essential is crafted around dignity and comfort.
          </p>
          <Link className="button light" href="/about">
            Discover the HEZLEE Story <ArrowRight size={15} style={{ marginLeft: 8 }} />
          </Link>
        </div>
      </section>

      {/* Featured Everyday Essentials */}
      <section className="section wrap">
        <div className="section-heading">
          <span className="eyebrow">SHOP HEZLEE</span>
          <h2>Everyday Essentials, Thoughtfully Chosen</h2>
          <p>
            Explore available sizes, material highlights, and protective features across our range.
          </p>
        </div>
        <div className="product-grid">
          {products.map((p, idx) => (
            <ProductCard key={p.slug} product={p} index={idx} />
          ))}
        </div>
        <div className="center">
          <Link className="button secondary" href="/shop">
            Browse All Products <ArrowRight size={15} style={{ marginLeft: 8 }} />
          </Link>
        </div>
      </section>

      {/* Dual Visual Story Cards (Green Eco Accent + Purple/Warm Feature Graphic) */}
      <section className="photo-story-section">
        <div className="wrap photo-story-grid">
          <article className="photo-story hz-theme-eco">
            <div className="photo-story-media">
              <Image
                src={photos.homeEcoCare}
                alt="HEZLEE sustainable bamboo and organic cotton eco-friendly napkins"
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 50vw"
              />
            </div>
            <div className="photo-story-copy">
              <span className="eyebrow hz-eco-eyebrow">MINDFUL ECO CARE</span>
              <h2>Thoughtful choices. A lighter touch.</h2>
              <p>
                Discover biodegradable bamboo and organic cotton alternatives designed for mindful care.
              </p>
              <Link className="button hz-eco-btn" href="/category/eco-products">
                Explore Eco Products
              </Link>
            </div>
          </article>

          <article className="photo-story hz-theme-sanitary">
            <div className="photo-story-media">
              <Image
                src={photos.homeLayersProtection}
                alt="HEZLEE soft cotton layers, airflow and leak protection"
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 50vw"
              />
            </div>
            <div className="photo-story-copy">
              <span className="eyebrow hz-sanitary-eyebrow">DESIGNED IN LAYERS</span>
              <h2>Softness, airflow &amp; secure protection.</h2>
              <p>
                See how breathable backing and super-absorbent cores work together seamlessly.
              </p>
              <Link className="button hz-sanitary-btn" href="/why-hezlee">
                Discover Why HEZLEE
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Brand Launch Spotlight */}
      <section className="brand-photo-band">
        <div className="brand-photo">
          <Image
            src={photos.homeSpotlight}
            alt="My Comfort My Confidence — HEZLEE Sanitary Napkin"
            fill
            unoptimized
            sizes="(max-width: 760px) 100vw, 400px"
          />
        </div>
        <div className="brand-photo-copy">
          <span className="eyebrow hz-sanitary-eyebrow">HEZLEE · CARE THAT EMPOWERS</span>
          <h2>Comfort you can feel. Protection you can trust.</h2>
          <p>
            Explore our complete catalogue, choose your ideal size, and place an order
            or enquiry effortlessly.
          </p>
          <div className="actions">
            <Link className="button primary" href="/shop">
              Shop HEZLEE
            </Link>
            <Link className="button secondary" href="/order-details">
              View Order Details
            </Link>
          </div>
        </div>
      </section>

      {/* Closing Banner */}
      <section className="closing-banner">
        <div>
          <HezleeLogo className="hz-closing-logo" />
          <span className="eyebrow">NATURAL COTTON FEEL</span>
          <h2>Made for everyday comfort and confidence.</h2>
          <p>Experience gentle cotton-feel essentials crafted with care.</p>
          <Link className="button light" href="/shop">
            Explore the Collection
          </Link>
        </div>
      </section>
    </main>
  );
}
