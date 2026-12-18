import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Droplets, Wind } from "lucide-react";
import { getSitePhotos } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

const featureGraphics = [
  {
    key: "whySolution" as const,
    title: "Perfect Solution — 4-Point Comfort",
    text: "Premium cotton top sheet, leak protection channels, ultra-absorbent core, and skin-friendly softness.",
    theme: "sanitary" as const,
  },
  {
    key: "whyProtection" as const,
    title: "Perfect Protection All Day Long",
    text: "Soft cotton comfort paired with breathable airflow layers and dependable leak-proof security.",
    theme: "sanitary" as const,
  },
  {
    key: "whyEco" as const,
    title: "Eco-Friendly & Mindful Materials",
    text: "Explore biodegradable bamboo and organic cotton napkin options designed for gentler planet care.",
    theme: "eco" as const,
  },
];

const pillars = [
  {
    icon: Leaf,
    title: "Comfort-focused materials",
    text: "Soft cotton and air-laid layers designed for smooth, irritation-free daily comfort.",
  },
  {
    icon: Droplets,
    title: "Absorbency options",
    text: "Multiple lengths and stated fluid capacities (240 mm, 280 mm, 290 mm, 320 mm) across the range.",
  },
  {
    icon: Wind,
    title: "Breathable layers",
    text: "Super breathable back-sheet films help keep skin fresh and comfortable throughout the day.",
  },
  {
    icon: ShieldCheck,
    title: "Eco-friendly range",
    text: "Biodegradable handmade napkins with bamboo fibre and plant-based barriers.",
  },
];

export default async function Why() {
  const photos = await getSitePhotos();

  return (
    <main className="page wrap hz-why-page">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">THE HEZLEE APPROACH</span>
        <h1>Why HEZLEE?</h1>
        <p>
          Explore the cotton softness, breathable layers, and protective technology behind every product.
        </p>
      </div>

      {/* Visual Feature Graphics Grid */}
      <section className="hz-why-visual-grid hz-anim-rise">
        {featureGraphics.map((card) => (
          <article
            key={card.title}
            className={`info-card hz-why-card ${
              card.theme === "eco" ? "hz-theme-eco" : "hz-theme-sanitary"
            }`}
          >
            <div className="hz-why-card-media">
              <Image
                src={photos[card.key]}
                alt={card.title}
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 33vw"
              />
            </div>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </article>
        ))}
      </section>

      {/* Core Feature Pillars */}
      <section className="section" style={{ paddingBottom: 16 }}>
        <div className="info-grid">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <article className="info-card" key={item.title}>
                <span className="hz-promise-icon" style={{ marginBottom: 12 }}>
                  <Icon size={20} />
                </span>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>

        <div className="center">
          <Link className="button primary" href="/shop">
            Explore All Products <ArrowRight size={15} style={{ marginLeft: 7 }} />
          </Link>
        </div>
      </section>
    </main>
  );
}
