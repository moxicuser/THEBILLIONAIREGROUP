import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ScrollEffects } from "@/components/scroll-effects";
import { site } from "@/lib/site";

const display = localFont({
  src: "./fonts/bricolage-grotesque-latin.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-bricolage",
  display: "swap",
});

const body = localFont({
  src: "./fonts/manrope-latin.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-manrope",
  display: "swap",
});

const serif = localFont({
  src: "./fonts/instrument-serif-italic-latin.woff2",
  weight: "400",
  style: "italic",
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "The Billionaire Group — Automotive & Container Logistics",
    template: "%s | The Billionaire Group",
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "The Billionaire Group — Automotive & Container Logistics",
    description: site.description,
    images: [{ url: "/img/hero-home.jpg", width: 2000, height: 1120 }],
  },
  icons: { icon: "/brand/favicon.png" },
};

export const viewport: Viewport = {
  themeColor: "#060e1e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${serif.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <a
          className="wa-float"
          href={site.whatsappUrl}
          target="_blank"
          rel="noopener"
          aria-label="Chat on WhatsApp"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M12.04 2a9.9 9.9 0 0 0-8.4 15.15L2 22l4.97-1.6A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.13 15.07l-.3-.18-2.95.95.96-2.87-.2-.31A8.1 8.1 0 0 1 12.04 3.8Zm-3.3 4.2c-.18 0-.47.07-.72.34-.25.27-.95.92-.95 2.25 0 1.32.97 2.6 1.1 2.78.14.18 1.88 3 4.65 4.08 2.3.9 2.77.72 3.27.67.5-.04 1.62-.66 1.85-1.3.23-.63.23-1.18.16-1.29-.07-.11-.25-.18-.52-.31-.27-.14-1.62-.8-1.87-.9-.25-.09-.43-.13-.61.14-.18.27-.7.9-.86 1.08-.16.18-.32.2-.59.07-.27-.14-1.14-.42-2.17-1.34-.8-.72-1.35-1.6-1.5-1.87-.16-.27-.02-.42.11-.55.12-.12.27-.32.4-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.13-.6-1.48-.83-2.02-.22-.53-.44-.46-.61-.46Z"
            />
          </svg>
        </a>
        <ScrollEffects />
      </body>
    </html>
  );
}
