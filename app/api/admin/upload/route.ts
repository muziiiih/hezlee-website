import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { supabase, error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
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

    // Try Supabase Storage if service role is configured, and also save locally
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        const storagePath = `products/${fileName}`;
        const { error: upErr } = await supabase.storage
          .from("product-images")
          .upload(storagePath, bytes, { upsert: false, contentType: file.type });
        if (!upErr) {
          const { data } = supabase.storage
            .from("product-images")
            .getPublicUrl(storagePath);
          if (data?.publicUrl) {
            return NextResponse.json({ url: data.publicUrl });
          }
        }
      } catch {
        // Fall through to local public/uploads storage
      }
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, fileName), bytes);

    return NextResponse.json({ url: `/uploads/${fileName}` });
  } catch {
    return NextResponse.json(
      { error: "Unable to upload product image." },
      { status: 500 }
    );
  }
}
