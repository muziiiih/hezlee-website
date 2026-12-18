import fs from "fs/promises";
import os from "os";
import path from "path";
import { products as defaultProducts, type Product } from "@/lib/products";
import {
  DEFAULT_SITE_PHOTOS,
  type SitePhotoKey,
  type SitePhotosMap,
} from "@/lib/site-photos";

export interface StoredOrderItem {
  product_slug?: string;
  product_name: string;
  selected_size: string;
  quantity: number;
  unit_price: number;
}

export interface StoredOrder {
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email: string;
  delivery_address: Record<string, string> | string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: string;
  payment_status: string;
  payment_method?: string;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  upi_reference?: string | null;
  cancel_request_status?: "none" | "pending" | "approved" | "rejected";
  cancel_reason?: string | null;
  cancel_requested_at?: string | null;
  status_before_cancel?: string | null;
  cancel_admin_note?: string | null;
  tracking_id: string | null;
  created_at: string;
  updated_at?: string;
  order_items: StoredOrderItem[];
}

export interface CustomerReview {
  id: string;
  product_slug: string;
  product_name: string;
  order_reference: string;
  customer_name: string;
  customer_email: string;
  rating: number;
  title: string;
  comment: string;
  photo_url?: string;
  verified_purchase: true;
  created_at: string;
  updated_at?: string;
}

interface StoreShape {
  products: Product[];
  orders: StoredOrder[];
  sitePhotos: SitePhotosMap;
  reviews: CustomerReview[];
}

const STORE_PATH = path.join(process.cwd(), "data", "hezlee-store.json");
const TMP_STORE_PATH = path.join(os.tmpdir(), "hezlee-store.json");
let memoryStore: StoreShape | null = null;

function hydrateStore(parsed: Partial<StoreShape>): StoreShape {
  const rawProducts =
    Array.isArray(parsed.products) && parsed.products.length
      ? parsed.products
      : defaultProducts;
  const products = rawProducts.map((item) => {
    const def = defaultProducts.find((d) => d.slug === item.slug);
    return {
      ...item,
      gallery:
        Array.isArray(item.gallery) && item.gallery.length
          ? item.gallery
          : def?.gallery || [item.image],
    };
  });
  const sitePhotos: SitePhotosMap = {
    ...DEFAULT_SITE_PHOTOS,
    ...(parsed.sitePhotos || {}),
  };
  return {
    products,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    sitePhotos,
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
  };
}

async function readStore(): Promise<StoreShape> {
  if (memoryStore) return memoryStore;

  for (const candidatePath of [STORE_PATH, TMP_STORE_PATH]) {
    try {
      const raw = await fs.readFile(candidatePath, "utf8");
      const hydrated = hydrateStore(JSON.parse(raw) as Partial<StoreShape>);
      memoryStore = hydrated;
      return hydrated;
    } catch {
      // Try next storage location
    }
  }

  const initial: StoreShape = {
    products: defaultProducts,
    orders: [],
    sitePhotos: { ...DEFAULT_SITE_PHOTOS },
    reviews: [],
  };
  await writeStore(initial);
  return initial;
}

async function writeStore(data: StoreShape): Promise<void> {
  memoryStore = data;
  const payload = JSON.stringify(data, null, 2);
  try {
    await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
    await fs.writeFile(STORE_PATH, payload, "utf8");
  } catch {
    // On read-only serverless filesystems (e.g. Vercel), fall back to /tmp & memory
    try {
      await fs.writeFile(TMP_STORE_PATH, payload, "utf8");
    } catch {
      // Keep in-memory store without throwing 500
    }
  }
}

export async function getSitePhotos(): Promise<SitePhotosMap> {
  const store = await readStore();
  return store.sitePhotos;
}

export async function updateSitePhoto(
  key: SitePhotoKey,
  url: string
): Promise<SitePhotosMap> {
  const store = await readStore();
  store.sitePhotos = {
    ...store.sitePhotos,
    [key]: url.trim() || DEFAULT_SITE_PHOTOS[key],
  };
  await writeStore(store);
  return store.sitePhotos;
}

export async function updateAllSitePhotos(
  partial: Partial<SitePhotosMap>
): Promise<SitePhotosMap> {
  const store = await readStore();
  store.sitePhotos = {
    ...store.sitePhotos,
    ...partial,
  };
  await writeStore(store);
  return store.sitePhotos;
}

export async function getAllProducts(includeUnpublished = false): Promise<Product[]> {
  const store = await readStore();
  return includeUnpublished
    ? store.products
    : store.products.filter((p) => p.is_published !== false);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const store = await readStore();
  return store.products.find((p) => p.slug === slug) || null;
}

export async function upsertProduct(input: Product): Promise<Product> {
  const store = await readStore();
  const normalized: Product = {
    slug: input.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    name: input.name.trim(),
    category: input.category.trim() || "Sanitary Pads",
    pack: input.pack?.trim() || undefined,
    image: input.image.trim() || "/images/straight-pads-photo.jpg",
    gallery:
      Array.isArray(input.gallery) && input.gallery.length
        ? input.gallery
        : [input.image.trim() || "/images/straight-pads-photo.jpg"],
    description: input.description.trim(),
    sizes:
      Array.isArray(input.sizes) && input.sizes.length
        ? input.sizes.map((s) => s.trim()).filter(Boolean)
        : ["Standard"],
    features:
      Array.isArray(input.features) && input.features.length
        ? input.features.map((f) => f.trim()).filter(Boolean)
        : ["Natural cotton feel"],
    price: Math.max(0, Number(input.price) || 0),
    stock: Math.max(0, Math.floor(Number(input.stock) || 0)),
    max_quantity: Math.max(1, Math.floor(Number(input.max_quantity) || 1)),
    is_published: input.is_published !== false,
  };

  const idx = store.products.findIndex((p) => p.slug === normalized.slug);
  if (idx >= 0) {
    store.products[idx] = normalized;
  } else {
    store.products.unshift(normalized);
  }
  await writeStore(store);
  return normalized;
}

export async function deleteProductBySlug(slug: string): Promise<boolean> {
  const store = await readStore();
  const next = store.products.filter((p) => p.slug !== slug);
  if (next.length === store.products.length) return false;
  store.products = next;
  await writeStore(store);
  return true;
}

export async function getAllOrders(): Promise<StoredOrder[]> {
  const store = await readStore();
  return store.orders.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function addOrder(order: StoredOrder): Promise<StoredOrder> {
  const store = await readStore();
  const existingIdx = store.orders.findIndex((o) => o.reference === order.reference);
  if (existingIdx >= 0) {
    store.orders[existingIdx] = order;
  } else {
    store.orders.unshift(order);
  }
  await writeStore(store);
  return order;
}

export async function updateOrderTracking(
  idOrRef: string,
  updates: {
    status?: string;
    tracking_id?: string | null;
    payment_status?: string;
    payment_method?: string;
    razorpay_order_id?: string | null;
    razorpay_payment_id?: string | null;
    upi_reference?: string | null;
    cancel_request_status?: "none" | "pending" | "approved" | "rejected";
    cancel_reason?: string | null;
    cancel_requested_at?: string | null;
    status_before_cancel?: string | null;
    cancel_admin_note?: string | null;
  }
): Promise<StoredOrder | null> {
  const store = await readStore();
  const idx = store.orders.findIndex(
    (o) => o.id === idOrRef || o.reference === idOrRef
  );
  if (idx < 0) return null;

  const current = store.orders[idx];
  const updated: StoredOrder = {
    ...current,
    status: updates.status || current.status,
    tracking_id:
      updates.tracking_id !== undefined ? updates.tracking_id : current.tracking_id,
    payment_status: updates.payment_status || current.payment_status,
    payment_method: updates.payment_method || current.payment_method,
    razorpay_order_id:
      updates.razorpay_order_id !== undefined
        ? updates.razorpay_order_id
        : current.razorpay_order_id,
    razorpay_payment_id:
      updates.razorpay_payment_id !== undefined
        ? updates.razorpay_payment_id
        : current.razorpay_payment_id,
    upi_reference:
      updates.upi_reference !== undefined
        ? updates.upi_reference
        : current.upi_reference,
    cancel_request_status:
      updates.cancel_request_status !== undefined
        ? updates.cancel_request_status
        : current.cancel_request_status,
    cancel_reason:
      updates.cancel_reason !== undefined
        ? updates.cancel_reason
        : current.cancel_reason,
    cancel_requested_at:
      updates.cancel_requested_at !== undefined
        ? updates.cancel_requested_at
        : current.cancel_requested_at,
    status_before_cancel:
      updates.status_before_cancel !== undefined
        ? updates.status_before_cancel
        : current.status_before_cancel,
    cancel_admin_note:
      updates.cancel_admin_note !== undefined
        ? updates.cancel_admin_note
        : current.cancel_admin_note,
    updated_at: new Date().toISOString(),
  };
  store.orders[idx] = updated;
  await writeStore(store);
  return updated;
}

export async function getAllCustomerReviews(): Promise<CustomerReview[]> {
  const store = await readStore();
  return [...store.reviews].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function upsertCustomerReview(
  review: CustomerReview
): Promise<CustomerReview> {
  const store = await readStore();
  const idx = store.reviews.findIndex(
    (r) =>
      r.product_slug === review.product_slug &&
      r.customer_email.toLowerCase() === review.customer_email.toLowerCase()
  );
  if (idx >= 0) {
    const updated: CustomerReview = {
      ...review,
      id: store.reviews[idx].id,
      created_at: store.reviews[idx].created_at,
      updated_at: new Date().toISOString(),
    };
    store.reviews[idx] = updated;
    await writeStore(store);
    return updated;
  }
  store.reviews.unshift(review);
  await writeStore(store);
  return review;
}

export async function deleteCustomerReview(
  id: string,
  requesterEmail: string,
  isAdmin: boolean
): Promise<boolean> {
  const store = await readStore();
  const existing = store.reviews.find((r) => r.id === id);
  if (!existing) return false;
  if (
    !isAdmin &&
    existing.customer_email.toLowerCase() !== requesterEmail.trim().toLowerCase()
  ) {
    return false;
  }
  store.reviews = store.reviews.filter((r) => r.id !== id);
  await writeStore(store);
  return true;
}
