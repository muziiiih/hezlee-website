import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getUnifiedUser } from "@/lib/auth-server";
import { getAllCustomerReviews } from "@/lib/catalog-store";
import { getPurchasedProductsForUser, toPublicReview } from "@/lib/reviews";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";

export const dynamic = "force-dynamic";

export default async function Reviews() {
  const [rawReviews, user] = await Promise.all([
    getAllCustomerReviews(),
    getUnifiedUser(),
  ]);
  const eligibleProducts = user ? await getPurchasedProductsForUser(user) : [];
  const publicReviews = rawReviews.map((r) => toPublicReview(r, user?.email));

  return (
    <main className="page wrap hz-reviews-page">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">CUSTOMER STORIES</span>
        <h1>Customer Reviews</h1>
        <p>
          Verified HEZLEE reviews and product photos uploaded directly by customers for items they ordered.
        </p>
      </div>

      <CustomerReviewsSection
        initialReviews={publicReviews}
        initialEligibleProducts={eligibleProducts}
        initialUser={user ? { name: user.name || "", email: user.email } : null}
      />

      <section className="info-card hz-review-note" style={{ marginTop: 28 }}>
        <CheckCircle2 size={22} />
        <div>
          <h2>Need Support With Your Order?</h2>
          <p>
            Questions about a recent HEZLEE order? Message us on WhatsApp or email{" "}
            <a href="mailto:hezleeindia@gmail.com" style={{ textDecoration: "underline", fontWeight: 700 }}>
              hezleeindia@gmail.com
            </a>{" "}
            and our team will assist you right away.
          </p>
        </div>
        <Link className="button primary" href="/shop">
          Shop Products
        </Link>
      </section>
    </main>
  );
}
