"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export default function Cart() {
  const { items, change, remove, subtotal } = useCart();

  return (
    <main className="page wrap">
      <div className="page-heading hz-anim-rise">
        <span className="eyebrow">YOUR SELECTION</span>
        <h1>Shopping Cart</h1>
      </div>

      {!items.length ? (
        <div className="empty hz-anim-rise">
          <p>Your cart is empty.</p>
          <Link className="button primary" href="/shop">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="cart-list hz-anim-rise">
          {items.map((i) => {
            const cap = Math.max(
              1,
              Math.min(i.product.stock || 50, i.product.max_quantity || 5)
            );
            const unitPrice = Number(i.product.price) || 0;
            return (
              <div className="cart-row" key={i.product.slug + i.size}>
                <div>
                  <h3>{i.product.name}</h3>
                  <p>
                    {i.size} · ₹{unitPrice} each · Max {i.product.max_quantity || 5}/order
                  </p>
                  <strong className="price">Line Total: ₹{unitPrice * i.qty}</strong>
                </div>
                <div className="qty">
                  <button
                    type="button"
                    onClick={() => change(i.product.slug, i.size, i.qty - 1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <b>{i.qty}</b>
                  <button
                    type="button"
                    disabled={i.qty >= cap}
                    onClick={() => change(i.product.slug, i.size, i.qty + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="remove"
                  onClick={() => remove(i.product.slug, i.size)}
                >
                  Remove
                </button>
              </div>
            );
          })}

          <div className="hz-cart-total-bar">
            <span>Subtotal</span>
            <strong>₹{subtotal}</strong>
          </div>

          <div className="cart-actions">
            <Link className="button secondary" href="/shop">
              Continue shopping
            </Link>
            <Link className="button primary" href="/checkout">
              Proceed to checkout
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
