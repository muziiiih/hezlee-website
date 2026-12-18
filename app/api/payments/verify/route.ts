import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { getUnifiedUser } from "@/lib/auth-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAllOrders, updateOrderTracking } from "@/lib/catalog-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return NextResponse.json(
        { error: "Payment verification key is not configured." },
        { status: 503 }
      );
    }

    const user = await getUnifiedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_id,
      reference,
    } = (await req.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      order_id?: string;
      reference?: string;
    };

    const idOrRef = String(order_id || reference || "").trim();
    if (
      !idOrRef ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        { error: "Missing payment verification parameters." },
        { status: 400 }
      );
    }

    const localOrders = await getAllOrders();
    const localOrder = localOrders.find(
      (o) =>
        (o.id === idOrRef || o.reference === idOrRef) &&
        o.email.toLowerCase() === user.email.toLowerCase()
    );

    const hasServiceRole = Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
    );

    let matchedRazorpayOrderId = localOrder?.razorpay_order_id || null;
    let dbOrderId: string | null = null;

    if (!matchedRazorpayOrderId && hasServiceRole) {
      try {
        const admin = createAdminClient();
        const { data: row } = await admin
          .from("orders")
          .select("id,razorpay_order_id,email,user_id")
          .or(`id.eq.${idOrRef},reference.eq.${idOrRef}`)
          .single();
        if (
          row &&
          (String(row.email || "").toLowerCase() === user.email.toLowerCase() ||
            row.user_id === user.id)
        ) {
          matchedRazorpayOrderId = row.razorpay_order_id;
          dbOrderId = row.id;
        }
      } catch {
        // Ignore if not in Supabase
      }
    }

    if (!matchedRazorpayOrderId || matchedRazorpayOrderId !== razorpay_order_id) {
      return NextResponse.json({ error: "Order mismatch" }, { status: 400 });
    }

    const expected = createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    if (localOrder) {
      await updateOrderTracking(localOrder.id, {
        payment_status: "paid",
        payment_method: "online_razorpay",
        razorpay_order_id,
        razorpay_payment_id,
        status: localOrder.status || "confirmed",
      });
    }

    if (hasServiceRole && (dbOrderId || localOrder?.id)) {
      try {
        await createAdminClient()
          .from("orders")
          .update({
            payment_status: "paid",
            razorpay_payment_id,
          })
          .eq("id", dbOrderId || localOrder!.id);
      } catch {
        // Optional DB sync
      }
    }

    return NextResponse.json({
      verified: true,
      payment_id: razorpay_payment_id,
      reference: localOrder?.reference || reference || idOrRef,
    });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 500 }
    );
  }
}
