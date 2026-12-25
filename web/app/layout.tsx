import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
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

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${serif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
