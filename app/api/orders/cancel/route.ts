import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAllOrders, updateOrderTracking } from "@/lib/catalog-store";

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
    };
    const idOrRef = String(body.reference || body.id || "").trim();
    const reason = String(body.reason || "").trim().slice(0, 300);

    if (!idOrRef) {
      return NextResponse.json(
        { error: "Order reference is required." },
        { status: 400 }
      );
    }

    const orders = await getAllOrders();
    const existing = orders.find(
      (o) =>
        (o.id === idOrRef || o.reference.toLowerCase() === idOrRef.toLowerCase()) &&
        o.email.toLowerCase() === user.email.toLowerCase()
    );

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

    const updated = await updateOrderTracking(existing.id, {
      status_before_cancel: existing.status || "confirmed",
      status: "cancellation_requested",
      cancel_request_status: "pending",
      cancel_reason: reason || "Customer requested order cancellation",
      cancel_requested_at: new Date().toISOString(),
      cancel_admin_note: null,
    });

    if (
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ) {
      try {
        await createAdminClient()
          .from("orders")
          .update({
            status: "cancellation_requested",
            updated_at: new Date().toISOString(),
          })
          .or(`id.eq.${existing.id},reference.eq.${existing.reference}`);
      } catch {
        // Local store already records the cancellation request cleanly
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
