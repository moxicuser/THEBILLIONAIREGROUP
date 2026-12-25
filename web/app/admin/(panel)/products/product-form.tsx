"use client";

import { useActionState } from "react";
import { saveProduct, type ProductActionState } from "./actions";
import { formatSpecs, slugify } from "@/lib/admin/storage";

const initialState: ProductActionState = { ok: false, message: null };

export type ProductFormValue = {
  id?: string;
  name: string;
  sku: string;
  slug: string;
  category_id: string;
  brand_id: string;
  summary: string;
  description: string;
  specs: unknown;
  price_rwf: number;
  compare_at_price_rwf: number | null;
  availability: string;
  stock_qty: number | null;
  is_published: boolean;
  is_featured: boolean;
  seo_title: string;
  seo_description: string;
};

type Option = { id: string; name: string };

type Props = {
  value: ProductFormValue;
  categories: Option[];
  brands: Option[];
  mode: "create" | "edit";
};

export function ProductForm({ value, categories, brands, mode }: Props) {
  const [state, action, pending] = useActionState(saveProduct, initialState);

  return (
    <form className="admin-form admin-product-form" action={action}>
      {value.id ? <input type="hidden" name="id" value={value.id} /> : null}

      <div className="admin-form-grid">
        <div className="admin-field admin-field--span-2">
          <label htmlFor="p-name">Name</label>
          <input
            id="p-name"
            name="name"
            type="text"
            required
            defaultValue={value.name}
            placeholder="Ceramic Brake Pad Set"
            onBlur={(e) => {
              const slug = document.getElementById("p-slug") as HTMLInputElement | null;
              if (slug && !slug.value.trim()) slug.value = slugify(e.currentTarget.value);
            }}
          />
        </div>

        <div className="admin-field">
          <label htmlFor="p-sku">SKU</label>
          <input id="p-sku" name="sku" type="text" required defaultValue={value.sku} placeholder="TBG-BRK-001" />
        </div>

        <div className="admin-field">
          <label htmlFor="p-slug">Slug</label>
          <input id="p-slug" name="slug" type="text" required defaultValue={value.slug} placeholder="ceramic-brake-pad-set" />
          <p className="admin-field-hint">Used in the product URL.</p>
        </div>

        <div className="admin-field">
          <label htmlFor="p-category">Category</label>
          <select id="p-category" name="category_id" defaultValue={value.category_id} required>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor="p-brand">Brand</label>
          <select id="p-brand" name="brand_id" defaultValue={value.brand_id}>
            <option value="">No brand</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor="p-price">Price (RWF)</label>
          <input id="p-price" name="price_rwf" type="text" inputMode="numeric" required defaultValue={value.price_rwf || ""} placeholder="45000" />
        </div>

        <div className="admin-field">
          <label htmlFor="p-compare">Compare-at price (RWF)</label>
          <input id="p-compare" name="compare_at_price_rwf" type="text" inputMode="numeric" defaultValue={value.compare_at_price_rwf ?? ""} placeholder="Optional" />
        </div>

        <div className="admin-field">
          <label htmlFor="p-availability">Availability</label>
          <select id="p-availability" name="availability" defaultValue={value.availability}>
            <option value="in_stock">In stock</option>
            <option value="out_of_stock">Out of stock</option>
            <option value="on_order">On order</option>
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor="p-stock">Stock quantity</label>
          <input id="p-stock" name="stock_qty" type="text" inputMode="numeric" defaultValue={value.stock_qty ?? ""} placeholder="Optional" />
        </div>

        <div className="admin-field admin-field--span-2">
          <label htmlFor="p-summary">Summary</label>
          <textarea id="p-summary" name="summary" rows={2} defaultValue={value.summary} placeholder="One-line pitch shown on cards." />
        </div>

        <div className="admin-field admin-field--span-2">
          <label htmlFor="p-description">Description</label>
          <textarea id="p-description" name="description" rows={5} defaultValue={value.description} placeholder="Full product description." />
        </div>

        <div className="admin-field admin-field--span-2">
          <label htmlFor="p-specs">Specs (one per line: <code>Key: Value</code>)</label>
          <textarea id="p-specs" name="specs" rows={5} defaultValue={formatSpecs(value.specs)} placeholder={"Position: Front axle\nCompound: Ceramic\nWarranty: 6 months"} />
        </div>

        <div className="admin-field">
          <label htmlFor="p-seo-title">SEO title</label>
          <input id="p-seo-title" name="seo_title" type="text" defaultValue={value.seo_title} placeholder="Optional" />
        </div>

        <div className="admin-field">
          <label htmlFor="p-seo-desc">SEO description</label>
          <input id="p-seo-desc" name="seo_description" type="text" defaultValue={value.seo_description} placeholder="Optional" />
        </div>
      </div>

      <div className="admin-checks">
        <label className="admin-check">
          <input type="checkbox" name="is_published" defaultChecked={value.is_published} />
          <span>Published on the storefront</span>
        </label>
        <label className="admin-check">
          <input type="checkbox" name="is_featured" defaultChecked={value.is_featured} />
          <span>Featured on the home/catalogue highlights</span>
        </label>
      </div>

      {state.message ? (
        <p className={`admin-alert ${state.ok ? "admin-alert--ok" : "admin-alert--error"}`} role="status">
          {state.message}
        </p>
      ) : null}

      <div className="admin-form-actions">
        <button className="admin-btn admin-btn--primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create product" : "Save product"}
        </button>
      </div>
    </form>
  );
}
