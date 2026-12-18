import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Leaf, ShieldCheck } from "lucide-react";
import { getSitePhotos } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export default async function About() {
  const photos = await getSitePhotos();

  return (
    <main className="page wrap hz-about-page">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">OUR BRAND</span>
        <h1>About HEZLEE</h1>
        <p>Made for every girl, every day.</p>
      </div>

      <section className="split hz-about-split hz-anim-rise">
        <div className="hz-about-copy">
          <h2>Comfort, care and confidence.</h2>
          <p>
            HEZLEE brings together a thoughtful range of personal-care and hygiene
            essentials — including cotton-feel sanitary pads, eco-friendly handmade
            napkins, ultra-thin anion chip pads, and gentle baby diaper pull-up pants.
          </p>
          <p>
            Every detail is designed around comfort, breathability, and clear product
            transparency so you can pick the exact size and material that fits your day.
          </p>
          <div className="actions">
            <Link className="button primary" href="/shop">
              Explore Products <ArrowRight size={15} style={{ marginLeft: 7 }} />
            </Link>
            <Link className="button secondary" href="/why-hezlee">
              Why HEZLEE
            </Link>
          </div>
        </div>

        <div className="hz-about-portrait-card">
          <Image
            src={photos.aboutHero}
            alt="Feel Good Stay Protected — HEZLEE Sanitary Napkin Pack"
            fill
            priority
            unoptimized
            sizes="(max-width: 800px) 100vw, 420px"
          />
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 16 }}>
        <div className="section-heading">
          <span className="eyebrow">OUR STORY IN PICTURES</span>
          <h2>Crafted Around Everyday Dignity</h2>
        </div>

        <div className="hz-about-gallery">
          <article className="info-card hz-story-tile">
            <div className="hz-story-tile-media">
              <Image
                src={photos.aboutPouch}
                alt="Confidence and peace of mind — HEZLEE individual pouch"
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 33vw"
              />
            </div>
            <h3>
              <Heart size={16} /> Confidence &amp; Peace of Mind
            </h3>
            <p>
              Hygienic moisture-proof individual wrappers built for discreet everyday care.
            </p>
          </article>

          <article className="info-card hz-story-tile">
            <div className="hz-story-tile-media">
              <Image
                src={photos.aboutCotton}
                alt="Natural Cotton Comfort — HEZLEE sanitary pad and cotton bolls"
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 33vw"
              />
            </div>
            <h3>
              <ShieldCheck size={16} /> Natural Cotton Comfort
            </h3>
            <p>
              Soft natural cotton textures that keep you feeling calm, fresh, and confident.
            </p>
          </article>

          <article className="info-card hz-story-tile hz-theme-eco">
            <div className="hz-story-tile-media">
              <Image
                src={photos.aboutEco}
                alt="HEZLEE sustainable eco-friendly choices"
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 33vw"
              />
            </div>
            <h3>
              <Leaf size={16} /> Sustainable Choices
            </h3>
            <p>
              Thoughtful biodegradable and plant-based alternatives for a lighter footprint.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
