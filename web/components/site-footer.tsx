import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="shell">
        <div className="foot-grid">
          <div className="foot-brand">
            <img
              className="brand-mark"
              src="/brand/logo-mark-light.png"
              alt=""
              width="311"
              height="381"
            />
            <p>
              Automotive supply and container logistics, based in Kigali, Rwanda.
              Two divisions, one standard of service.
            </p>
          </div>
          <div>
            <p className="foot-title">Divisions</p>
            <div className="foot-list">
              <Link href="/automotive">Automotive</Link>
              <Link href="/logistics">Logistics</Link>
              <Link href="/gallery">Gallery</Link>
            </div>
          </div>
          <div>
            <p className="foot-title">Company</p>
            <div className="foot-list">
              <Link href="/about">About us</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms of service</Link>
            </div>
          </div>
          <div>
            <p className="foot-title">Talk to us</p>
            <div className="foot-contact">
              <a href={`tel:${site.phone}`}>
                <span>Phone / WhatsApp</span>
                {site.phoneDisplay}
              </a>
              <a href={`mailto:${site.email}`}>
                <span>Email</span>
                {site.email}
              </a>
              <Link href="/contact">
                <span>Location</span>
                {site.location}
              </Link>
            </div>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 The Billionaire Group. All rights reserved.</span>
          <nav aria-label="Legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </div>
      <div className="foot-word" aria-hidden="true">
        BILLIONAIRE
      </div>
    </footer>
  );
}
