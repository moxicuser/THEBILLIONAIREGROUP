import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import { formatRwfAdmin } from "@/lib/admin/format";
import { mediaUrl } from "@/lib/admin/storage";
import { toggleProductPublished } from "./actions";

export const instant = false;

export const metadata: Metadata = { title: "Products" };

type Props = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

type ProductRow = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  price_rwf: number;
  availability: string;
  is_published: boolean;
  is_featured: boolean;
  stock_qty: number | null;
  updated_at: string;
  category: { name: string } | { name: string }[] | null;
  images: { path: string; alt: string }[] | null;
};

const AVAILABILITY_LABELS: Record<string, string> = {
  in_stock: "In stock",
  out_of_stock: "Out of stock",
  on_order: "On order",
};

function availabilityTone(value: string): string {
  if (value === "in_stock") return "success";
  if (value === "out_of_stock") return "danger";
  return "warn";
}

export default async function AdminProductsPage({ searchParams }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 60);
  const status = params.status === "draft" ? "draft" : params.status === "published" ? "published" : "";
  const safeQ = q.replace(/[,()%*]/g, "").trim();

  let query = ctx.supabase
    .from("products")
    .select(
      "id, sku, slug, name, price_rwf, availability, is_published, is_featured, stock_qty, updated_at, category:categories(name), images:product_images(path, alt)",
      { count: "exact" },
    )
    .order("updated_at", { ascending: false })
    .limit(100);

  if (status === "published") query = query.eq("is_published", true);
  if (status === "draft") query = query.eq("is_published", false);
  if (safeQ) query = query.or(`name.ilike.%${safeQ}%,sku.ilike.%${safeQ}%,slug.ilike.%${safeQ}%`);

  const { data, count, error } = await query;
  const products = (data ?? []) as unknown as ProductRow[];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Catalogue</p>
          <h1>Products</h1>
        </div>
        <div className="admin-head-actions">
          <p className="admin-page-meta">
            {count ?? 0} {count === 1 ? "product" : "products"}
          </p>
          <Link className="admin-btn admin-btn--primary admin-btn--sm" href="/admin/products/new">
            Add product
          </Link>
        </div>
      </header>

      {error ? (
        <p className="admin-alert admin-alert--warn">
          Could not load products. Check that the migrations have been applied.
        </p>
      ) : null}

      <div className="admin-toolbar">
        <nav className="admin-chips" aria-label="Filter products">
          {[
            { value: "", label: "All" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Drafts" },
          ].map((filter) => {
            const active = status === filter.value;
            const href = filter.value
              ? `/admin/products?status=${filter.value}${safeQ ? `&q=${encodeURIComponent(safeQ)}` : ""}`
              : `/admin/products${safeQ ? `?q=${encodeURIComponent(safeQ)}` : ""}`;
            return (
              <Link
                key={filter.label}
                className={`admin-chip${active ? " is-active" : ""}`}
                href={href}
                aria-current={active ? "page" : undefined}
              >
                {filter.label}
              </Link>
            );
          })}
        </nav>

        <form className="admin-search" action="/admin/products" method="get">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label className="admin-sr-only" htmlFor="product-search">Search products</label>
          <input
            id="product-search"
            name="q"
            type="search"
            defaultValue={safeQ}
            placeholder="Name, SKU or slug"
          />
          <button className="admin-btn admin-btn--ghost admin-btn--sm" type="submit">
            Search
          </button>
        </form>
      </div>

      <section className="admin-panel admin-panel--flush">
        {products.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Availability</th>
                  <th scope="col">State</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const category = Array.isArray(product.category)
                    ? product.category[0]
                    : product.category;
                  const image = product.images?.[0];
                  const src = mediaUrl(image?.path ?? null);
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-cell">
                          {src ? (
                            // eslint-disable-next-line @next/next/no-img-element -- admin thumb; path may be local or storage URL
                            <img
                              className="admin-product-thumb"
                              src={src}
                              alt={image?.alt ?? ""}
                              width={44}
                              height={44}
                            />
                          ) : (
                            <span className="admin-product-thumb admin-product-thumb--empty" aria-hidden="true" />
                          )}
                          <div>
                            <Link className="admin-order-link" href={`/admin/products/${product.id}`}>
                              {product.name}
                            </Link>
                            <span className="admin-cell-sub">
                              {product.sku}
                              {product.is_featured ? " · Featured" : ""}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="admin-cell-muted">{category?.name ?? "—"}</td>
                      <td className="admin-cell-right admin-cell-strong">
                        {formatRwfAdmin(product.price_rwf)}
                      </td>
                      <td>
                        <span className={`admin-badge admin-badge--${availabilityTone(product.availability)}`}>
                          {AVAILABILITY_LABELS[product.availability] ?? product.availability}
                        </span>
                      </td>
                      <td>
                        <span className={`admin-badge admin-badge--${product.is_published ? "info" : "neutral"}`}>
                          {product.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <Link className="admin-link" href={`/admin/products/${product.id}`}>
                            Edit
                          </Link>
                          <form action={toggleProductPublished}>
                            <input type="hidden" name="id" value={product.id} />
                            <input type="hidden" name="next" value={product.is_published ? "false" : "true"} />
                            <button className="admin-link admin-link--button" type="submit">
                              {product.is_published ? "Unpublish" : "Publish"}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <p className="admin-empty-title">No products found.</p>
            <p>
              {status || safeQ
                ? "Try clearing the filter or search."
                : "Add your first product to replace the demo catalogue."}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
