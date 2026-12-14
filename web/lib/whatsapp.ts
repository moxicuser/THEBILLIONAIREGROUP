import { site } from "@/lib/site";

/** Build a wa.me link that opens WhatsApp with the given lines pre-filled. */
export function whatsappHref(lines: string[]): string {
  return `${site.whatsappUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
}
