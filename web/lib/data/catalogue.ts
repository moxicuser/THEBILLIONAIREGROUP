"use cache";

import {
  availabilityLabel,
  formatRwf,
  products as demoProducts,
  type Availability,
  type Product,
} from "@/lib/catalogue";
import { mediaUrl } from "@/lib/admin/storage";
import { createPublicClient } from "@/lib/supabase/public";

export type { Availability, Product };
export { availabilityLabel, formatRwf };

type ProductRow = {
  slug: string;
  sku: string;
  name: string;
  summary: string | null;
  description: string | null;
  specs: Record<string, string> | null;
  price_rwf: number;
  availability: "in_stock" | "out_of_stock" | "on_order";
  stock_qty: number | null;
  is_featured: boolean;
  categories: { name: string } | { name: string }[] | null;
  product_images:
    | { path: string; sort_order: number }[]
    | null;
};

function mapAvailability(
  value: ProductRow["availability"],
  stockQty: number | null,
): Availability {
  if (value === "in_stock") {
    // Surface a low-stock hint when inventory is tracked and thin.
    if (stockQty !== null && stockQty > 0 && stockQty <= 3) return "low-stock";
    return "in-stock";
  }
  // out_of_stock and on_order both route the customer to enquiry in the UI.
  return "on-order";
}

function mapBadge(product: ProductRow, availability: Availability): string | null {
  if (availability === "low-stock") return "Low stock";
  if (product.availability === "on_order") return "On order";
  if (product.is_featured) return "Best seller";
  return null;
}

function mapSpecs(specs: ProductRow["specs"]): Array<[string, string]> {
  if (!specs || typeof specs !== "object") return [];
  return Object.entries(specs).map(([key, value]) => [key, String(value)]);
}

function firstImage(row: ProductRow): string {
  const images = row.product_images ?? [];
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const path = sorted[0]?.path;
  return mediaUrl(path) ?? "/img/auto-store.jpg";
}

function categoryName(row: ProductRow): string {
  const rel = row.categories;
  if (!rel) return "Parts";
  if (Array.isArray(rel)) return rel[0]?.name ?? "Parts";
  return rel.name;
}

function mapProduct(row: ProductRow): Product {
  const availability = mapAvailability(row.availability, row.stock_qty);
  return {
    id: row.slug,
    sku: row.sku,
    name: row.name,
    category: categoryName(row),
    price: row.price_rwf,
    availability,
    image: firstImage(row),
    featured: row.is_featured,
    badge: mapBadge(row, availability),
    blurb: row.summary ?? "",
    description: row.description ?? row.summary ?? "",
    specs: mapSpecs(row.specs),
  };
}

const PRODUCT_SELECT = `
  slug, sku, name, summary, description, specs, price_rwf, availability,
  stock_qty, is_featured,
  categories ( name ),
  product_images ( path, sort_order )
`;

async function fetchProducts(): Promise<Product[] | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });

  if (error || !data || data.length === 0) return null;
  return (data as unknown as ProductRow[]).map(mapProduct);
}

export async function getProducts(): Promise<Product[]> {
  return (await fetchProducts()) ?? demoProducts;
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const products = await getProducts();
  return products.filter((product) => product.featured).slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const supabase = createPublicClient();
  if (!supabase) {
    return demoProducts.find((product) => product.id === slug);
  }

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    // Fall back to demo so the seeded/demo IDs keep working during setup.
    return demoProducts.find((product) => product.id === slug);
  }

  return mapProduct(data as unknown as ProductRow);
}

export async function getProductSlugs(): Promise<string[]> {
  const products = await getProducts();
  return products.map((product) => product.id);
}

export async function getCatalogueCategories(): Promise<string[]> {
  const products = await getProducts();
  return ["All", ...Array.from(new Set(products.map((product) => product.category)))];
}
