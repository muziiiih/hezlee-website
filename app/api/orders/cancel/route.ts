import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  addOrder,
  getAllOrders,
  getAllProducts,
  updateOrderTracking,
} from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getUnifiedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to request order cancellation." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      reference?: string;
      reason?: string;
      order_fallback?: {
        customer_name?: string;
        phone?: string;
        delivery_address?: Record<string, string> | string;
        items?: Array<{
          product_name?: string;
          name?: string;
          selected_size?: string;
          size?: string;
          quantity?: number;
          qty?: number;
        }>;
      };
    };
    const idOrRef = String(body.reference || body.id || "").trim();
    const reason = String(body.reason || "").trim().slice(0, 300);

    if (!idOrRef) {
      return NextResponse.json(
        { error: "Order reference is required." },
        { status: 400 }
      );
    }

    const cleanEmail = user.email.trim().toLowerCase();
    const orders = await getAllOrders();
    let existing = orders.find(
      (o) =>
        (o.id === idOrRef || o.reference.toLowerCase() === idOrRef.toLowerCase()) &&
        o.email.trim().toLowerCase() === cleanEmail
    );

    const hasServiceRole = Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
    );

    // Check Supabase orders if not present in local/serverless memory
    let dbRow: any = null;
    if (!existing && hasServiceRole) {
      try {
        const admin = createAdminClient();
        const { data } = await admin
          .from("orders")
          .select("*,order_items(product_name,quantity,selected_size,unit_price)")
          .or(`reference.eq.${idOrRef},id.eq.${idOrRef}`)
          .single();
        if (
          data &&
          (String(data.email || "").trim().toLowerCase() === cleanEmail ||
            data.user_id === user.id)
        ) {
          dbRow = data;
          const cancelMeta =
            data.delivery_address && typeof data.delivery_address === "object"
              ? data.delivery_address._cancel
              : null;
          existing = await addOrder({
            id: data.id,
            reference: data.reference,
            customer_name: data.customer_name || user.name || "Customer",
            phone: data.phone || "",
            email: data.email || user.email,
            delivery_address: data.delivery_address || {},
            subtotal: Number(data.subtotal) || Number(data.total) || 0,
            delivery_fee: Number(data.delivery_fee) || 0,
            total: Number(data.total) || 0,
            status: data.status || "confirmed",
            payment_status: data.payment_status || "pending",
            tracking_id: data.tracking_id || null,
            cancel_request_status: cancelMeta?.status,
            cancel_reason: cancelMeta?.reason || null,
            cancel_requested_at: cancelMeta?.requested_at || null,
            status_before_cancel: cancelMeta?.status_before_cancel || null,
            cancel_admin_note: cancelMeta?.admin_note || null,
            created_at: data.created_at || new Date().toISOString(),
            order_items: Array.isArray(data.order_items) ? data.order_items : [],
          });
        }
      } catch {
        // Check fallback below
      }
    }

    // Fallback for stateless Vercel containers if the order existed in client session prior to a redeploy
    if (!existing && body.order_fallback) {
      const catalog = await getAllProducts(true);
      const rawItems = Array.isArray(body.order_fallback.items)
        ? body.order_fallback.items
        : [];
      const orderItems = rawItems.map((it) => {
        const nameLower = String(it.product_name || it.name || "").trim().toLowerCase();
        const prod = catalog.find((p) => p.name.trim().toLowerCase() === nameLower);
        const qty = Math.max(1, Math.min(prod?.max_quantity || 5, Number(it.quantity || it.qty) || 1));
        return {
          product_slug: prod?.slug,
          product_name: prod?.name || String(it.product_name || it.name || "HEZLEE Product"),
          selected_size: String(it.selected_size || it.size || "Standard"),
          quantity: qty,
          unit_price: prod ? prod.price : 0,
        };
      });
      const subtotal = orderItems.reduce(
        (sum, item) => sum + item.unit_price * item.quantity,
        0
      );
      existing = await addOrder({
        id: randomUUID(),
        reference: idOrRef,
        customer_name: String(body.order_fallback.customer_name || user.name || "Customer"),
        phone: String(body.order_fallback.phone || ""),
        email: user.email,
        delivery_address: body.order_fallback.delivery_address || {},
        subtotal,
        delivery_fee: 0,
        total: subtotal,
        status: "confirmed",
        payment_status: "pending",
        tracking_id: null,
        created_at: new Date().toISOString(),
        order_items: orderItems,
      });
    }

    if (!existing) {
      return NextResponse.json(
        { error: "Order not found on your account." },
        { status: 404 }
      );
    }

    const currentStatus = (existing.status || "confirmed").toLowerCase();
    if (currentStatus === "cancelled") {
      return NextResponse.json(
        { error: "This order is already cancelled." },
        { status: 400 }
      );
    }
    if (currentStatus === "delivered") {
      return NextResponse.json(
        { error: "Delivered orders cannot be cancelled online." },
        { status: 400 }
      );
    }
    if (
      existing.cancel_request_status === "pending" ||
      currentStatus === "cancellation_requested"
    ) {
      return NextResponse.json(
        {
          error:
            "A cancellation request for this order is already awaiting admin approval.",
        },
        { status: 409 }
      );
    }

    const requestedAt = new Date().toISOString();
    const cancelReasonText = reason || "Customer requested order cancellation";
    const statusBefore = existing.status || "confirmed";

    const updated = await updateOrderTracking(existing.id, {
      status_before_cancel: statusBefore,
      status: "cancellation_requested",
      cancel_request_status: "pending",
      cancel_reason: cancelReasonText,
      cancel_requested_at: requestedAt,
      cancel_admin_note: null,
    });

    if (hasServiceRole) {
      try {
        const admin = createAdminClient();
        const baseAddr =
          (dbRow?.delivery_address && typeof dbRow.delivery_address === "object"
            ? dbRow.delivery_address
            : typeof existing.delivery_address === "object"
            ? existing.delivery_address
            : { raw: String(existing.delivery_address || "") }) as Record<string, unknown>;
        const nextAddr = {
          ...baseAddr,
          _cancel: {
            status: "pending",
            reason: cancelReasonText,
            requested_at: requestedAt,
            status_before_cancel: statusBefore,
            admin_note: null,
          },
        };

        if (dbRow) {
          await admin
            .from("orders")
            .update({
              status: "cancellation_requested",
              delivery_address: nextAddr,
              updated_at: requestedAt,
            })
            .eq("id", dbRow.id);
        } else {
          const { data: inserted } = await admin
            .from("orders")
            .insert({
              id: existing.id,
              user_id: user.source === "supabase" ? user.id : null,
              reference: existing.reference,
              customer_name: existing.customer_name || user.name || "Customer",
              phone: existing.phone || "",
              email: existing.email || user.email,
              delivery_address: nextAddr,
              subtotal: existing.subtotal || existing.total || 0,
              delivery_fee: existing.delivery_fee || 0,
              total: existing.total || 0,
              status: "cancellation_requested",
              payment_status:
                existing.payment_status === "paid" ? "paid" : "pending",
              channel: "website",
              updated_at: requestedAt,
            })
            .select("id")
            .single();

          if (inserted?.id && existing.order_items?.length) {
            const { count } = await admin
              .from("order_items")
              .select("id", { count: "exact", head: true })
              .eq("order_id", inserted.id);
            if (!count) {
              await admin.from("order_items").insert(
                existing.order_items.map((it) => ({
                  order_id: inserted.id,
                  product_name: it.product_name,
                  selected_size: it.selected_size,
                  quantity: it.quantity,
                  unit_price: it.unit_price,
                }))
              );
            }
          }
        }
      } catch {
        // Store already updated
      }
    }

    return NextResponse.json({
      order: updated,
      message:
        "Cancellation request submitted. Your order remains placed until approved by HEZLEE admin.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not submit cancellation request." },
      { status: 500 }
    );
  }
}
