import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import { ProductForm } from "../product-form";

export const instant = false;

export const metadata: Metadata = { title: "New product" };

type Option = { id: string; name: string };

export default async function NewProductPage() {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const [{ data: categories }, { data: brands }] = await Promise.all([
    ctx.supabase.from("categories").select("id, name").order("sort_order").order("name"),
    ctx.supabase.from("brands").select("id, name").order("name"),
  ]);

  const cats = (categories ?? []) as Option[];
  const brs = (brands ?? []) as Option[];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <Link className="admin-back" href="/admin/products">← Products</Link>
          <p className="admin-eyebrow">Catalogue</p>
          <h1>New product</h1>
        </div>
      </header>

      {cats.length === 0 ? (
        <p className="admin-alert admin-alert--warn">
          No categories found. Apply the seed migration (<code>0002_seed.sql</code>) or
          add a category first so the product can be placed.
        </p>
      ) : null}

      <section className="admin-panel">
        <ProductForm
          mode="create"
          categories={cats}
          brands={brs}
          value={{
            name: "",
            sku: "",
            slug: "",
            category_id: "",
            brand_id: "",
            summary: "",
            description: "",
            specs: {},
            price_rwf: 0,
            compare_at_price_rwf: null,
            availability: "in_stock",
            stock_qty: null,
            is_published: true,
            is_featured: false,
            seo_title: "",
            seo_description: "",
          }}
        />
      </section>
    </>
  );
}
