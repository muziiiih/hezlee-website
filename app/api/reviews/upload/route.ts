import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPurchasedProductsForUser } from "@/lib/reviews";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getUnifiedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upload a review photo." },
      { status: 401 }
    );
  }

  // Enforce: only verified purchasers can upload a review photo
  const purchasedProducts = await getPurchasedProductsForUser(user);
  if (purchasedProducts.length === 0) {
    return NextResponse.json(
      {
        error:
          "Only customers who have ordered a HEZLEE product can upload a review photo.",
      },
      { status: 403 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const productSlug = String(formData.get("product_slug") || "").trim();

    if (productSlug && !purchasedProducts.some((p) => p.slug === productSlug)) {
      return NextResponse.json(
        {
          error:
            "You can only upload a photo for a product you have ordered.",
        },
        { status: 403 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["jpg", "jpeg", "png", "webp", "avif"].includes(ext)) {
      return NextResponse.json(
        { error: "Upload JPG, PNG, WEBP, or AVIF images only." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const fileName = `${randomUUID()}.${ext}`;

    if (
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ) {
      try {
        const supabase = createAdminClient();
        const storagePath = `reviews/${fileName}`;
        const { error: upErr } = await supabase.storage
          .from("product-images")
          .upload(storagePath, bytes, {
            upsert: false,
            contentType: file.type,
          });
        if (!upErr) {
          const { data } = supabase.storage
            .from("product-images")
            .getPublicUrl(storagePath);
          if (data?.publicUrl) {
            return NextResponse.json({ url: data.publicUrl });
          }
        }
      } catch {
        // Fall through to local public/uploads/reviews storage
      }
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "reviews");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, fileName), bytes);

    return NextResponse.json({ url: `/uploads/reviews/${fileName}` });
  } catch {
    return NextResponse.json(
      { error: "Unable to upload review photo." },
      { status: 500 }
    );
  }
}
