const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const site = {
  name: "The Billionaire Group",
  shortName: "TBG",
  tagline: "Automotive · Logistics",
  description:
    "Premium automotive parts and accessories plus container transport, port collection and cargo haulage from Kigali, Rwanda.",
  url: siteUrl,
  host: new URL(siteUrl).host,
  phone: "+250785325360",
  phoneDisplay: "+250 785 325 360",
  whatsapp: "250785325360",
  whatsappUrl: "https://wa.me/250785325360",
  email: "moxicuser@gmail.com",
  location: "Kigali, Rwanda",
  nav: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/automotive", label: "Automotive" },
    { href: "/logistics", label: "Logistics" },
    { href: "/contact", label: "Contact" },
  ],
  mobileNav: [
    { href: "/", label: "Home", num: "01" },
    { href: "/about", label: "About", num: "02" },
    { href: "/automotive", label: "Automotive", num: "03" },
    { href: "/logistics", label: "Logistics", num: "04" },
    { href: "/gallery", label: "Gallery", num: "05" },
    { href: "/contact", label: "Contact", num: "06" },
  ],
} as const;
