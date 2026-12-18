import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { isAdminEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { addOrder, getAllOrders, getAllProducts } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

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
      dbOrders = data || [];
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
      const prod = catalog.find((p) => p.slug === item.slug);
      const unitPrice = prod ? prod.price : Number(item.unit_price) || 0;
      const qty = Math.max(1, Math.min(prod?.max_quantity || 5, Number(item.qty) || 1));
      return {
        product_slug: prod?.slug || item.slug,
        product_name: prod?.name || String(item.name || "HEZLEE Product"),
        selected_size: String(item.size || "Standard"),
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

    const paymentMethod = String(body.payment_method || "whatsapp").trim();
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

    const saved = await addOrder({
      id: randomUUID(),
      reference: String(body.reference || "HZ" + Date.now().toString().slice(-8)),
      customer_name: String(body.customer_name || user.name || "Customer"),
      phone: String(body.phone || ""),
      email: String(user.email || body.email || ""),
      delivery_address: body.delivery_address || {},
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

    return NextResponse.json({ order: saved });
  } catch {
    return NextResponse.json({ error: "Could not record order." }, { status: 500 });
  }
}
