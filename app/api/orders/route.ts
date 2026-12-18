import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { isAdminEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { addOrder, getAllOrders, getAllProducts } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

function hydrateCancelMeta(row: any) {
  const addr =
    row?.delivery_address && typeof row.delivery_address === "object"
      ? row.delivery_address
      : null;
  const meta = addr?._cancel;
  if (!meta) return row;
  return {
    ...row,
    cancel_request_status: row.cancel_request_status || meta.status,
    cancel_reason: row.cancel_reason ?? meta.reason ?? null,
    cancel_requested_at: row.cancel_requested_at ?? meta.requested_at ?? null,
    status_before_cancel: row.status_before_cancel ?? meta.status_before_cancel ?? null,
    cancel_admin_note: row.cancel_admin_note ?? meta.admin_note ?? null,
  };
}

export async function GET(request: Request) {
  const user = await getUnifiedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to view order details." },
      { status: 401 }
    );
  }

  const ref = new URL(request.url).searchParams.get("reference")?.trim() || "";
  const localOrders = await getAllOrders();
  const filteredLocal = localOrders.filter((o) => {
    const ownerMatch =
      isAdminEmail(user.email) ||
      o.email.toLowerCase() === user.email.toLowerCase();
    const refMatch = !ref || o.reference.toLowerCase() === ref.toLowerCase();
    return ownerMatch && refMatch;
  });

  const hasServiceRole = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  let dbOrders: any[] = [];
  if (hasServiceRole || user.source === "supabase") {
    try {
      const db = hasServiceRole ? createAdminClient() : await createClient();
      let query = db
        .from("orders")
        .select(
          "id,reference,customer_name,phone,email,delivery_address,status,tracking_id,subtotal,delivery_fee,total,payment_status,razorpay_order_id,razorpay_payment_id,created_at,order_items(product_name,quantity,selected_size,unit_price)"
        )
        .order("created_at", { ascending: false });

      if (!isAdminEmail(user.email)) {
        if (user.source === "supabase") {
          query = query.or(`user_id.eq.${user.id},email.eq.${user.email}`);
        } else {
          query = query.eq("email", user.email);
        }
      }
      if (ref) query = query.eq("reference", ref);
      else query = query.limit(15);

      const { data } = await query;
      dbOrders = (data || []).map(hydrateCancelMeta);
    } catch {
      dbOrders = [];
    }
  }

  const merged = [...filteredLocal];
  for (const row of dbOrders) {
    if (!merged.some((o) => o.reference === row.reference)) {
      merged.push(row);
    }
  }

  return NextResponse.json({ orders: merged });
}

export async function POST(request: Request) {
  const user = await getUnifiedUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to place an order." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const catalog = await getAllProducts(true);

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const orderItems = rawItems.map((item: any) => {
      const itemNameLower = String(item.name || item.product_name || "")
        .trim()
        .toLowerCase();
      const prod = catalog.find(
        (p) =>
          p.slug === item.slug ||
          (itemNameLower && p.name.trim().toLowerCase() === itemNameLower)
      );
      const unitPrice = prod ? prod.price : Number(item.unit_price) || 0;
      const qty = Math.max(
        1,
        Math.min(prod?.max_quantity || 5, Number(item.qty || item.quantity) || 1)
      );
      return {
        product_slug: prod?.slug || item.slug,
        product_name: prod?.name || String(item.name || item.product_name || "HEZLEE Product"),
        selected_size: String(item.size || item.selected_size || "Standard"),
        quantity: qty,
        unit_price: unitPrice,
      };
    });

    if (orderItems.length === 0) {
      return NextResponse.json({ error: "Order must include at least one item." }, { status: 400 });
    }

    const subtotal = orderItems.reduce(
      (sum: number, item: { unit_price: number; quantity: number }) =>
        sum + item.unit_price * item.quantity,
      0
    );

    const paymentMethod = String(body.payment_method || "online_razorpay").trim();
    const upiReference = body.upi_reference
      ? String(body.upi_reference).trim().slice(0, 40)
      : null;

    if (paymentMethod === "upi_direct") {
      if (!upiReference || !/^[A-Za-z0-9]{8,40}$/.test(upiReference)) {
        return NextResponse.json(
          { error: "Please enter a valid UPI Transaction / UTR Reference ID (8–40 characters)." },
          { status: 400 }
        );
      }
    }

    const paymentStatus =
      paymentMethod === "upi_direct" ? "upi_submitted" : "pending";

    const orderId = randomUUID();
    const reference = String(body.reference || "HZ" + Date.now().toString().slice(-8));
    const customerName = String(body.customer_name || user.name || "Customer");
    const phone = String(body.phone || "");
    const email = String(user.email || body.email || "");
    const deliveryAddress = body.delivery_address || {};

    const saved = await addOrder({
      id: orderId,
      reference,
      customer_name: customerName,
      phone,
      email,
      delivery_address: deliveryAddress,
      subtotal,
      delivery_fee: 0,
      total: subtotal,
      status: "confirmed",
      payment_status: paymentStatus,
      payment_method: paymentMethod,
      upi_reference: upiReference,
      tracking_id: null,
      created_at: new Date().toISOString(),
      order_items: orderItems,
    });

    // Persist to Supabase Postgres when SUPABASE_SERVICE_ROLE_KEY is configured
    let dbSynced = false;
    let dbError: string | null = null;
    if (
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ) {
      try {
        const admin = createAdminClient();
        const dbPaymentStatus =
          paymentStatus === "upi_submitted" ? "pending" : paymentStatus;
        const baseAddrObj =
          typeof deliveryAddress === "object" && deliveryAddress
            ? { ...deliveryAddress, _payment_method: paymentMethod, _upi_reference: upiReference }
            : { raw: deliveryAddress };

        const { data: existingDb } = await admin
          .from("orders")
          .select("id")
          .eq("reference", reference)
          .maybeSingle();

        const orderPayload = {
          user_id: user.source === "supabase" ? user.id : null,
          reference,
          customer_name: customerName,
          phone,
          email,
          delivery_address: baseAddrObj,
          subtotal,
          delivery_fee: 0,
          total: subtotal,
          status: "confirmed",
          payment_status: dbPaymentStatus,
          channel: "website",
        };

        const { data: savedDbOrder, error: orderErr } = existingDb?.id
          ? await admin
              .from("orders")
              .update(orderPayload)
              .eq("id", existingDb.id)
              .select("id")
              .single()
          : await admin
              .from("orders")
              .insert({ id: orderId, ...orderPayload })
              .select("id")
              .single();

        if (orderErr) {
          dbError = orderErr.message;
        } else {
          dbSynced = true;
          const targetOrderId = savedDbOrder?.id || orderId;
          const { count } = await admin
            .from("order_items")
            .select("id", { count: "exact", head: true })
            .eq("order_id", targetOrderId);
          if (!count) {
            await admin.from("order_items").insert(
              orderItems.map((it: (typeof orderItems)[number]) => ({
                order_id: targetOrderId,
                product_name: it.product_name,
                selected_size: it.selected_size,
                quantity: it.quantity,
                unit_price: it.unit_price,
              }))
            );
          }
        }
      } catch (err) {
        dbError = err instanceof Error ? err.message : "Database write failed";
      }
    }

    return NextResponse.json({ order: saved, dbSynced, dbError });
  } catch {
    return NextResponse.json({ error: "Could not record order." }, { status: 500 });
  }
}
