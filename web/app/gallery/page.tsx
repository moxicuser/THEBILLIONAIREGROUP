import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { GalleryGrid } from "@/components/gallery-grid";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gallery — parts, port and corridor",
  description:
    "A look inside The Billionaire Group: parts on the shelf, containers on the road, port collection and workshop supply.",
  alternates: { canonical: "/gallery" },
};

function delay(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

export default function GalleryPage() {
  return (
    <main id="main">
      <section className="page-hero">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Gallery</span>
          </nav>
          <div className="page-hero-grid">
            <div>
              <p className="eyebrow" data-reveal>
                Field notes
              </p>
              <h1 className="display mt-2" data-reveal style={delay(60)}>
                The work,
                <br />
                in <em>frames.</em>
              </h1>
              <p className="lede" data-reveal style={delay(120)}>
                Parts on the shelf. Containers on the road. A look at the two divisions
                of The Billionaire Group — filter by lane, or open any frame full
                screen.
              </p>
            </div>
            <div data-reveal style={delay(160)}>
              <p className="serif-note">
                “The details are the service: the part that fits, the container that
                arrives, the call that gets answered.”
              </p>
              <div className="cluster mt-3">
                <span className="tag">
                  <i className="dot"></i>{" "}
                  <span id="galleryCount">12 images</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <GalleryGrid />
        </div>
      </section>

      <section className="cta">
        <div className="shell">
          <div className="cta-grid">
            <div>
              <p className="eyebrow eyebrow--light" data-reveal>
                Seen enough?
              </p>
              <h2 className="display mt-2" data-reveal style={delay(60)}>
                Let’s talk <em>business.</em>
              </h2>
            </div>
            <div className="cta-side" data-reveal style={delay(120)}>
              <p>
                A part, a pallet or a 40-foot container — send one message and we will
                take it from there.
              </p>
              <div className="cta-actions">
                <Link className="btn btn--accent" href="/contact">
                  Contact the group <span className="arw" aria-hidden="true">→</span>
                </Link>
                <a
                  className="btn btn--ghost-light"
                  href={site.whatsappUrl}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
