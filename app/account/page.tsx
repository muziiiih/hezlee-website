import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUnifiedUser } from "@/lib/auth-server";

export default async function AccountPage() {
  const user = await getUnifiedUser();
  if (!user) redirect("/login?next=/account");

  let orders: any[] | null = null;
  if (user.source === "supabase") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("orders")
      .select("id,reference,status,tracking_id,total,payment_status,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    orders = data;
  }

  return (
    <main className="page wrap">
      <div className="page-heading">
        <span className="eyebrow">YOUR HEZLEE ACCOUNT</span>
        <h1>My account</h1>
        <p>{user.name ? `${user.name} · ${user.email}` : user.email}</p>
      </div>
      <section className="form-panel" style={{ maxWidth: 720, margin: "auto" }}>
        <h2>Your orders</h2>
        {orders?.length ? (
          orders.map((o: any) => (
            <article className="info-card" key={o.id}>
              <h3>{o.reference}</h3>
              <p>
                ₹{o.total} · {o.payment_status} · {o.status}
              </p>
              <p>Tracking ID: {o.tracking_id || "Not assigned"}</p>
            </article>
          ))
        ) : (
          <p>No orders yet. Your orders will appear here.</p>
        )}
        <form action="/api/auth/signout" method="post">
          <button className="button secondary" type="submit">
            Sign out
          </button>
        </form>
      </section>
    </main>
  );
}
