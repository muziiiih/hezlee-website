import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  deleteProductBySlug,
  getAllProducts,
  upsertProduct,
} from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }
  const data = await getAllProducts(true);
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const { supabase, error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }

  try {
    const body = await req.json();
    const {
      slug,
      name,
      category,
      pack,
      description,
      price,
      stock,
      max_quantity,
      image_url,
      image,
      sizes,
      features,
      is_published,
    } = body;

    const cleanPrice = Number(price);
    const cleanStock = Number(stock);
    const cleanMaxQty = Number(max_quantity);

    if (
      !slug ||
      !name ||
      !category ||
      !Number.isFinite(cleanPrice) ||
      cleanPrice < 0 ||
      !Number.isInteger(cleanStock) ||
      cleanStock < 0 ||
      !Number.isInteger(cleanMaxQty) ||
      cleanMaxQty < 1
    ) {
      return NextResponse.json(
        { error: "Please enter valid product name, category, price, stock, and quantity limit." },
        { status: 400 }
      );
    }

    const saved = await upsertProduct({
      slug: String(slug),
      name: String(name),
      category: String(category),
      pack: typeof pack === "string" ? pack : undefined,
      image: String(image_url || image || "/images/straight-pads-photo.jpg"),
      description: String(description || ""),
      sizes: Array.isArray(sizes)
        ? sizes
        : typeof sizes === "string"
        ? sizes.split(",").map((s) => s.trim()).filter(Boolean)
        : ["L – 240 mm", "XL – 290 mm", "XXL – 320 mm"],
      features: Array.isArray(features)
        ? features
        : typeof features === "string"
        ? features.split("\n").map((f) => f.trim()).filter(Boolean)
        : ["Natural cotton feel"],
      price: cleanPrice,
      stock: cleanStock,
      max_quantity: cleanMaxQty,
      is_published: is_published !== false,
    });

    // Optional sync to Supabase if configured
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        await supabase.from("products").upsert(
          {
            slug: saved.slug,
            name: saved.name,
            category: saved.category,
            description: saved.description,
            price: saved.price,
            stock: saved.stock,
            max_quantity: saved.max_quantity,
            image_url: saved.image,
            is_published: saved.is_published,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "slug" }
        );
      } catch {
        // Local catalog store already persisted cleanly
      }
    }

    return NextResponse.json({ data: saved });
  } catch {
    return NextResponse.json({ error: "Could not save product." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { supabase, error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const ok = await deleteProductBySlug(slug);
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      await supabase.from("products").delete().eq("slug", slug);
    } catch {
      // Ignore if table not provisioned
    }
  }
  return NextResponse.json({ ok });
}
