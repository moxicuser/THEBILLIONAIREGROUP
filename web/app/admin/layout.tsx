import type { Metadata } from "next";
import "@/app/styles/admin.css";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | TBG Admin",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
