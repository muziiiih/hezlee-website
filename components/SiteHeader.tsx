"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, ShieldCheck } from "lucide-react";
import { useCart } from "./CartProvider";
import { useEffect, useState } from "react";

export default function SiteHeader() {
  const { count } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data: { user?: { email?: string } | null }) => {
        setIsAdmin(
          (data.user?.email || "").trim().toLowerCase() === "hezleeindia@gmail.com"
        );
      })
      .catch(() => setIsAdmin(false));
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="topline">
        Natural cotton feel · Comfort you can feel, protection you can trust
      </div>
      <nav className="nav wrap">
        <Link href="/" className="wordmark" aria-label="HEZLEE home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hezlee-logo.png"
            alt="HEZLEE"
            className="hz-header-logo"
          />
          <span>natural cotton feel</span>
        </Link>
        <button
          type="button"
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <div className={`navlinks ${open ? "show" : ""}`}>
          <Link href="/" className={pathname === "/" ? "is-active" : ""}>
            Home
          </Link>
          <Link href="/shop" className={pathname?.startsWith("/shop") || pathname?.startsWith("/products") ? "is-active" : ""}>
            Products
          </Link>
          <Link href="/about" className={pathname === "/about" ? "is-active" : ""}>
            About Us
          </Link>
          <Link href="/why-hezlee" className={pathname === "/why-hezlee" ? "is-active" : ""}>
            Why HEZLEE
          </Link>
          <Link href="/reviews" className={pathname === "/reviews" ? "is-active" : ""}>
            Reviews
          </Link>
          <Link href="/faq" className={pathname === "/faq" ? "is-active" : ""}>
            FAQ
          </Link>
          <Link href="/contact" className={pathname === "/contact" ? "is-active" : ""}>
            Contact
          </Link>
          <Link href="/order-details" className={pathname === "/order-details" ? "is-active" : ""}>
            Order Details
          </Link>
          <Link href="/account" className={pathname === "/account" ? "is-active" : ""}>
            My Account
          </Link>
          {isAdmin ? (
            <Link href="/admin" className={`nav-admin-pill ${pathname === "/admin" ? "is-active" : ""}`}>
              <ShieldCheck size={14} /> Admin
            </Link>
          ) : null}
          <Link className="cart-link" href="/cart">
            <ShoppingBag size={17} /> Cart ({count})
          </Link>
        </div>
      </nav>
    </header>
  );
}
