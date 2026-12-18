import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAllOrders, updateOrderTracking } from "@/lib/catalog-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Online Razorpay keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured yet.",
          code: "RAZORPAY_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const user = await getUnifiedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before paying." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as { order_id?: string; reference?: string };
    const idOrRef = String(body.order_id || body.reference || "").trim();
    if (!idOrRef) {
      return NextResponse.json(
        { error: "Order reference is required." },
        { status: 400 }
      );
    }

    // Check local JSON store first (always matches user.email cleanly)
    const localOrders = await getAllOrders();
    const localOrder = localOrders.find(
      (o) =>
        (o.id === idOrRef || o.reference === idOrRef) &&
        o.email.toLowerCase() === user.email.toLowerCase()
    );

    let targetOrder: {
      id: string;
      reference: string;
      total: number;
      payment_status: string;
    } | null = localOrder
      ? {
          id: localOrder.id,
          reference: localOrder.reference,
          total: Number(localOrder.total),
          payment_status: localOrder.payment_status,
        }
      : null;

    const hasServiceRole = Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
    );

    // Fallback to Supabase if not found in local store
    if (!targetOrder && hasServiceRole) {
      try {
        const admin = createAdminClient();
        const { data: row } = await admin
          .from("orders")
          .select("id,reference,total,payment_status,email,user_id")
          .or(`id.eq.${idOrRef},reference.eq.${idOrRef}`)
          .single();
        if (
          row &&
          (String(row.email || "").toLowerCase() === user.email.toLowerCase() ||
            row.user_id === user.id)
        ) {
          targetOrder = {
            id: row.id,
            reference: row.reference || idOrRef,
            total: Number(row.total),
            payment_status: row.payment_status,
          };
        }
      } catch {
        // Ignore if Supabase row doesn't exist
      }
    }

    if (!targetOrder || !Number.isFinite(targetOrder.total) || targetOrder.total <= 0) {
      return NextResponse.json(
        { error: "Order not found or invalid total." },
        { status: 404 }
      );
    }

    if (targetOrder.payment_status === "paid") {
      return NextResponse.json(
        { error: "This order is already paid." },
        { status: 409 }
      );
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(targetOrder.total * 100),
        currency: "INR",
        receipt: String(targetOrder.reference || targetOrder.id).slice(0, 40),
        notes: {
          hezlee_order_id: targetOrder.id,
          hezlee_reference: targetOrder.reference,
        },
      }),
      cache: "no-store",
    });

    const result = (await response.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string };
    };
    if (!response.ok || !result.id) {
      return NextResponse.json(
        {
          error:
            result.error?.description || "Could not create Razorpay payment order.",
        },
        { status: 502 }
      );
    }

    if (localOrder) {
      await updateOrderTracking(localOrder.id, {
        razorpay_order_id: result.id,
        payment_method: "online_razorpay",
      });
    }

    if (hasServiceRole) {
      try {
        await createAdminClient()
          .from("orders")
          .update({ razorpay_order_id: result.id })
          .eq("id", targetOrder.id);
      } catch {
        // Optional DB sync
      }
    }

    return NextResponse.json({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || keyId,
      razorpay_order_id: result.id,
      amount: result.amount,
      currency: result.currency || "INR",
      order_id: targetOrder.id,
      reference: targetOrder.reference,
    });
  } catch {
    return NextResponse.json(
      { error: "Payment request failed." },
      { status: 500 }
    );
  }
}
