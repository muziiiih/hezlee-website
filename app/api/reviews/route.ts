import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { isAdminEmail } from "@/lib/auth";
import {
  deleteCustomerReview,
  getAllCustomerReviews,
  upsertCustomerReview,
} from "@/lib/catalog-store";
import {
  getPurchasedProductsForUser,
  toPublicReview,
} from "@/lib/reviews";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getUnifiedUser();
  const productSlug = new URL(request.url).searchParams.get("product")?.trim() || "";

  const allReviews = await getAllCustomerReviews();
  const filtered = productSlug
    ? allReviews.filter((r) => r.product_slug === productSlug)
    : allReviews;

  const eligibleProducts = user ? await getPurchasedProductsForUser(user) : [];

  return NextResponse.json({
    reviews: filtered.map((r) => toPublicReview(r, user?.email)),
    eligibleProducts,
    user: user ? { name: user.name || "", email: user.email } : null,
  });
}

export async function POST(request: Request) {
  const user = await getUnifiedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upload a review for your purchased product." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      product_slug?: string;
      rating?: number;
      title?: string;
      comment?: string;
      photo_url?: string;
      customer_name?: string;
    };

    const productSlug = String(body.product_slug || "").trim();
    if (!productSlug) {
      return NextResponse.json(
        { error: "Please select the product you ordered." },
        { status: 400 }
      );
    }

    // Server-side verification: customer may ONLY review products they ordered
    const purchasedProducts = await getPurchasedProductsForUser(user);
    const matchedProduct = purchasedProducts.find((p) => p.slug === productSlug);
    if (!matchedProduct) {
      return NextResponse.json(
        {
          error:
            "You can only upload a review for a product you have ordered from HEZLEE.",
        },
        { status: 403 }
      );
    }

    const rawRating = Number(body.rating);
    const rating = Number.isFinite(rawRating)
      ? Math.max(1, Math.min(5, Math.round(rawRating)))
      : 5;

    const title = String(body.title || "").trim().slice(0, 120);
    const comment = String(body.comment || "").trim().slice(0, 1000);
    if (comment.length < 5) {
      return NextResponse.json(
        { error: "Please write a short review (at least 5 characters)." },
        { status: 400 }
      );
    }

    const photoUrlRaw = String(body.photo_url || "").trim();
    const photoUrl =
      photoUrlRaw &&
      (photoUrlRaw.startsWith("/uploads/reviews/") ||
        photoUrlRaw.startsWith("https://"))
        ? photoUrlRaw
        : undefined;

    const displayName =
      String(body.customer_name || "").trim().slice(0, 60) ||
      user.name?.trim() ||
      user.email.split("@")[0];

    const saved = await upsertCustomerReview({
      id: randomUUID(),
      product_slug: matchedProduct.slug,
      product_name: matchedProduct.name,
      order_reference: matchedProduct.order_reference,
      customer_name: displayName,
      customer_email: user.email,
      rating,
      title: title || `${matchedProduct.name} Review`,
      comment,
      photo_url: photoUrl,
      verified_purchase: true,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      review: toPublicReview(saved, user.email),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save your review." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const user = await getUnifiedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get("id")?.trim() || "";
  if (!id) {
    return NextResponse.json({ error: "Review ID is required." }, { status: 400 });
  }

  const deleted = await deleteCustomerReview(
    id,
    user.email,
    isAdminEmail(user.email)
  );
  if (!deleted) {
    return NextResponse.json(
      { error: "Review not found or permission denied." },
      { status: 403 }
    );
  }

  return NextResponse.json({ deleted: true });
}
