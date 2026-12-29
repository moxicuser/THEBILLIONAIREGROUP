"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { site } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const isHome = pathname === "/";

  // Product detail pages belong to the Automotive section.
  const activePath = pathname.startsWith("/automotive")
    ? "/automotive"
    : pathname;
  const cartLabel = ready && count > 0 ? `Cart (${count})` : "Cart";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1020) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const classes = [
    "site-head",
    isHome ? "site-head--over" : "",
    scrolled || open ? "is-solid" : "",
    open ? "menu-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={classes} id="siteHead">
        <div className="shell head-inner">
          <Link
            className="brand"
            href="/"
            aria-label="The Billionaire Group — home"
            onClick={() => setOpen(false)}
          >
            <img
              className="brand-mark brand-mark--navy"
              src="/brand/logo-mark.png"
              alt=""
              width="311"
              height="381"
            />
            <img
              className="brand-mark brand-mark--light"
              src="/brand/logo-mark-light.png"
              alt=""
              width="311"
              height="381"
            />
            <span className="brand-text">
              <span className="brand-name">The Billionaire Group</span>
              <span className="brand-sub">Automotive · Logistics</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Primary">
            {site.nav.map((item) => {
              const active = item.href === activePath;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? "is-active" : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="head-actions">
            <a className="head-phone" href={`tel:${site.phone}`}>
              {site.phoneDisplay}
            </a>
            <Link
              className="cart-link"
              href="/cart"
              aria-label={cartLabel}
              onClick={() => setOpen(false)}
            >
              <span className="cart-link-label">Cart</span>
              {ready && count > 0 ? <span className="cart-count">{count}</span> : null}
            </Link>
            <Link
              className="btn btn--sm btn--accent"
              href="/logistics#quote"
              onClick={() => setOpen(false)}
            >
              Get a quote
            </Link>
            <button
              className="menu-btn"
              id="menuBtn"
              type="button"
              aria-expanded={open}
              aria-controls="mobileMenu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-menu${open ? " is-open" : ""}`}
        id="mobileMenu"
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="mobile-nav" aria-label="Mobile">
          {site.mobileNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.href === activePath ? "is-active" : undefined}
              aria-current={item.href === activePath ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span>{item.num}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mobile-foot">
          <span className="mono">Kigali · Rwanda</span>
          <Link className="mobile-cart-link" href="/cart" onClick={() => setOpen(false)}>
            Cart{ready && count > 0 ? ` (${count})` : ""}
          </Link>
          <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </div>
    </>
  );
}
