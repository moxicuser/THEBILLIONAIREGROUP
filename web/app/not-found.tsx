import Link from "next/link";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main">
      <section className="grid min-h-[78vh] place-items-center bg-ink px-[var(--pad)] py-24 text-center text-bone">
        <div>
          <p className="font-body text-xs font-bold tracking-[0.2em] text-bone/50 uppercase">
            Error 404
          </p>
          <p
            aria-hidden="true"
            className="font-display text-[clamp(5rem,22vw,14rem)] leading-none font-semibold tracking-tight text-bone/10"
          >
            404
          </p>
          <h1 className="font-display -mt-4 text-[clamp(2rem,6vw,3.5rem)] leading-[0.95] font-semibold">
            This lane is closed.
          </h1>
          <p className="mx-auto mt-5 max-w-[46ch] text-bone/70">
            The page you were looking for has moved or never existed. Let&apos;s get
            you back on the road.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link className="btn btn--accent" href="/">
              Back to home <span className="arw" aria-hidden="true">→</span>
            </Link>
            <Link className="btn btn--ghost-light" href="/automotive">
              Browse parts
            </Link>
          </div>
          <p className="mt-8 font-body text-xs tracking-[0.16em] text-bone/40 uppercase">
            The Billionaire Group · Kigali, Rwanda
          </p>
        </div>
      </section>
    </main>
  );
}
