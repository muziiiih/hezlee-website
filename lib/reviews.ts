import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getAllOrders,
  getAllProducts,
  type CustomerReview,
} from "@/lib/catalog-store";

export interface PurchasedProductOption {
  slug: string;
  name: string;
  category: string;
  image: string;
  order_reference: string;
  ordered_at: string;
}

export interface PublicCustomerReview {
  id: string;
  product_slug: string;
  product_name: string;
  order_reference: string;
  customer_name: string;
  rating: number;
  title: string;
  comment: string;
  photo_url?: string;
  verified_purchase: true;
  created_at: string;
  updated_at?: string;
  is_owner?: boolean;
}

export function toPublicReview(
  review: CustomerReview,
  viewerEmail?: string | null
): PublicCustomerReview {
  const isOwner = Boolean(
    viewerEmail &&
      review.customer_email.toLowerCase() === viewerEmail.trim().toLowerCase()
  );
  return {
    id: review.id,
    product_slug: review.product_slug,
    product_name: review.product_name,
    order_reference: review.order_reference,
    customer_name: review.customer_name,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    photo_url: review.photo_url,
    verified_purchase: true,
    created_at: review.created_at,
    updated_at: review.updated_at,
    is_owner: isOwner,
  };
}

export async function getPurchasedProductsForUser(user: {
  id: string;
  email: string;
  source?: string;
}): Promise<PurchasedProductOption[]> {
  const cleanEmail = user.email.trim().toLowerCase();
  if (!cleanEmail) return [];

  const [localOrders, catalog] = await Promise.all([
    getAllOrders(),
    getAllProducts(true),
  ]);

  const userOrders: Array<{
    reference: string;
    status: string;
    created_at: string;
    order_items: Array<{ product_slug?: string; product_name: string }>;
  }> = localOrders.filter(
    (o) =>
      o.email.trim().toLowerCase() === cleanEmail &&
      o.status?.toLowerCase() !== "cancelled"
  );

  const hasServiceRole = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  if (hasServiceRole || user.source === "supabase") {
    try {
      const db = hasServiceRole ? createAdminClient() : await createClient();
      let query = db
        .from("orders")
        .select(
          "reference,status,created_at,order_items(product_name,quantity,selected_size)"
        )
        .order("created_at", { ascending: false });

      if (user.source === "supabase") {
        query = query.or(`user_id.eq.${user.id},email.eq.${user.email}`);
      } else {
        query = query.eq("email", user.email);
      }

      const { data } = await query;
      for (const row of data || []) {
        if (String(row.status || "").toLowerCase() === "cancelled") continue;
        if (!userOrders.some((o) => o.reference === row.reference)) {
          userOrders.push({
            reference: String(row.reference || ""),
            status: String(row.status || "confirmed"),
            created_at: String(row.created_at || new Date().toISOString()),
            order_items: Array.isArray(row.order_items) ? row.order_items : [],
          });
        }
      }
    } catch {
      // Fall back safely to local stored orders
    }
  }

  const bySlug = new Map<string, PurchasedProductOption>();
  for (const order of userOrders) {
    for (const item of order.order_items || []) {
      const itemNameLower = (item.product_name || "").trim().toLowerCase();
      const matched = catalog.find(
        (p) =>
          (item.product_slug && p.slug === item.product_slug) ||
          p.name.trim().toLowerCase() === itemNameLower
      );
      const slug =
        matched?.slug ||
        item.product_slug ||
        itemNameLower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (!slug || bySlug.has(slug)) continue;

      bySlug.set(slug, {
        slug,
        name: matched?.name || item.product_name || "HEZLEE Product",
        category: matched?.category || "HEZLEE Care",
        image: matched?.image || "/images/straight-pads-photo.jpg",
        order_reference: order.reference,
        ordered_at: order.created_at,
      });
    }
  }

  return Array.from(bySlug.values());
}
