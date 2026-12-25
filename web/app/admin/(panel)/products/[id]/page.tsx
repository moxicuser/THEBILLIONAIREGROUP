import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminContext } from "@/lib/admin/auth";
import { mediaUrl } from "@/lib/admin/storage";
import { removeProductImage, uploadProductImage } from "../actions";
import { ProductForm, type ProductFormValue } from "../product-form";

export const instant = false;

export const metadata: Metadata = { title: "Edit product" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
};

type Option = { id: string; name: string };

type ProductRow = {
  id: string;
  name: string;
  sku: string;
  slug: string;
  category_id: string;
  brand_id: string | null;
  summary: string | null;
  description: string | null;
  specs: unknown;
  price_rwf: number;
  compare_at_price_rwf: number | null;
  availability: string;
  stock_qty: number | null;
  is_published: boolean;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
};

type ImageRow = { id: string; path: string; alt: string; sort_order: number };

export default async function EditProductPage({ params, searchParams }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const sp = await searchParams;
  const saved = sp.saved === "1";

  const [{ data: product }, { data: categories }, { data: brands }, { data: images }] =
    await Promise.all([
      ctx.supabase
        .from("products")
        .select(
          "id, name, sku, slug, category_id, brand_id, summary, description, specs, price_rwf, compare_at_price_rwf, availability, stock_qty, is_published, is_featured, seo_title, seo_description",
        )
        .eq("id", id)
        .maybeSingle<ProductRow>(),
      ctx.supabase.from("categories").select("id, name").order("sort_order").order("name"),
      ctx.supabase.from("brands").select("id, name").order("name"),
      ctx.supabase
        .from("product_images")
        .select("id, path, alt, sort_order")
        .eq("product_id", id)
        .order("sort_order", { ascending: true })
        .returns<ImageRow[]>(),
    ]);

  if (!product) notFound();

  const cats = (categories ?? []) as Option[];
  const brs = (brands ?? []) as Option[];
  const imgs = images ?? [];

  const value: ProductFormValue = {
    id: product.id,
    name: product.name,
    sku: product.sku,
    slug: product.slug,
    category_id: product.category_id,
    brand_id: product.brand_id ?? "",
    summary: product.summary ?? "",
    description: product.description ?? "",
    specs: product.specs,
    price_rwf: product.price_rwf,
    compare_at_price_rwf: product.compare_at_price_rwf,
    availability: product.availability,
    stock_qty: product.stock_qty,
    is_published: product.is_published,
    is_featured: product.is_featured,
    seo_title: product.seo_title ?? "",
    seo_description: product.seo_description ?? "",
  };

  return (
    <>
      <header className="admin-page-head">
        <div>
          <Link className="admin-back" href="/admin/products">← Products</Link>
          <p className="admin-eyebrow">Catalogue</p>
          <h1>{product.name}</h1>
        </div>
        <p className="admin-page-meta">
          <Link className="admin-link" href={`/automotive/${product.slug}`} target="_blank">
            View on site ↗
          </Link>
        </p>
      </header>

      {saved ? (
        <p className="admin-alert admin-alert--ok" role="status">
          Product created. You can add images below.
        </p>
      ) : null}

      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <section className="admin-panel" aria-labelledby="product-details">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Details</p>
                <h2 id="product-details">Product information</h2>
              </div>
            </div>
            <ProductForm mode="edit" categories={cats} brands={brs} value={value} />
          </section>
        </div>

        <aside className="admin-detail-side">
          <section className="admin-panel" aria-labelledby="product-images">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Media</p>
                <h2 id="product-images">Images</h2>
              </div>
            </div>

            {imgs.length > 0 ? (
              <ul className="admin-media-list">
                {imgs.map((image) => {
                  const src = mediaUrl(image.path);
                  return (
                    <li key={image.id} className="admin-media-item">
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin thumb; path may be local or storage URL
                        <img src={src} alt={image.alt} className="admin-media-thumb" width={72} height={72} />
                      ) : (
                        <span className="admin-media-thumb admin-product-thumb--empty" aria-hidden="true" />
                      )}
                      <div className="admin-media-meta">
                        <p className="admin-cell-strong">{image.alt}</p>
                        <p className="admin-cell-sub admin-media-path">{image.path}</p>
                        <form action={removeProductImage}>
                          <input type="hidden" name="imageId" value={image.id} />
                          <input type="hidden" name="productId" value={product.id} />
                          <button className="admin-link admin-link--button" type="submit">
                            Remove
                          </button>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="admin-empty">No images yet. The storefront will use its fallback.</p>
            )}

            <form className="admin-form admin-upload-form" action={uploadProductImage}>
              <input type="hidden" name="productId" value={product.id} />
              <div className="admin-field">
                <label htmlFor="image-file">Add image</label>
                <input id="image-file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required />
              </div>
              <div className="admin-field">
                <label htmlFor="image-alt">Alt text</label>
                <input id="image-alt" name="alt" type="text" placeholder={product.name} />
              </div>
              <button className="admin-btn admin-btn--ghost admin-btn--sm" type="submit">
                Upload image
              </button>
              <p className="admin-form-note">
                JPG/PNG/WebP/AVIF, up to 10 MB. Stored in the <code>media</code> bucket.
              </p>
            </form>
          </section>

          <section className="admin-panel" aria-labelledby="product-meta">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Record</p>
                <h2 id="product-meta">Reference</h2>
              </div>
            </div>
            <dl className="admin-dl">
              <div><dt>ID</dt><dd className="admin-mono">{product.id}</dd></div>
              <div><dt>Slug</dt><dd className="admin-mono">/automotive/{product.slug}</dd></div>
              <div><dt>SKU</dt><dd>{product.sku}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
