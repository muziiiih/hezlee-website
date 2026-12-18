import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  addOrder,
  getAllOrders,
  updateOrderTracking,
} from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

export async function GET() {
  const { supabase, error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }

  const localOrders = await getAllOrders();
  let dbOrders: any[] = [];
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const { data } = await supabase
        .from("orders")
        .select("*,order_items(*)")
        .order("created_at", { ascending: false });
      dbOrders = data || [];
    } catch {
      dbOrders = [];
    }
  }

  const merged = [...localOrders];
  for (const row of dbOrders) {
    if (!merged.some((o) => o.reference === row.reference || o.id === row.id)) {
      merged.push(row);
    }
  }
  return NextResponse.json({ data: merged });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }

  try {
    const body = await req.json();
    const reference = String(body.reference || "").trim();
    const tracking_id = body.tracking_id ? String(body.tracking_id).trim() : null;
    const status = ALLOWED_STATUSES.includes(body.status) ? body.status : "confirmed";

    if (!reference) {
      return NextResponse.json(
        { error: "Order reference is required." },
        { status: 400 }
      );
    }

    const existingUpdated = await updateOrderTracking(reference, {
      status,
      tracking_id,
      payment_status: body.payment_status || undefined,
    });

    if (existingUpdated) {
      return NextResponse.json({ data: existingUpdated });
    }

    const created = await addOrder({
      id: randomUUID(),
      reference,
      customer_name: String(body.customer_name || "HEZLEE Customer"),
      phone: String(body.phone || ""),
      email: String(body.email || ""),
      delivery_address: body.delivery_address || "Confirmed with customer",
      subtotal: Number(body.total) || 0,
      delivery_fee: 0,
      total: Number(body.total) || 0,
      status,
      payment_status: String(body.payment_status || "paid"),
      tracking_id,
      created_at: new Date().toISOString(),
      order_items: Array.isArray(body.order_items) ? body.order_items : [],
    });

    return NextResponse.json({ data: created });
  } catch {
    return NextResponse.json(
      { error: "Could not save order tracking details." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const { supabase, error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }

  const body = await req.json();
  const idOrRef = String(body.id || body.reference || "").trim();
  const status = String(body.status || "");
  const tracking_id =
    body.tracking_id !== undefined && String(body.tracking_id).trim() !== ""
      ? String(body.tracking_id).trim()
      : null;

  if (!idOrRef || !ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }

  const updatedLocal = await updateOrderTracking(idOrRef, {
    status,
    tracking_id,
    payment_status: body.payment_status,
  });

  if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      await supabase
        .from("orders")
        .update({
          status,
          tracking_id,
          ...(body.payment_status ? { payment_status: String(body.payment_status) } : {}),
          updated_at: new Date().toISOString(),
        })
        .or(`id.eq.${idOrRef},reference.eq.${idOrRef}`);
    } catch {
      // Local store already updated
    }
  }

  return NextResponse.json({ data: updatedLocal });
}
