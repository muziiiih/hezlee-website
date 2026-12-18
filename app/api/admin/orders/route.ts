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
  "cancellation_requested",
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
  const dbConfigured = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  let dbOrders: any[] = [];
  let dbError: string | null = null;
  if (dbConfigured) {
    try {
      const { data, error: queryErr } = await supabase
        .from("orders")
        .select("*,order_items(*)")
        .order("created_at", { ascending: false });
      if (queryErr) dbError = queryErr.message;
      dbOrders = (data || []).map((row: any) => {
        const meta =
          row?.delivery_address && typeof row.delivery_address === "object"
            ? row.delivery_address._cancel
            : null;
        return meta
          ? {
              ...row,
              cancel_request_status: row.cancel_request_status || meta.status,
              cancel_reason: row.cancel_reason ?? meta.reason ?? null,
              cancel_requested_at: row.cancel_requested_at ?? meta.requested_at ?? null,
              status_before_cancel: row.status_before_cancel ?? meta.status_before_cancel ?? null,
              cancel_admin_note: row.cancel_admin_note ?? meta.admin_note ?? null,
            }
          : row;
      });
    } catch (err) {
      dbOrders = [];
      dbError = err instanceof Error ? err.message : "Database query failed";
    }
  }

  const merged = [...localOrders];
  for (const row of dbOrders) {
    if (!merged.some((o) => o.reference === row.reference || o.id === row.id)) {
      merged.push(row);
    }
  }
  return NextResponse.json({ data: merged, dbConfigured, dbError });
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
  const cancelAction =
    body.cancel_action === "approve" || body.cancel_action === "reject"
      ? (body.cancel_action as "approve" | "reject")
      : null;

  if (!idOrRef) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }

  const allOrders = await getAllOrders();
  const existing = allOrders.find(
    (o) => o.id === idOrRef || o.reference === idOrRef
  );

  let status = String(body.status || "");
  let cancelRequestStatus: "none" | "pending" | "approved" | "rejected" | undefined;
  let cancelAdminNote: string | null | undefined;

  if (cancelAction === "approve") {
    status = "cancelled";
    cancelRequestStatus = "approved";
    cancelAdminNote =
      typeof body.admin_note === "string" && body.admin_note.trim()
        ? body.admin_note.trim()
        : "Cancellation approved by admin";
  } else if (cancelAction === "reject") {
    // If admin does not approve cancellation, keep the order placed at its prior active stage
    // Check Supabase status_before_cancel too when restoring a DB-only order
    let prior = existing?.status_before_cancel;
    if (
      !prior &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ) {
      try {
        const { data: row } = await supabase
          .from("orders")
          .select("delivery_address")
          .or(`id.eq.${idOrRef},reference.eq.${idOrRef}`)
          .maybeSingle();
        prior = row?.delivery_address?._cancel?.status_before_cancel;
      } catch {
        // Fallback to confirmed
      }
    }
    status =
      prior && prior !== "cancellation_requested" && prior !== "cancelled"
        ? prior
        : "confirmed";
    cancelRequestStatus = "rejected";
    cancelAdminNote =
      typeof body.admin_note === "string" && body.admin_note.trim()
        ? body.admin_note.trim()
        : "Cancellation request not approved — order remains placed";
  }

  const tracking_id =
    body.tracking_id !== undefined
      ? String(body.tracking_id || "").trim() || null
      : existing?.tracking_id ?? null;

  if (!ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }

  const updatedLocal = await updateOrderTracking(idOrRef, {
    status,
    tracking_id,
    payment_status: body.payment_status,
    ...(cancelRequestStatus ? { cancel_request_status: cancelRequestStatus } : {}),
    ...(cancelAdminNote !== undefined ? { cancel_admin_note: cancelAdminNote } : {}),
  });

  if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const { data: dbExisting } = await supabase
        .from("orders")
        .select("delivery_address")
        .or(`id.eq.${idOrRef},reference.eq.${idOrRef}`)
        .maybeSingle();
      const baseAddr =
        dbExisting?.delivery_address && typeof dbExisting.delivery_address === "object"
          ? dbExisting.delivery_address
          : {};
      const nextAddr = cancelRequestStatus
        ? {
            ...baseAddr,
            _cancel: {
              ...(baseAddr._cancel || {}),
              status: cancelRequestStatus,
              admin_note: cancelAdminNote ?? null,
            },
          }
        : undefined;
      await supabase
        .from("orders")
        .update({
          status,
          tracking_id,
          ...(body.payment_status ? { payment_status: String(body.payment_status) } : {}),
          ...(nextAddr ? { delivery_address: nextAddr } : {}),
          updated_at: new Date().toISOString(),
        })
        .or(`id.eq.${idOrRef},reference.eq.${idOrRef}`);
    } catch {
      // Local store already updated
    }
  }

  return NextResponse.json({
    data:
      updatedLocal || {
        id: idOrRef,
        reference: idOrRef,
        status,
        tracking_id,
        cancel_request_status: cancelRequestStatus,
        cancel_admin_note: cancelAdminNote,
      },
  });
}
