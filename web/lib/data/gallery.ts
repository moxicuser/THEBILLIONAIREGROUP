"use cache";

import { mediaUrl } from "@/lib/admin/storage";
import { createPublicClient } from "@/lib/supabase/public";

export type GalleryCategory = "Automotive" | "Logistics";

export type GalleryShot = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  cat: GalleryCategory;
  caption: string;
  title: string;
  label: string;
};

/** Demo gallery until admin-managed images are published. */
export const DEMO_SHOTS: GalleryShot[] = [
  {
    id: "demo-port",
    src: "/img/hero-port.jpg",
    alt: "Stacked shipping containers at a container terminal",
    width: 1200,
    height: 1500,
    cat: "Logistics",
    caption: "Container terminal — port collection",
    title: "Container terminal",
    label: "Port collection",
  },
  {
    id: "demo-headlights",
    src: "/img/headlights.jpg",
    alt: "Rows of car headlights on display",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Lighting range — parts counter",
    title: "Lighting range",
    label: "Parts counter",
  },
  {
    id: "demo-truck",
    src: "/img/truck.jpg",
    alt: "Container truck travelling on an open highway",
    width: 1600,
    height: 1000,
    cat: "Logistics",
    caption: "Corridor haulage — on the road",
    title: "Corridor haulage",
    label: "On the road",
  },
  {
    id: "demo-brakes",
    src: "/img/brakes.jpg",
    alt: "Brake disc and caliper close-up",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Brake components — workshop supply",
    title: "Brake components",
    label: "Workshop supply",
  },
  {
    id: "demo-forklift",
    src: "/img/forklift.jpg",
    alt: "Forklift loading cargo in a warehouse",
    width: 900,
    height: 1200,
    cat: "Logistics",
    caption: "Container loading — handling",
    title: "Container loading",
    label: "Handling",
  },
  {
    id: "demo-wheel",
    src: "/img/wheel.jpg",
    alt: "Close-up of an alloy wheel on a car",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Alloy wheel — wheel and tyre bay",
    title: "Alloy wheel",
    label: "Wheel & tyre bay",
  },
  {
    id: "demo-warehouse",
    src: "/img/warehouse.jpg",
    alt: "Modern warehouse with tall pallet racking",
    width: 1200,
    height: 900,
    cat: "Logistics",
    caption: "Pallet racking — storage",
    title: "Pallet racking",
    label: "Storage",
  },
  {
    id: "demo-engine",
    src: "/img/engine.jpg",
    alt: "Detailed engine bay of a performance car",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Engine bay — performance parts",
    title: "Engine bay",
    label: "Performance parts",
  },
  {
    id: "demo-ship",
    src: "/img/ship-sunset.jpg",
    alt: "Container ship at port at sunset",
    width: 1200,
    height: 900,
    cat: "Logistics",
    caption: "Port at dusk — import cycle",
    title: "Port at dusk",
    label: "Import cycle",
  },
  {
    id: "demo-interior",
    src: "/img/interior.jpg",
    alt: "Car interior dashboard and controls",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Cabin accessories — interior",
    title: "Cabin accessories",
    label: "Interior",
  },
  {
    id: "demo-bridge",
    src: "/img/truck-bridge.jpg",
    alt: "Truck crossing a highway bridge at dusk",
    width: 1200,
    height: 900,
    cat: "Logistics",
    caption: "Highway transit — long haul",
    title: "Highway transit",
    label: "Long haul",
  },
  {
    id: "demo-oil",
    src: "/img/oil.jpg",
    alt: "Bottles of engine oil on a shelf",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Engine oils — fluids and care",
    title: "Engine oils",
    label: "Fluids & care",
  },
];

type GalleryRow = {
  id: string;
  path: string;
  alt: string;
  caption: string | null;
  category: string | null;
  sort_order: number;
};

function normalizeCategory(value: string | null): GalleryCategory {
  const v = (value ?? "").toLowerCase();
  if (v.includes("logist") || v.includes("transport") || v.includes("port") || v.includes("container")) {
    return "Logistics";
  }
  return "Automotive";
}

function shortTitle(text: string): string {
  const clean = text.split("—")[0].trim();
  return clean.length > 48 ? `${clean.slice(0, 45).trim()}…` : clean;
}

function mapRow(row: GalleryRow): GalleryShot {
  const cat = normalizeCategory(row.category);
  const caption = row.caption?.trim() || row.alt;
  return {
    id: row.id,
    src: mediaUrl(row.path) ?? "/img/auto-store.jpg",
    alt: row.alt,
    width: 1200,
    height: 900,
    cat,
    caption,
    title: shortTitle(caption),
    label: cat,
  };
}

export async function getGalleryShots(): Promise<GalleryShot[]> {
  const supabase = createPublicClient();
  if (!supabase) return DEMO_SHOTS;

  const { data, error } = await supabase
    .from("gallery_images")
    .select("id, path, alt, caption, category, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) return DEMO_SHOTS;
  return (data as GalleryRow[]).map(mapRow);
}
